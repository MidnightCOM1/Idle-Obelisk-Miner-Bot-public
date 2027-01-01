"""Offline workflow and stats regression checks for the Companion transport."""
import threading
import unittest
from contextlib import ExitStack
from unittest.mock import Mock, call, patch

import numpy as np

from config.phone_profile import WORKFLOWS
from core.vision import _load_template_gray
from features import live_stats, workflows as wf


class CoordinateTests(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.stack.enter_context(patch.object(wf.s, "COMPANION_WIFI", True))
        self.stack.enter_context(patch.object(wf.bot_pause, "interrupted", return_value=False))
        self.stack.enter_context(patch.multiple(
            wf, _stop_evt=threading.Event(), _cancel_evt=threading.Event(),
            tap=Mock(return_value=True), adb=Mock(), scroll=Mock(return_value=True),
            is_game_running=Mock(return_value=True), _interruptible_sleep=Mock(),
            _log_step=Mock()))

    def test_phone_bomb_control_ignores_floor_but_distinguishes_open_and_closed(self):
        steps = WORKFLOWS["bomb_basic_rotation_all"]["steps"]
        with patch.object(wf.s, "PHONE_FRAME", (1440, 3120, 864, 1872)):
            for step, opposite in ((steps[0], steps[-1]), (steps[-1], steps[0])):
                tpl = _load_template_gray("workflows/" + step["template"] + ".png")
                h, w = tpl.shape
                frame = np.full((1872, 864), 80, np.uint8)
                frame[1520+12:1520+h-12, 738+12:738+w-12] = tpl[12:-12, 12:-12]
                with patch.object(wf, "_wf_screen", return_value=frame):
                    wf.tap.reset_mock()
                    self.assertTrue(wf._step_click_template(opposite, {}))
                    wf.tap.assert_not_called()
                    self.assertTrue(wf._step_click_template(step, {}))
                    self.assertEqual(wf.tap.call_args.args, (738+w//2, 1520+h//2))

    def test_missing_fire_all_skips_and_still_closes_interface(self):
        slug = "bomb_basic_rotation_all"
        workflow = WORKFLOWS[slug]
        steps = workflow["steps"]
        execute = Mock(return_value=True)
        with patch.dict(wf._STEP_EXECUTORS, click_template=execute), \
                patch.object(wf, "_eval_condition", return_value=(False, False)), patch.object(wf, "_log"):
            result = wf._run_step_list(slug, workflow, steps, 0, [False])
        self.assertEqual(result, "skipped")
        self.assertEqual(execute.call_args_list, [call(steps[0], workflow), call(steps[-1], workflow)])

    def test_missing_frame_stops_all_coordinate_steps(self):
        wf.is_game_running.return_value = False
        for execute in (wf._step_tap_xy, wf._step_tap_roi, wf._step_swipe, wf._step_hold_and_wiggle):
            with self.subTest(step=execute.__name__):
                wf.is_game_running.reset_mock()
                self.assertFalse(execute({"roi": [10, 10, 60, 60]}, {}))
                wf.is_game_running.assert_called_once_with(force=True)
        for action in (wf.tap, wf.scroll, wf.adb):
            action.assert_not_called()

    def test_new_frame_after_long_interval_and_no_replay(self):
        wf.is_game_running.side_effect = [True, False]
        with patch.object(wf, "time") as clock:
            clock.monotonic.side_effect = [10, 10.2, 16]
            self.assertFalse(wf._step_tap_xy({"x": 20, "y": 30, "count": 3}, {}))
        self.assertEqual(wf.is_game_running.call_args_list, [call(force=True)] * 2)
        self.assertEqual(wf.tap.call_count, 2)

    def test_cancel_during_capture_stops_swipe(self):
        def cancel(force):
            wf._cancel_evt.set()
            return True

        wf.is_game_running.side_effect = cancel
        self.assertFalse(wf._step_swipe({}, {}))
        wf.scroll.assert_not_called()

    def test_adb_uses_existing_game_check(self):
        wf.s.COMPANION_WIFI = False
        self.assertTrue(wf._step_tap_xy({"x": 10, "y": 12}, {}))
        wf.is_game_running.assert_not_called()
        wf.tap.assert_called_once()


class StatsTests(unittest.TestCase):
    def test_refresh_before_paste_does_not_skip_the_next_export(self):
        old = {"exported": 10, "stats": {}}
        fresh = {"exported": 20, "stats": {}}
        wake = Mock()
        wake.wait.side_effect = [True, StopIteration()]
        save = Mock()
        with patch.object(live_stats.settings, "COMPANION_PAIRING", "test"), \
                patch.multiple(live_stats, _read=Mock(side_effect=[old, fresh]), _due=0,
                               _status="Waiting", _wake=wake, atomic_write_json=save,
                               latest=Mock(return_value=old), bot_log=Mock()), \
                patch.multiple(live_stats.bot_pause, begin_cycle=Mock(return_value=True),
                               interrupted=Mock(return_value=False)), self.assertRaises(StopIteration):
            live_stats._wifi_worker()
        self.assertEqual(wake.wait.call_args_list, [call(10), call(live_stats.INTERVAL)])
        save.assert_called_once_with(live_stats.CACHE, fresh)
