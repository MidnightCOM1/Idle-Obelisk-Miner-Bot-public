import unittest
from unittest.mock import patch
from core import bot_pause, adb_helper


class PauseTests(unittest.TestCase):
    def tearDown(self):
        bot_pause.set_paused(False)
        bot_pause.begin_cycle()

    def test_interrupted_cycle_needs_fresh_start(self):
        self.assertTrue(bot_pause.begin_cycle())
        bot_pause.set_paused(True)
        bot_pause.set_paused(True)
        self.assertTrue(bot_pause.paused())
        bot_pause.set_paused(False)
        self.assertTrue(bot_pause.interrupted())
        self.assertTrue(bot_pause.begin_cycle())
        self.assertFalse(bot_pause.interrupted())

    def test_input_stopped_before_dispatch(self):
        bot_pause.begin_cycle()
        with patch.object(adb_helper, "_phone_args", side_effect=lambda args, serial: args), \
             patch.object(adb_helper.subprocess, "run") as run:
            for pause in (True, False):
                bot_pause.set_paused(pause)
                with self.assertRaises(RuntimeError):
                    adb_helper.adb("shell", "input", "tap", "100", "200")
            run.assert_not_called()
