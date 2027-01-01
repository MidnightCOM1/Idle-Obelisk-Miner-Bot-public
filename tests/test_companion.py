"""Companion protocol tests. No network, Android device or ADB process."""
import hashlib
import io
import json
import tempfile
import unittest
from unittest.mock import call, patch

import cv2
import numpy as np

from config import settings
from core import adb_helper, companion, screen_cache, tapper
from features import live_stats, notices


def reply(**kwargs):
    return json.dumps({"ok": True, **kwargs}).encode() + b"\n"


def frame(data, sequence=1, **kwargs):
    return reply(sequence=sequence, length=len(data), ageMs=20, **kwargs) + data


class CompanionTests(unittest.TestCase):
    def setUp(self):
        companion.close()
        self.addCleanup(companion.close)
        fingerprint = hashlib.sha256(b"test certificate").hexdigest()[:16]
        self.start_mock(patch.multiple(settings, create=True, COMPANION_WIFI=True,
                        COMPANION_HOST="192.168.10.1", COMPANION_PAIRING=fingerprint + "-12345678",
                        PHONE_FRAME=(1440, 3120, 864, 1872)))
        self.start_mock(patch.multiple(adb_helper, _active_device="", _connected=False))
        self.process = self.start_mock(patch("subprocess.Popen", side_effect=AssertionError("ADB")))
        self.factory = self.start_mock(patch.object(companion.socket, "socket"))
        self.factory.return_value.getsockname.return_value = ("192.168.10.2", 12345)
        ctx = self.start_mock(patch.object(companion.ssl, "SSLContext"))
        self.sock = ctx.return_value.wrap_socket.return_value
        self.sock.getpeercert.return_value = b"test certificate"

    def start_mock(self, item):
        self.addCleanup(item.stop)
        return item.start()

    def feed(self, payload):
        self.sock.makefile.return_value = io.BytesIO(payload)

    def test_persistent_session_and_coordinates(self):
        self.feed(reply(active=True, statsReady=False, secret="ignored") +
                  frame(b"x" * 50) + reply() * 3)
        self.assertTrue(adb_helper.ensure_connected())
        self.assertEqual(companion.status(), {"active": True, "statsReady": False})
        self.assertTrue(companion.connected())
        self.assertEqual(companion.capture(), b"x" * 50)
        self.assertTrue(tapper.tap(100, 1000, hold_ms=0, jitter=0))
        self.assertTrue(tapper.tap(200, 300, hold_ms=90, jitter=0))
        adb_helper.adb("shell", "input", "swipe", "100", "1000", "100", "420", "500")
        self.factory.return_value.connect.assert_called_once_with(("192.168.10.1", 49871))
        self.assertEqual(self.sock.sendall.call_args_list, [
            call(b"12345678 STATUS\n"), call(b"12345678 FRAME\n"),
            call(b"12345678 TAP 100 1000 0\n"), call(b"12345678 TAP 200 300 90\n"),
            call(b"12345678 SWIPE 100 1000 100 420 500\n")])
        self.process.assert_not_called()

    def test_fail_closed_before_pairing(self):
        settings.COMPANION_PAIRING = ""
        self.assertTrue(adb_helper.ensure_connected())
        with self.assertRaises(RuntimeError):
            companion.capture()
        with self.assertRaises(ValueError):
            adb_helper.adb("shell", "rm", "-f", "dummy")
        with self.assertRaises(RuntimeError):
            live_stats._shell("dummy")
        with self.assertRaises(RuntimeError):
            adb_helper._run_adb_raw("devices")
        self.assertFalse(tapper.tap(100, 1000))
        self.factory.assert_not_called()
        self.process.assert_not_called()

    def test_reject_public_hostname_loopback_or_wrong_certificate(self):
        for addr in ["localhost", "1.1.1.1", "127.0.0.1", "169.254.1.1", "::1", "172.32.0.1"]:
            settings.COMPANION_HOST = addr
            with self.assertRaises(RuntimeError):
                companion.status()
        self.factory.assert_not_called()
        settings.COMPANION_HOST = "172.16.0.1"
        self.sock.getpeercert.return_value = b"unexpected"
        with self.assertRaisesRegex(RuntimeError, "identity mismatch"):
            companion.status()
        self.sock.sendall.assert_not_called()

    def test_no_replay_after_failure_or_pause(self):
        self.feed(frame(b"x" * 50))
        companion.capture()
        self.sock.sendall.reset_mock()
        with patch.object(companion.bot_pause, "interrupted", return_value=True):
            self.assertFalse(tapper.tap(1, 2, jitter=0))
        self.sock.sendall.assert_not_called()
        self.feed(frame(b"x" * 50))
        companion.capture()
        self.sock.sendall.reset_mock()
        self.sock.sendall.side_effect = TimeoutError()
        self.assertFalse(tapper.tap(1, 2, jitter=0))
        self.assertFalse(tapper.tap(864, 300, jitter=0))
        self.sock.sendall.assert_called_once()
        self.process.assert_not_called()

    def test_reject_stale_truncated_or_repeated_frames(self):
        for data in [reply(length=9_000_000, ageMs=50, sequence=1),
                     reply(length=90, ageMs=2000, sequence=1),
                     reply(length=90, ageMs=5, sequence=1) + b"x",
                     frame(b"x" * 50, gameVisible=False), reply(ok=False)]:
            self.feed(data)
            with self.assertRaises(RuntimeError):
                companion.capture()
        self.feed(frame(b"x" * 50) * 2)
        companion.capture()
        with self.assertRaises(RuntimeError):
            companion.capture()
        self.assertFalse(companion.connected())

    def test_capture_retry_does_not_cross_pairings(self):
        def replace_phone():
            companion.close()
            raise OSError("Session ended")

        with tempfile.TemporaryDirectory() as temp, patch.object(screen_cache, "TEMP_DIR", temp), \
                patch.object(screen_cache, "_log"), patch.object(companion, "capture", side_effect=replace_phone) as capture, \
                patch.object(settings, "SCREENSHOT_CAPTURE_ATTEMPTS", 2):
            self.assertIsNone(screen_cache.get_screen("wf_scr", force=True)[0])
            capture.assert_called_once()

    def test_status_loss_blocks_gestures_and_expires_cached_signals(self):
        self.feed(frame(b"x" * 50, hud=True, lootbug=True) + reply(active=False))
        with patch.object(companion.time, "monotonic", return_value=100):
            companion.capture()
        with patch.object(companion.time, "monotonic", return_value=102):
            self.assertFalse(companion.snapshot()["active"])
            self.assertNotIn("lootbug", companion.snapshot())
            companion.status()
            self.sock.sendall.reset_mock()
            self.assertFalse(tapper.tap(100, 1000, jitter=0))
            self.sock.sendall.assert_not_called()

    def test_phone_cache_and_notices_use_wireless_frames_only(self):
        png = cv2.imencode(".png", np.zeros((1872, 864), np.uint8))[1].tobytes()
        self.feed(frame(png) + frame(png, 2))
        with tempfile.TemporaryDirectory() as temp, patch.object(screen_cache, "TEMP_DIR", temp), \
                patch.object(screen_cache, "_log"):
            img, w, h = screen_cache.get_screen("wf_scr", max_age=1, force=True)
            self.assertEqual((w, h), (864, 1872))
            self.assertEqual(img.shape, (1872, 864))
            self.assertEqual(notices._phone_image().shape, (1872, 864, 3))
            self.assertTrue(screen_cache.latest_cached_png(["wf_scr.png"])[0])
            companion.close()
            self.assertIsNone(screen_cache.latest_cached_png(["wf_scr.png"])[0])
        self.process.assert_not_called()

    def test_import_schedules_the_next_check_without_touching_the_game(self):
        item = {"exported": 123, "stats": {"sample": 2}}
        with patch.object(live_stats, "_read", return_value=item), \
                patch.object(live_stats, "latest", return_value={}), \
                patch.object(live_stats, "atomic_write_json") as save, \
                patch.object(live_stats, "bot_log"), patch.object(live_stats, "_wake") as wake, \
                patch.object(live_stats, "_due", 0), patch.object(live_stats, "_status", "Waiting"):
            wake.wait.side_effect = StopIteration()
            with self.assertRaises(StopIteration):
                live_stats._wifi_worker()
            save.assert_called_once_with(live_stats.CACHE, item)
            wake.wait.assert_called_once_with(live_stats.INTERVAL)
        self.factory.assert_not_called()

    def test_manual_export_only(self):
        obj = dict(version="v2.2.66", time=25570, stats=dict(
            freebie_bank_cap=35, game_speed_multi=2, stickers_array=[2], obelisk_level=40))
        self.feed(reply(statsReady=False) + (reply(statsReady=True) + reply(stats=obj)) * 2)
        with patch.object(live_stats, "_frame", side_effect=AssertionError("unexpected navigation")), \
                patch.object(live_stats.time, "time", return_value=86550):
            self.assertIsNone(live_stats.collect())
            self.assertEqual(live_stats.collect()["stats"], obj["stats"])
        with patch.object(live_stats.time, "time", return_value=86701), self.assertRaises(ValueError):
            live_stats.collect()
        self.process.assert_not_called()
