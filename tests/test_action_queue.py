"""Queue scheduling tests with no connected device."""
import threading
import unittest
from unittest.mock import patch
from types import SimpleNamespace

from core import action_queue, bot_pause


class ActionQueueTests(unittest.TestCase):
    def setUp(self):
        self.queue = action_queue.ActionQueue()
        self.lock = threading.Lock()

    def test_arrival_order_cancellation_and_no_early_lock_attempts(self):
        calls = []
        acquired = []
        native = self.lock

        class CountingLock:
            def acquire(self, blocking):
                calls.append(threading.current_thread().name)
                return native.acquire(blocking)

            def release(self):
                native.release()

        lock = CountingLock()
        self.assertTrue(self.queue.acquire(lock, "live_stats"))
        self.queue.expect_wait(40)
        cancel = threading.Event()

        def run(key, ready):
            def valid():
                ready.set()
                return key != "notices" or not cancel.is_set()

            if self.queue.acquire(lock, key, valid):
                acquired.append(key)
                self.queue.release(lock)

        threads = []
        try:
            for key in ["freebies", "notices", "lootbug"]:
                ready = threading.Event()
                t = threading.Thread(target=run, args=(key, ready), name=key, daemon=True)
                threads.append(t)
                t.start()
                self.assertTrue(ready.wait(2))
            waiting = self.queue.snapshot()["waiting"]
            self.assertEqual(len(waiting), 3)
            self.assertGreater(waiting[0]["eta_s"], 30)
            self.assertGreater(waiting[1]["eta_s"], waiting[0]["eta_s"])
            cancel.set()
            threads[1].join(2)
            self.assertEqual(len(self.queue.snapshot()["waiting"]), 2)
            self.assertEqual(len(calls), 1)
        finally:
            self.queue.release(lock)
        for t in threads:
            t.join(2)
            self.assertFalse(t.is_alive())
        self.assertEqual(acquired, ["freebies", "lootbug"])
        self.assertEqual(calls[1:], acquired)
        self.assertFalse(native.locked())

    def test_quick_pause_resume_cancels_waiter(self):
        ready = threading.Event()
        results = []

        def run():
            bot_pause.begin_cycle()
            ok = self.queue.acquire(self.lock, "freebies", lambda: ready.set() or True)
            results.append(ok)
            if ok:
                self.queue.release(self.lock)

        self.queue.acquire(self.lock, "lootbug")
        t = threading.Thread(target=run, daemon=True)
        t.start()
        try:
            self.assertTrue(ready.wait(2))
            bot_pause.set_paused(True)
            self.assertTrue(self.queue.snapshot()["paused"])
        finally:
            bot_pause.set_paused(False)
            bot_pause.begin_cycle()
            self.queue.release(self.lock)
        t.join(2)
        self.assertEqual(results, [False])

    def test_learned_duration_warning_once_and_no_forced_release(self):
        with patch("core.action_queue.time.monotonic", return_value=100) as clock, \
                patch("core.file_logger.bot_log") as log:
            self.queue.acquire(self.lock, "freebies")
            clock.return_value += 9
            self.queue.release(self.lock)
            self.queue.acquire(self.lock, "freebies")
            self.assertEqual(self.queue.snapshot()["active"]["remaining_s"], 9)
            clock.return_value += 10
            self.assertTrue(self.queue.snapshot()["active"]["overdue"])
            log.assert_not_called()
            clock.return_value += 40
            self.queue.snapshot()
            self.queue.snapshot()
            log.assert_called_once()
            self.assertTrue(self.lock.locked())
            self.queue.release(self.lock)

    def test_schedule_excludes_active_disabled_and_inactive(self):
        state = SimpleNamespace(game_running=True, workflows_master_enabled=True,
                                freebies_enabled=True, freebies_next_check_ts=120,
                                founders_enabled=False, founders_next_check_ts=101,
                                live_stats_next_check_ts=150)
        wf = dict(enabled=True, running=False, inactive=False, slug="check", name="Check", next_due_ts=110)
        with patch.object(action_queue, "actions", self.queue), patch("core.action_queue.time.time", return_value=100):
            self.queue.acquire(self.lock, "freebies")
            data = action_queue.dashboard(state, [wf, dict(wf, inactive=True)])
            self.assertEqual(data["scheduled"], [dict(label="Check", eta_s=10), dict(label="Stats export", eta_s=50)])
            self.queue.release(self.lock)
