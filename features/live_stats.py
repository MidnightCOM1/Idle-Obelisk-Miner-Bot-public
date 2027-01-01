"""Read the game's JSON export on the configured Android phone."""
import json
import math
from config.json_store import atomic_write_json, read_json
import re
import struct
import subprocess
import threading
import time

from config import app_state as state, settings
from core.action_queue import actions
from core import adb_helper as bridge, bot_pause
from core.file_logger import bot_log
from core.scroll import scroll_up
from core.tapper import tap
from core.vision import find_template

CACHE = settings.BASE_DIR / "config" / "live_stats.json"
INTERVAL = 1800
_status = "Waiting"
_due = 0
_wake = threading.Event()


def unpack(output, now):
    # Only decode the hex columns of service's Parcel dump. Never log clip text.
    parts = re.findall(r"(?m)^\s*0x[0-9a-f]+: ((?:[0-9a-f]{8} ){1,4})", output)
    raw = b"".join(struct.pack("<I", int(word, 16)) for part in parts for word in part.split())
    for codec in ("utf-8", "utf-16le"):
        start = raw.find('{"version":'.encode(codec))
        if start < 0:
            continue
        obj, _ = json.JSONDecoder().raw_decode(raw[start:].decode(codec, errors="replace"))
        return _validate_export(obj, now, max_age=45)
    raise ValueError("No current game export")


def _validate_export(obj, now, max_age):
    stats = obj.get("stats") if isinstance(obj, dict) else None
    if not isinstance(stats, dict) or not re.fullmatch(r"v\d+\.\d+\.\d+", str(obj.get("version"))):
        raise ValueError("Invalid game export")
    if not all(k in stats for k in ("freebie_bank_cap", "stickers_array", "game_speed_multi", "obelisk_level")):
        raise ValueError("Missing game fields")
    if not isinstance(stats["stickers_array"], list) or any(not re.fullmatch("[a-z0-9_]+", k) for k in stats):
        raise ValueError("Invalid game fields")
    if not all(isinstance(x, (int, float)) and math.isfinite(x)
               for value in stats.values() for x in (value if isinstance(value, list) else [value])):
        raise ValueError("Invalid game values")
    if not isinstance(obj.get("time"), (float, int)):
        raise ValueError("Invalid export date")
    stamp = (float(obj["time"]) - 25569) * 86400
    if not -45 <= now - stamp <= max_age:
        raise ValueError("No current game export")
    return dict(version=obj["version"], stats=stats, exported=stamp)


def _shell(command):
    device = bridge.get_active_device()
    bridge._phone_args(("shell", "screencap"), device)
    return subprocess.check_output([settings.ADB, "-s", device, "shell", command],
                                   creationflags=bridge._CREATE_FLAGS, timeout=12,
                                   stderr=subprocess.DEVNULL).decode("ascii", "ignore")


def _read():
    if getattr(settings, "COMPANION_WIFI", False):
        from core import companion
        status = companion.status()
        if not status.get("statsReady") or bot_pause.interrupted():
            return None
        return _validate_export(companion.read_stats(), time.time(), max_age=300)
    # Confirm the read transaction on this firmware before using its numeric ID.
    check = _shell(r"""dexdump /system/framework/framework.jar 2>/dev/null | sed -n '/Class descriptor.*Landroid\/content\/IClipboard\$Stub;/{:a;n;/^Class #/q;p;ba;}' | grep -A4 "name.*'TRANSACTION_getPrimaryClip'" """)
    if not re.search(r"value\s*:\s*4\b", check) or bot_pause.interrupted():
        raise ValueError("Clipboard interface unavailable")
    return unpack(_shell('service call clipboard 4 s16 com.android.shell s16 "" i32 0 i32 0'), time.time())


def _frame():
    import cv2
    from features.notices import _phone_image
    return cv2.cvtColor(_phone_image(), cv2.COLOR_BGR2GRAY)


def _hit(img, name, roi):
    match = find_template(img, "stats/" + name + ".png", roi, .93)
    return (match["cx"], match["cy"]) if match["found"] else None


def _stats(img):
    return (_hit(img, "header", (150, 175, 720, 245))
            and _hit(img, "profile", (280, 1595, 490, 1700)))


def _button(img):
    return _hit(img, "export", (0, 245, 220, 1610))


def _exit(img):
    return _hit(img, "exit", (465, 1720, 610, 1840))


def _click(point):
    if not point or bot_pause.interrupted() or not tap(*point, jitter=0, hold_ms=55):
        raise RuntimeError("Input stopped")


