"""Local Loot-All opt-ins and a persistent daily ceiling on attempted purchases."""
from datetime import date
import threading

from config import settings
from config.json_store import atomic_write_json, read_json

FILE = settings.BASE_DIR / "config" / "loot_all.json"
OFFERS = {
    "ore": ("Ore Income 2x", 15),
    "speed": ("Game Speed 2x", 15),
    "vein": ("Vein Spawn Rate 3x", 15),
    "fish": ("Fishing Ticks +19", 35),
}
# Display-only catalog. Keep these out of OFFERS until both the icon and
# the English label have been verified on the phone's paid rows.
MANUAL_OFFERS = {
    "items": ("Item Chests", 15),
    "relic": ("Relic Chest", 15),
    "cherry": ("Cherry Charges", 15),
    "bomb": ("Bomb Recharge 10x", 15),
    "stars": ("Star Spawn Rate 2x", 25),
    "catch": ("Auto-Catch 100%", 25),
    "archaeology": ("Archaeology Banked Seconds", 25),
}
_lock = threading.RLock()


def discount():
    """The exported reduction applies once per unit, before multiplication."""
    from features import live_stats
    export = live_stats.latest()
    stats = export.get("stats") if isinstance(export, dict) else None
    value = stats.get("lootbug_gem_cost_reduction") if isinstance(stats, dict) else None
    if type(value) in (float, int) and 0 <= value < 15 and int(value) == value:
        return int(value)
    return None


def validate(limit, selected, quantities):
    if not isinstance(selected, dict) or (limit is not None and (type(limit) is not int or not 0 <= limit <= 99999)):
        raise ValueError("Invalid daily limit or selection")
    for key, price in selected.items():
        if key not in OFFERS or type(price) is not int or not 1 <= price <= 999:
            raise ValueError("Invalid offer or price limit")
    if not isinstance(quantities, dict) or any(
            key not in selected or type(count) is not int or not 1 <= count <= 99
            for key, count in quantities.items()):
        raise ValueError("Invalid purchase quantity")
    if selected and limit == 0:
        raise ValueError("Set a daily limit before enabling purchases")


def current():
    with _lock:
        today = date.today().isoformat()
        if not FILE.exists():
            return dict(limit=0, selected={}, quantities={}, day=today, reserved=0)
        data = read_json(FILE)
        validate(data["limit"], data["selected"], data.setdefault("quantities", {}))
        if type(data["reserved"]) is not int or data["reserved"] < 0:
            raise ValueError("Invalid daily balance")
        if data["day"] != today:
            data.update(day=today, reserved=0)
        return data


def save(limit, selected, quantities=None):
    quantities = {} if quantities is None else quantities
    validate(limit, selected, quantities)
    with _lock:
        data = current()
        data.update(limit=limit, selected=selected, quantities=quantities)
        atomic_write_json(FILE, data)
        return data


def reserve(key, price, action, *, attempted=0):
    """Charge the ceiling before sending input. Never retry an uncertain tap."""
    with _lock:
        data = current()
        reduction = discount()
        if (type(price) is not int or price < 1
                or key not in OFFERS or reduction is None or price != OFFERS[key][1] - reduction
                or attempted >= data["quantities"].get(key, 1)
                or data["selected"].get(key, 0) < price
                or (data["limit"] is not None and data["reserved"] + price > data["limit"])):
            return False
        data["reserved"] += price
        atomic_write_json(FILE, data)
        return action()
