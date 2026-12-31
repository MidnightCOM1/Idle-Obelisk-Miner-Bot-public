"""Local phone observations, separate from the configured gem estimates."""
from datetime import date
import threading
import time
from config import settings
from config.json_store import read_json, atomic_write_json

FILE = settings.BASE_DIR / "config" / "reward_history.json"
_lock = threading.RLock()


def snapshot():
    with _lock:
        try:
            data = read_json(FILE)
        except FileNotFoundError:
            data = {}
        today = date.today().isoformat()
        if data.get("day") != today:
            data.update(day=today, packs=0, looted=0, windows=0)
        return data


def record(*, packs=0, looted=0, rows=None, measurement=None):
    """Only save aggregates and the last observed table, never screenshots."""
    with _lock:
        data = snapshot()
        data["packs"] += packs
        data["looted"] += looted
        if looted:
            data["windows"] += 1
        if rows is not None:
            data.update(rows=rows, observed=time.time())
        if measurement is not None:
            data.update(measurement=measurement)
        atomic_write_json(FILE, data)


def track(**kwargs):
    import config.app_state as state
    if not getattr(state, "gem_statistics_enabled", True):
        return
    try:
        record(**kwargs)
    except (ValueError, OSError, TypeError) as exc:
        from core.file_logger import bot_log
        bot_log(f"[STATS] Could not update phone history: {type(exc).__name__}")


def reset():
    with _lock:
        atomic_write_json(FILE, {})
