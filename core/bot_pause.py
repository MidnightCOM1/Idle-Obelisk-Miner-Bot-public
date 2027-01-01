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
        # A second pause must also cancel a pending Wi-Fi resume check.
        if value:
            _running.clear()
            _epoch += 1
        elif not value:
            _running.set()


def pause_generation():
    with _lock:
        return _epoch


def resume_if_unchanged(generation):
    """Commit a delayed resume only if no newer pause was requested."""
    with _lock:
        if generation != _epoch:
            return False
        _running.set()
        return True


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
