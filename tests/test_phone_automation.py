"""Exercise OpenCV and phone feature paths without touching a device."""
import unittest
from contextlib import ExitStack
from unittest.mock import patch
import cv2
import numpy as np
from config import settings as s
from features import lootbug, founders, freebies


def frame(*parts):
    image = np.full((1872, 864), 70, np.uint8)
    for name, x, y in parts:
        tpl = cv2.imread(str(s.IMG_DIR / name), 0)
        h, w = tpl.shape
        image[y:y+h, x:x+w] = tpl
    return image


class PhoneAutomation(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        from config.phone_profile import DEFAULTS
        from config.user_overrides import apply_overrides_to_settings
        profile = {"PHONE_FRAME": (1440, 3120, 864, 1872)}
        apply_overrides_to_settings(profile, DEFAULTS)
        for key, value in profile.items():
            self.stack.enter_context(patch.object(s, key, value, create=True))

    def reward_clock(self):
        clock = self.stack.enter_context(patch.object(lootbug, "time"))
        clock.time.return_value = 100
        clock.monotonic.return_value = 10

        def advance(seconds):
            clock.monotonic.return_value += seconds

        self.stack.enter_context(patch.object(lootbug, "_sleep_interruptible", side_effect=advance))
        self.stack.enter_context(patch.object(lootbug.state, "lootbug_last_scan_ts", 0))
        self.stack.enter_context(patch.object(lootbug.state, "lootbug_dialog_until", 0))
        return clock

    def test_lootbug_open_only(self):
        clock = self.reward_clock()
        image = frame(("Lootbug/lootbug_tpl_1.png", 384, 892), ("freebie/phone_menu.png",395,1746))
        buy = frame(("Lootbug/lootheader.png",306,607),("Lootbug/lootbug_buy_bonus.png",310,740))
        with (patch.object(lootbug, "_get_screen_for_scan", return_value=image),
              patch.object(lootbug, "_fresh_own_screen", side_effect=[image, buy, buy, frame()]),
              patch.object(lootbug, "tap", return_value=True) as tap,
              patch.object(lootbug, "_log"),
              patch.object(lootbug, "_buy_when_visible") as buy_flow,
              patch.object(lootbug.state, "lootbug_enabled", True),
              patch.object(lootbug.state, "lootbug_clicked_count", 0),
              patch.object(lootbug.state, "lootbug_alerts", 0, create=True),
              patch.object(lootbug.state, "lootbug_visible", False, create=True)):
            self.assertTrue(lootbug._run_scan_cycle())
            self.assertEqual(lootbug.state.lootbug_alerts, 1)
            self.assertFalse(lootbug.state.lootbug_visible)
            self.assertEqual(tap.call_args.args,(406,936))
            self.assertEqual(tap.call_count,1)
            buy_flow.assert_not_called()
            self.assertAlmostEqual(clock.monotonic(), 40.5)
            self.assertEqual(lootbug.state.lootbug_dialog_until, 0)
            self.assertEqual(lootbug.state.lootbug_last_scan_ts, 100)

    def test_single_reward_never_releases_on_early_template_miss(self):
        clock = self.reward_clock()
        with (patch.object(lootbug.state, "lootbug_enabled", True),
              patch.object(lootbug, "_fresh_own_screen", return_value=frame()) as capture,
              patch.object(lootbug, "tap") as tap):
            lootbug._wait_phone_reward(40, lootbug._activation_generation)
            self.assertAlmostEqual(clock.monotonic(), 40)
            capture.assert_called_once()
            tap.assert_not_called()

    def test_reward_wait_stops_on_pause_and_cleans_up(self):
        clock = self.reward_clock()
        with (patch.object(lootbug.state, "lootbug_enabled", True),
              patch.object(lootbug.bot_pause, "interrupted", side_effect=[False, True]),
              patch.object(lootbug, "_fresh_own_screen") as capture):
            lootbug._wait_phone_reward(40, lootbug._activation_generation)
            self.assertAlmostEqual(clock.monotonic(), 10.25)
            self.assertEqual(lootbug.state.lootbug_dialog_until, 0)
            capture.assert_not_called()

    def test_no_open_on_dimmed_menu(self):
        img = frame(("Lootbug/lootbug_tpl_1.png", 384, 892), ("freebie/phone_menu.png",395,1746)) // 4
        with (patch.object(lootbug, "_get_screen_for_scan", return_value=img),
              patch.object(lootbug, "_fresh_own_screen", return_value=img),
              patch.object(lootbug.state, "lootbug_enabled", True),
              patch.object(lootbug,"tap") as tap):
            self.assertFalse(lootbug._run_scan_cycle())
            tap.assert_not_called()

    def test_notice_close_without_archive(self):
        from features import notices
        image = np.full((1872,864,3), 80, np.uint8)
        image[[871,1006],35:272] = (107,65,82)
        image[902:980,299] = (74,49,58)
        with (patch.object(notices,"_image",side_effect=[image,np.zeros_like(image)]),
              patch.object(notices,"is_game_running",return_value=True),
              patch.object(notices,"tap",return_value=True) as tap,
              patch.object(notices.state,"notices_enabled",True),
              patch.object(notices.state,"notices_clicked_count",0),
              patch.object(notices.time,"sleep"),
              patch.object(notices,"archive") as archive):
            self.assertEqual(notices._cycle(),"ok")
            self.assertEqual(notices.state.notices_clicked_count,1)
            self.assertEqual(tap.call_args.args,(144,938))
            self.assertFalse(archive.mock_calls)

    def test_founder_present_then_absent(self):
        image = frame((s.FOUNDERS_TEMPLATE, 301, 494))
        with patch.object(founders, "_get_screen_for_scan", return_value=image), \
             patch.object(founders, "get_screen", return_value=(frame(),864,1872)) as fresh, \
             patch.object(founders, "_detected_generation", None), \
             patch.object(founders.state, "founders_enabled", True), \
             patch.object(founders.state, "founders_clicked_count", 0), \
             patch.object(founders, "tap", return_value=True) as tap, patch.object(founders, "_log"):
            founders._run_claim_chain()
            h,w = cv2.imread(str(s.IMG_DIR / s.FOUNDERS_TEMPLATE), 0).shape
            self.assertEqual(tap.call_args.args, (301+w//2,494+h//2))
            self.assertEqual(tap.call_count, 1)
            self.assertEqual(founders.state.founders_clicked_count, 1)
            fresh.assert_called_once()

    def test_freebie_must_match_row_and_shop(self):
        header = ("freebie/phone_shop_header.png",684,190)
        pack = ("freebie/phone_pack.png",145,465)
        claim = ("freebie/phone_claim.png",679,518)
        with patch.object(freebies,"_cycle_active",return_value=True), \
             patch.object(freebies,"_log"), patch.object(freebies,"tap") as tap, \
             patch.object(freebies,"_shop_frame",side_effect=[
                 (None,frame(pack,claim)),
                 (None,frame(header,pack,("freebie/phone_claim.png",679,750))),
                 (None,frame(header,pack,claim)),
                 (None,frame(header,pack,("freebie/phone_claim_alt.png",679,518)))]):
            self.assertIsNone(freebies._phone_claim(0))
            self.assertIsNone(freebies._phone_claim(0))
            for _ in range(2):
                self.assertEqual(freebies._phone_claim(0)["cx"],739)
            tap.assert_not_called()