def collect():
    if getattr(settings, "COMPANION_WIFI", False):
        return _read()
    img = _frame()
    home = _hit(img, "home", (365, 1720, 495, 1840))
    if not home or _exit(img) or img[1746:1818,395:468].mean() < 55:
        return None
    _click(home)
    try:
        time.sleep(.5)
        img = _frame()
        if not _hit(img, "misc", (0, 1170, 370, 1260)) or not _exit(img):
            return None
        _click(_hit(img, "stats", (85, 1240, 255, 1430)))
        time.sleep(.5)
        for i in range(16):
            img = _frame()
            if not _stats(img) or bot_pause.interrupted():
                return None
            point = _button(img)
            if point:
                # A moving row must settle before the double tap.
                time.sleep(.35)
                confirm = _frame()
                stable = _button(confirm)
                if not _stats(confirm) or not stable or abs(stable[1]-point[1]) > 4:
                    continue
                bot_log(f"[STATS] Export button located after {i} scroll checks")
                _click(stable)
                _click(stable)
                time.sleep(.6)
                return _read()
            if i == 15 or not scroll_up(area=(340, 310, 570, 1530), distance=1110, duration_ms=230):
                break
            time.sleep(.75)
    finally:
        if not bot_pause.interrupted():
            img = _frame()
            if _exit(img) and (_stats(img) or _hit(img, "misc", (0,1170,370,1260))):
                _click(_exit(img))
                time.sleep(.4)


def latest():
    try:
        return read_json(CACHE)
    except (OSError, ValueError):
        return {}


def info():
    status = "Paused" if bot_pause.paused() else _status
    if not settings.PHONE_FRAME:
        status = "Enable PHONE_PROFILE in ADB settings to automate exports"
    return dict(data=latest(), due=_due, status=status,
                enabled=bool(settings.PHONE_FRAME) and not bot_pause.paused())


def request_export():
    if settings.PHONE_FRAME and not bot_pause.paused() and _status != "Exporting":
        _wake.set()


def _wifi_worker():
    """Only import an explicit paste. Never take the action lock or drive the game."""
    global _status, _due
    instruction = "Paste the in-game JSON export in Companion"
    while True:
        if not bot_pause.begin_cycle():
            continue
        _wake.clear()
        _status = instruction
        delay = 10
        if getattr(settings, "COMPANION_PAIRING", ""):
            try:
                result = _read()
                if result and not bot_pause.interrupted():
                    if result["exported"] > latest().get("exported", 0):
                        atomic_write_json(CACHE, result)
                        _status = "Updated. Paste a new export and request to refresh early"
                        bot_log(f"[STATS] Companion imported {len(result['stats'])} fields")
                        delay = INTERVAL
                    else:
                        # An early manual refresh can race a new paste. Keep
                        # polling until a newer export actually arrives.
                        _status = "Already imported. Paste a newer export in Companion"
            except ValueError:
                _status = "Paste a fresh game export in Companion (within 5 minutes)"
                delay = 60
            except Exception:
                _status = "Check Companion connection"
        else:
            _status = "Pair Companion to import game stats"
        _due = time.time() + delay
        _wake.wait(delay)


def _worker():
    global _status, _due
    if getattr(settings, "COMPANION_WIFI", False):
        return _wifi_worker()
    _due = latest().get("exported", 0) + INTERVAL
    state.live_stats_next_check_ts = _due
    while True:
        if not bot_pause.begin_cycle():
            continue
        if time.time() < _due and not _wake.wait(1):
            continue
        if not actions.acquire(state.ingame_action_lock, "live_stats"):
            time.sleep(.25)
            continue
        try:
            if bot_pause.interrupted():
                continue
            _wake.clear()
            _status = "Exporting"
            result = collect()
            if result:
                atomic_write_json(CACHE, result)
                _due = result["exported"] + INTERVAL
                _status = "Updated"
                bot_log(f"[STATS] Imported {len(result['stats'])} fields")
            else:
                _status = "Waiting for game screen"
                _due = time.time() + 60
        except Exception as exc:
            _status = "Export unavailable"
            _due = time.time() + 180
            bot_log(f"[STATS] Retry in 3 minutes ({type(exc).__name__})")
        finally:
            state.live_stats_next_check_ts = _due
            actions.release(state.ingame_action_lock)


def start():
    if getattr(settings, "PHONE_FRAME", None):
        threading.Thread(target=_worker, name="live-stats", daemon=True).start()
