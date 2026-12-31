# web/state_builder.py - Bot state dictionary builder
"""
Builds the state dict pushed to dashboard clients every second.
"""
import time
from core import action_queue, bot_pause


def _get_gem_statistics():
    """Safely fetch gem statistics."""
    try:
        from features.gem_statistics import get_gem_statistics
        return get_gem_statistics().get_stats()
    except Exception:
        return {}


def _pack_snapshot(state):
    reading = getattr(state, "freebie_observation", None)
    if not reading or not state.game_running:
        return None
    observed, bank, capacity, seconds = reading
    age = time.monotonic() - observed
    if age < 0 or age >= seconds:
        return None
    return dict(bank=bank, capacity=capacity, age_s=age, remaining_s=seconds-age)


def build_state_dict():
    """Build state dict for the web UI."""
    try:
        import config.app_state as state
        import config.settings as settings
        import config.config_workflows as workflow_config
        from core.adb_helper import get_active_device, _connected

        now = time.time()

        # Build workflows list (sorted by user-defined order)
        wf_list = []
        with state.workflows_lock:
            items = [(slug, wf) for slug, wf in workflow_config.WORKFLOWS.items() if isinstance(wf, dict)]
            runtime = {slug: dict(rt) for slug, rt in state.workflows.items()}
            running = state.workflows_running
            master_enabled = state.workflows_master_enabled
            reload_status = state.workflows_reload_status
            reload_error = state.workflows_reload_error
        items.sort(key=lambda kv: (int(kv[1].get("order", 999)), kv[0]))
        for slug, wf in items:
            rt = runtime.get(slug, {})
            next_due = float(rt.get("next_due_ts", 0.0))
            wf_list.append({
                "slug": slug,
                "name": wf.get("name", slug),
                "description": wf.get("description", ""),
                "order": int(wf.get("order", 999)),
                "inactive": bool(wf.get("inactive", False)),
                "interval_s": float(wf.get("interval_s", 60.0)),
                "enabled": bool(rt.get("enabled", False)),
                "next_due_ts": next_due,
                "next_remaining": max(0, int(next_due - now)) if next_due > 0 else 0,
                "last_run_ts": float(rt.get("last_run_ts", 0.0)),
                "last_status": rt.get("last_status", ""),
                "run_count": int(rt.get("run_count", 0)),
                "running": (running == slug),
                "step_count": len([st for st in (wf.get("steps") or []) if not st.get("_disabled")]),
            })

        return {
            "started": True,
            "game_running": state.game_running,
            "adb_connected": _connected,
            "adb_device": get_active_device(),
            "gems": {
                "collected": state.gem_collected,
            },
            "cooldowns": {
                "normal_remaining": max(0, int(state.gem_cooldown_until - now)),
            },
            "workflows_master_enabled": bool(master_enabled),
            "workflows": wf_list,
            "workflows_running": running,
            "workflows_reload_status": reload_status,
            "workflows_reload_error": reload_error,
            "gem_statistics_enabled": getattr(state, 'gem_statistics_enabled', True),
            "screenshot_visible": getattr(state, 'screenshot_visible', True),
            "gem_statistics": _get_gem_statistics() if getattr(state, 'gem_statistics_enabled', True) else {},
            "freebies": {
                "observation": _pack_snapshot(state),
                "banked": getattr(state, "freebie_banked", None),
                "capacity": getattr(state, "freebie_capacity", None),
                "ready_ts": getattr(state, "freebie_ready_ts", 0.0),
                "enabled": getattr(state, 'freebies_enabled', True),
                "claimed": getattr(state, 'freebies_claimed_count', 0),
                "diamonds": getattr(state, 'freebies_diamonds_total', 0),
                "last_claim_ts": getattr(state, 'freebies_last_claim_ts', 0.0),
                "next_check_ts": getattr(state, 'freebies_next_check_ts', 0.0),
                "next_check_remaining": max(0, int(getattr(state, 'freebies_next_check_ts', 0.0) - now)),
            },
            "detect_level": {
                "enabled": getattr(state, 'detect_level_enabled', True),
                "armed": int(getattr(state, 'detect_level_digits_loaded', 0)) > 0,
                "digits_loaded": int(getattr(state, 'detect_level_digits_loaded', 0)),
                "current": getattr(state, 'current_level', None),
                "last_ts": float(getattr(state, 'current_level_ts', 0.0)),
                "last_age": (int(now - getattr(state, 'current_level_ts', 0.0))
                             if getattr(state, 'current_level_ts', 0.0) > 0 else None),
                "next_check_ts": float(getattr(state, 'detect_level_next_check_ts', 0.0)),
                "next_check_remaining": max(0, int(getattr(state, 'detect_level_next_check_ts', 0.0) - now)),
                "last_error": getattr(state, 'detect_level_last_error', ""),
            },
            "paused": bot_pause.paused(),
            "action_queue": action_queue.dashboard(state, wf_list),
            "action_lock": {
                "locked": bool(getattr(state, 'ingame_action_lock', None) and state.ingame_action_lock.locked()),
            },
            "lootbug": {
                "open_only": bool(getattr(settings, "PHONE_FRAME", None)),
                "visible": getattr(state, "lootbug_visible", False),
                "dialog_until": getattr(state, "lootbug_dialog_until", 0.0),
                "dialog_remaining": max(0, getattr(state, "lootbug_dialog_until", 0.0) - time.monotonic()),
                "last_scan_ts": getattr(state, "lootbug_last_scan_ts", 0.0),
                "alerts": getattr(state, "lootbug_alerts", 0),
                "bulk": getattr(state, "lootbug_all_visible", False),
                "enabled": getattr(state, 'lootbug_enabled', False),
                "clicked": getattr(state, 'lootbug_clicked_count', 0),
                "bonus_count": getattr(state, 'lootbug_bonus_count', 0),
                "last_click_ts": getattr(state, 'lootbug_last_click_ts', 0.0),
                "next_check_ts": getattr(state, 'lootbug_next_check_ts', 0.0),
                "next_check_remaining": max(0, int(getattr(state, 'lootbug_next_check_ts', 0.0) - now)),
            },
            "founders": {
                "enabled": state.founders_enabled,
                "clicked": state.founders_clicked_count,
                "last_click_ts": state.founders_last_click_ts,
                "next_check_ts": state.founders_next_check_ts,
                "next_check_remaining": max(0, int(state.founders_next_check_ts - now)),
            },
            "notices": {
                "enabled": state.notices_enabled,
                "clicked": state.notices_clicked_count,
                "last_scan_ts": state.notices_last_scan_ts,
                "next_check_ts": state.notices_next_check_ts,
                "last_scan_age": max(0, int(now - state.notices_last_scan_ts)) if state.notices_last_scan_ts > 0 else None,
                "next_check_remaining": max(0, int(state.notices_next_check_ts - now)),
                "status": state.notices_status,
                "error": state.notices_error,
                "score": state.notices_last_score,
            },
        }
    except Exception as e:
        return {"started": False, "error": str(e)}
