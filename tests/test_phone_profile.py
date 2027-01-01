"""Phone profile regression checks. No calls to real Android devices."""
import unittest
from contextlib import ExitStack
from unittest.mock import patch

import cv2
import numpy as np
from core import adb_helper as bridge, screen_cache as cache


class PhoneProfileTests(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.stack.enter_context(patch.object(bridge.settings, "COMPANION_WIFI", False))
        profile = (1440, 3120, 864, 1872)
        self.stack.enter_context(patch.object(bridge.settings, "PHONE_FRAME", profile))
        self.info = self.stack.enter_context(patch.object(bridge.subprocess, "check_output"))
        self.info.return_value = (b"cur=1440x3120 app=1440x3120\n"
                                  b"mCurrentFocus=Window{abc u0 com.checkbox.minershminer/.RunnerActivity}")

    def convert(self, *args):
        return bridge._phone_args(("shell", "input", *args), bridge.DEVICE)

    def test_reject_other_device(self):
        with self.assertRaises(RuntimeError):
            bridge._phone_args(("shell", "input", "tap", "1", "2"), "another-device")
        self.info.assert_not_called()

    def test_positions_and_hold(self):
        self.assertEqual(self.convert("tap", "536", "1782")[3:], ("893", "2970"))
        self.assertEqual(self.convert("swipe", "432", "936", "726", "1782", "100")[3:],
                         ("720", "1560", "1210", "2970", "100"))
        with self.assertRaises(ValueError):
            self.convert("tap", "864", "0")

    def test_wrong_window_and_rotation(self):
        self.info.return_value = self.info.return_value.replace(b"1440x3120", b"3120x1440")
        with self.assertRaises(RuntimeError):
            self.convert("tap", "70", "70")
        self.info.return_value = b"cur=1440x3120 app=1440x3120\nmCurrentFocus=Window{other}"
        with self.assertRaises(RuntimeError):
            self.convert("tap", "70", "70")
        with self.assertRaises(RuntimeError):
            bridge._phone_args(("shell", "screencap", "-p"), bridge.DEVICE)

    def test_full_frame(self):
        def png(h, w):
            return cv2.imencode(".png", np.zeros((h, w, 3), np.uint8))[1].tobytes()
        data = png(3120, 1440)
        self.assertEqual(cache._decode(data).shape, (1872, 864))
        self.assertEqual(cache._decode(data, True).shape, (1872, 864, 3))
        with self.assertRaises(ValueError):
            cache._decode(png(1440, 3120))
