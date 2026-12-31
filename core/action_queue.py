"""FIFO admission for workers sharing the game's input lock."""
from collections import deque
from dataclasses import dataclass
import threading
import time

from core import bot_pause

LABELS = {"freebies": "Freebie packs", "lootbug": "Lootbugs", "founders": "Founders bundle",
          "notices": "Notices", "live_stats": "Stats export"}
_DEFAULTS = {"freebies": 6, "lootbug": 3, "founders": 3, "notices": 2, "live_stats": 20}


@dataclass(eq=False)
class _Ticket:
    key: str
    label: str
    queued: float
    owner: int
    estimate: float
    started: float = 0
    expected_end: float = 0
    warned: bool = False


class ActionQueue:
    def __init__(self):
        self._changed = threading.Condition()
        self._waiting = deque()
        self._active = None
        self._durations = {}

    def acquire(self, lock, key, valid=lambda: True, label=None):
        """Only the head may touch the native lock. Predicates must be cheap flag reads."""
        with self._changed:
            ticket = _Ticket(key, label or LABELS.get(key, key), time.monotonic(),
                             threading.get_ident(), self._durations.get(key, _DEFAULTS.get(key, 5)))
            self._waiting.append(ticket)
            try:
                while not bot_pause.interrupted() and valid():
                    if self._active is None and self._waiting[0] is ticket:
                        if not lock.acquire(blocking=False):
                            return False  # Unmanaged owner. Keep the worker's fallback retry.
                        ticket.started = time.monotonic()
                        ticket.expected_end = ticket.started + ticket.estimate
                        self._active = ticket
                        return True
                    # Release the condition during waits. Periodically check cancellation
                    # even when the owner is blocked inside a device call.
                    self._changed.wait(.25)
            finally:
                self._waiting.remove(ticket)
                if self._active is None:
                    self._changed.notify_all()
        return False

    def expect_wait(self, seconds):
        """Account for known animation, workflow and manual interaction delays."""
        with self._changed:
            active = self._active
            if active and active.owner == threading.get_ident():
                active.expected_end = max(active.expected_end, time.monotonic() + seconds)

    def release(self, lock):
        with self._changed:
            active = self._active
            if not active or active.owner != threading.get_ident():
                raise RuntimeError("Only the active worker can release the game action")
            duration = time.monotonic() - active.started
            previous = self._durations.get(active.key, duration)
            self._durations[active.key] = max(1, .65 * previous + .35 * duration)
            lock.release()
            self._active = None
            self._changed.notify_all()

    def snapshot(self, deadlines=()):
        """Separate actual FIFO starts from future timer deadlines."""
        warning = None
        with self._changed:
            now = time.monotonic()
            active = self._active
            busy = {item.key for item in self._waiting}
            result = dict(active=None, waiting=[], scheduled=[], paused=bot_pause.paused())
            eta = 0
            if active:
                busy.add(active.key)
                elapsed = now - active.started
                eta = active.expected_end - now
                if eta <= 0:
                    eta = None
                result["active"] = dict(label=active.label, elapsed_s=elapsed,
                                        remaining_s=eta, overdue=eta is None)
                if now > active.expected_end + max(30, active.estimate) and not active.warned:
                    active.warned = True
                    warning = f"[QUEUE] {active.label} still running after {elapsed:.0f}s"
            for item in self._waiting:
                result["waiting"].append(dict(label=item.label, wait_s=now-item.queued, eta_s=eta))
                if eta is not None:
                    eta += item.estimate
        if warning:
            from core.file_logger import bot_log
            bot_log(warning)
        if not result["paused"]:
            wall = time.time()
            result["scheduled"] = [dict(label=label, eta_s=max(0, due-wall))
                                   for key, label, due in sorted(deadlines, key=lambda row: row[2])
                                   if key not in busy and due > 0]
        return result


actions = ActionQueue()


def dashboard(state, workflows):
    deadlines = []
    if state.game_running:
        for key, label in LABELS.items():
            if key == "live_stats" or getattr(state, key + "_enabled", False):
                deadlines.append((key, label, getattr(state, key + "_next_check_ts", 0) or 0))
        if state.workflows_master_enabled:
            deadlines.extend(("wf:" + wf["slug"], wf["name"], wf["next_due_ts"])
                             for wf in workflows if wf["enabled"] and not wf["inactive"] and not wf["running"])
    return actions.snapshot(deadlines)
