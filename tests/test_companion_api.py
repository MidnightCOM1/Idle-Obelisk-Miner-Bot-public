"""Exercise the local pairing boundary without a device."""
import base64
import hashlib
import hmac
import io
import unittest
from contextlib import ExitStack

import cv2
import numpy as np
from unittest.mock import patch
from flask import Flask
from config import settings, validation
from core import bot_pause, companion
from web.companion_api import resume_error, wifi


class PairTests(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        app = Flask(__name__)
        app.register_blueprint(wifi)
        self.client = app.test_client()
        self.stack.enter_context(patch.multiple(
            settings, COMPANION_WIFI=True, COMPANION_HOST="", COMPANION_PAIRING=""))
        self.stack.enter_context(patch.object(bot_pause, "_epoch", 0))
        self.addCleanup(bot_pause.set_paused, bot_pause.paused())
        self.stack.enter_context(patch("web.companion_api._ticket", None))
        bot_pause.set_paused(True)
        self.stack.enter_context(patch.object(companion, "close"))
        self.status = self.stack.enter_context(patch.object(companion, "status", return_value={"hud": True}))
        self.data = {"host": "192.168.1.3", "code": "a" * 16 + "-12345678"}

    def test_qr_round_trip(self):
        response = self.client.post("/api/companion/qr", json={"host": self.data["host"]})
        self.assertEqual(response.headers["Cache-Control"], "no-store")
        png = np.frombuffer(base64.b64decode(response.json["image"]), np.uint8)
        ticket = cv2.QRCodeDetector().detectAndDecode(cv2.imdecode(png, 0))[0]
        self.assertRegex(ticket, r"^IOM1:[0-9A-F]{40}$")
        nonce = "1" * 32
        cert = hashlib.sha256(b"phone certificate").hexdigest()
        def proof(role):
            return hmac.digest(ticket.encode(), f"{role}:{cert}:{nonce}".encode(), "sha256").hex().encode() + b"\n"

        url = "/api/companion/qr/check"
        data = {"id": response.json["id"]}
        with patch.object(companion, "_tls") as tls, patch("core.companion.secrets.token_hex", return_value=nonce):
            peer = tls.return_value.__enter__.return_value
            peer.getpeercert.return_value = b"phone certificate"
            peer.makefile.return_value = io.BytesIO(b"WAIT\n")
            self.assertFalse(self.client.post(url, json=data).json["paired"])
            peer.sendall.assert_called_once_with(f"PAIR {nonce}\n".encode())
            peer.makefile.return_value = io.BytesIO(proof("phone") + b"12345678\n")
            self.assertTrue(self.client.post(url, json=data).json["paired"])
            peer.sendall.assert_called_with(proof("desktop"))
        self.assertTrue(bot_pause.paused())
        self.assertEqual(settings.COMPANION_PAIRING, cert[:16] + "-12345678")
        self.assertEqual(self.client.post(url, json=data).status_code, 409)

    def test_qr_expiry_and_access(self):
        url = "/api/companion/qr"
        body = {"host": self.data["host"]}
        self.assertEqual(self.client.post(url, json=body, base_url="http://example.org").status_code, 403)
        self.assertEqual(self.client.post(url, json={"host": "127.0.0.1"}).status_code, 400)
        with patch("web.companion_api.time.monotonic", return_value=0):
            data = self.client.post(url, json=body).json
        with patch("web.companion_api.time.monotonic", return_value=120):
            self.assertEqual(self.client.post(url + "/check", json={"id": data["id"]}).status_code, 410)
        bot_pause.set_paused(False)
        self.assertEqual(self.client.post(url, json=body).status_code, 409)

    def test_cancel_only_affects_current_ticket(self):
        url = "/api/companion/qr"
        body = {"host": self.data["host"]}
        first = self.client.post(url, json=body).json["id"]
        second = self.client.post(url, json=body).json["id"]
        self.client.delete(url, json={"id": first})
        with patch.object(companion, "pair_qr", return_value=self.data["code"]):
            self.assertTrue(self.client.post(url + "/check", json={"id": second}).json["paired"])
        self.client.delete(url, json={"id": second})
        self.assertEqual(settings.COMPANION_PAIRING, self.data["code"])

    def test_pair_disconnect(self):
        bot_pause.set_paused(False)
        response = self.client.post("/api/companion", json=self.data)
        self.assertTrue(response.json["paired"])
        self.assertTrue(bot_pause.paused())
        self.assertNotIn(self.data["code"], response.get_data(as_text=True))
        self.assertFalse(self.client.delete("/api/companion", json={}).json["paired"])
        self.assertEqual(settings.COMPANION_PAIRING, "")

    def test_resume_cannot_overtake_a_new_pause_or_stale_phone(self):
        ready = dict(active=True, inputEnabled=True, gameVisible=True, ageMs=50)
        self.status.return_value = dict(ready, ageMs=1501)
        self.assertIsNotNone(resume_error())
        self.assertTrue(bot_pause.paused())

        def pause_during_request():
            bot_pause.set_paused(True)
            return ready

        self.status.side_effect = pause_during_request
        self.assertIsNotNone(resume_error())
        self.assertTrue(bot_pause.paused())
        self.status.side_effect = None
        self.status.return_value = ready
        self.assertIsNone(resume_error())
        self.assertFalse(bot_pause.paused())

    def test_bad_input_preserves_pairing_and_lost_phone_can_disconnect(self):
        settings.COMPANION_PAIRING = self.data["code"]
        bot_pause.set_paused(False)
        for code in ("", "   ", "invalid"):
            result = self.client.post("/api/companion", json=dict(self.data, code=code))
            self.assertEqual(result.status_code, 400)
            self.assertEqual(settings.COMPANION_PAIRING, self.data["code"])
        self.assertFalse(bot_pause.paused())
        self.status.side_effect = OSError()
        lost = self.client.get("/api/companion")
        self.assertEqual(lost.status_code, 503)
        self.assertTrue(lost.json["paired"])
        self.assertFalse(self.client.delete("/api/companion", json={}).json["paired"])
        self.assertTrue(bot_pause.paused())

    def test_reject(self):
        for extra in [{"environ_base": {"REMOTE_ADDR": "192.168.1.2"}},
                      {"base_url": "http://example.org"}]:
            self.assertEqual(self.client.post("/api/companion", json=self.data, **extra).status_code, 403)
        self.status.assert_not_called()
        self.status.side_effect = RuntimeError()
        self.assertEqual(self.client.post("/api/companion", json=self.data).status_code, 503)
        self.assertEqual(settings.COMPANION_PAIRING, "")

    def test_no_secret_or_public_ip_in_config(self):
        for item in [{"COMPANION_PAIRING": "secret"}, {"COMPANION_HOST": "8.8.8.8"}]:
            with self.assertRaises(ValueError):
                validation.validate_settings({"adb": item})
