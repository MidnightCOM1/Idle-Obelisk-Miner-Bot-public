"""Process-wide pause with a fresh generation for each worker cycle."""
import threading

_lock = threading.Lock()
_local = threading.local()
_running = threading.Event()
_running.set()
_epoch = 0


def paused():
    return not _running.is_set()


def set_paused(value):
    global _epoch
    with _lock:
        if value and not paused():
            _running.clear()
            _epoch += 1
        elif not value:
            _running.set()


def begin_cycle():
    """Park a worker until resume and discard its previous input permission."""
    with _lock:
        if not paused():
            _local.epoch = _epoch
            return True
    _running.wait(.5)
    return False


def interrupted():
    # A quick resume must never revive taps based on an old frame.
    return paused() or getattr(_local, "epoch", _epoch) != _epoch
