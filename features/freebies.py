# features/freebies.py - Auto-claim freebies (daily gifts / diamond pack)
"""
Periodically checks whether a freebie is claimable and clicks through the
claim flow.

Flow (see README / chat spec):
    1. Use FIRST for fast scans; detection selects SLOW, an icon miss resets FIRST.
    2. Verify game is running. If not, skip this tick.
    3. Pull a fresh screenshot into temp/freebie_scr.png.
    4. Match `freebie_full.png` inside FREEBIES_DETECT_ROI on the base screen.
       If no match -> nothing to do, skip.
    5. Tap the matched button (humanlike jitter).
    6. Pull a new screen, search FREEBIES_CLAIM_ROI for `freebie_claim.png`.
       If not found: scroll to top (multiple full scrolls), then slow-scroll
       down up to FREEBIES_SCROLL_ATTEMPTS times, re-matching each time.
    7. On hit, tap the claim button and check the ADB result. Record an
       estimated X Diamonds (FREEBIES_DIAMONDS_PER_CLAIM); reward unverified.

The worker runs in its own daemon thread and is gated by
`state.freebies_enabled` (toggleable via WebUI).
"""
import threading
from core.action_queue import actions
from core import bot_pause
import time

import config.app_state as state
import config.settings as s

from core.file_logger import bot_log
from core.screen_cache import get_screen
from core.vision import find_template
from core.tapper import tap
from core.scroll import scroll_up, scroll_down
from core.game_state import is_game_running


_SCR_SLOT = "freebie_scr"
_thread = None
_thread_started = False
_stop_evt = threading.Event()
_wake_evt = threading.Event()   # set to make the worker run a cycle ASAP
_activation_generation = 0
_detected_generation = None


def _check_interval() -> float:
    if _detected_generation == _activation_generation:
        return float(s.FREEBIES_CHECK_INTERVAL_S_SLOW)
    return float(s.FREEBIES_CHECK_INTERVAL_S_FIRST)


def _log(msg: str):
    level = getattr(s, "FREEBIES_LOG_LEVEL", "FULL")
    bot_log(msg, level)


def _fresh_screen():
    """Force a new screenshot pull and return the gray image."""
    img, _, _ = get_screen(_SCR_SLOT, max_age=0.0, force=True)
    return img


def _click_with_log(cx: int, cy: int, what: str):
    j = int(getattr(s, "FREEBIES_TAP_JITTER_PX", 4))
    _log(f"[FREEBIES] tap {what} at ({cx},{cy}) jitter=+/-{j}px")
    ok = tap(cx, cy, jitter=j)
    if not ok:
        _log(f"[FREEBIES] tap failed: {what} at ({cx},{cy})")
    return ok


def _cycle_active(generation):
    return (not bot_pause.interrupted() and getattr(state, "freebies_enabled", True) and not _stop_evt.is_set()
            and generation == _activation_generation)


def _cycle_wait(seconds, generation):
    """Keep animation timing, but release a cancelled cycle within 100 ms."""
    remaining = max(0.0, float(seconds))
    actions.expect_wait(remaining)
    while remaining > 0:
        if not _cycle_active(generation):
            return False
        delay = min(0.1, remaining)
        time.sleep(delay)
        remaining -= delay
    return _cycle_active(generation)


def _scroll_to_top(generation):
    """Scroll area hard up (several full scrolls to reach the top)."""
    pre = int(getattr(s, "FREEBIES_SCROLL_TO_TOP_COUNT", 6))
    area = tuple(getattr(s, "FREEBIES_CLAIM_ROI", (645, 107, 835, 1472)))
    _log(f"[FREEBIES] scrolling to top ({pre}x fast, area={area})")
    for _ in range(pre):
        if not _cycle_active(generation):
            return False
        if not scroll_down(area=area, speed="fast"):  # finger DOWN -> list UP
            _log("[FREEBIES] scroll to top failed -> abort cycle")
            return False
        if not _cycle_wait(0.15, generation):
            return False
    return True


def _phone_shop(img):
    return img is not None and find_template(
        img, "freebie/phone_shop_header.png", (655, 178, 850, 249), .92)["found"]


def _claim_button(gray, y):
    area = (652, y + 22, 826, min(y + 135, 1730))
    button = find_template(gray, "freebie/phone_claim.png", area, .91)
    if not button["found"]:
        button = find_template(gray, "freebie/phone_claim_alt.png", area, .91)
    return button


def _shop_frame():
    import cv2
    from features.notices import _phone_image
    color = _phone_image()
    return color, cv2.cvtColor(color, cv2.COLOR_BGR2GRAY)


def _phone_claim(generation):
    """Match both the exact Freebie Pack row and its green Claim button."""
    for attempt in range(5):
        if not _cycle_active(generation):
            return None
        _, img = _shop_frame()
        if not _phone_shop(img):
            _log("[FREEBIES] Shop header absent. Stopping without input.")
            return None
        pack = find_template(img, "freebie/phone_pack.png", (115, 245, 380, 1720), .90)
        if pack["found"]:
            y = pack["cy"]
            _observe_pack(img, y)
            button = _claim_button(img, y)
            if button["found"]:
                return button
            if y < 1590:
                break
        if attempt == 4 or not _cycle_active(generation):
            break
        # Keep drags in the middle column, away from purchase buttons.
        move = scroll_down if attempt == 0 and not pack["found"] else scroll_up
        if not move(area=(320, 270, 590, 1670), speed="mid"):
            return None
        if not _cycle_wait(.6, generation):
            return None
    close = find_template(img, "freebie/phone_close.png", (455, 1728, 630, 1832), .91)
    if close["found"] and _cycle_active(generation):
        _click_with_log(close["cx"], close["cy"], "close-unavailable")
    _log("[FREEBIES] No verified free pack available.")
    return None


def _phone_row():
    """Only allow input on a green Claim in the verified Freebie Pack row."""
    import cv2
    color, gray = _shop_frame()
    if not _phone_shop(gray):
        return None
    pack = find_template(gray, "freebie/phone_pack.png", (115, 245, 380, 1720), .90)
    if not pack["found"]:
        return None
    y = pack["cy"]
    button = _claim_button(gray, y)
    # Anchor the counter to its own fixed Banked label, independent of scrolling.
    label = find_template(gray, "freebie/phone_banked.png", (580,y-30,738,y+30), .91)
    if not label["found"]:
        return None
    count = _observe_pack(gray, y)
    if count is None:
        return None
    if button["found"]:
        x, cy = button["cx"], button["cy"]
        b, green, red = cv2.split(color[cy-38:cy+38,x-55:x+55])
        green_pixels = (green > 110) & (red < 85) & (b < 130)
        if green_pixels.mean() > .36:
            return (x,cy), y, count
    return None, y, count


def _observe_pack(gray, y):
    from core.freebie_timer import read_pack
    seconds, count, capacity = read_pack(gray, y)
    # Never join a new counter with a timer retained from an older frame.
    state.freebie_observation = ((time.monotonic(), count, capacity, seconds)
                                 if None not in (seconds, count, capacity) else None)
    if seconds is not None:
        state.freebie_ready_ts = time.time() + seconds
    if count is not None:
        state.freebie_banked = count
        state.freebie_capacity = capacity
    return count


def _phone_collect_all(generation):
    """A single tap may collect the entire bank. Re-read before any further tap."""
    import random
    row = _phone_row()
    collected = 0
    last_confirmed = None
    retried = False
    while row and row[0] and collected < 40 and _cycle_active(generation):
        target, y, count = row
        if not count:
            break
        started = time.monotonic()
        state.freebie_observation = None
        if not _click_with_log(*target, "claim-button"):
            return collected
        row = None
        unchanged = 0
        for delay in (.18, .35, .55):
            if not _cycle_wait(delay, generation):
                return collected
            check = _phone_row()
            if not check or abs(check[1]-y) > 12:
                continue
            if check[2] is None:
                continue
            delta = count - check[2]
            if delta == 0 and check[0] and all(abs(a-b) <= 6 for a, b in zip(target, check[0])):
                unchanged += 1
            if delta <= 0 or (delta > 1 and (check[2] != 0 or check[0])):
                continue
            row = check
            collected += delta
            last_confirmed = check[2]
            if _thread_started:
                from features.reward_history import track
                track(packs=delta)
            _log(f"[FREEBIES] Banked: {count} -> {check[2]} ({delta} packs)")
            for _ in range(delta):
                _record_claim(verified=True)
            break
        if row is None:
            state.freebie_observation = None
            # A missed tap or instant refresh can leave the same free pack available.
            # Only reuse the last verified match after three consistent fresh frames.
            if unchanged == 3 and not retried:
                retried = True
                row = check
                _log(f"[FREEBIES] Bank still at {count}. Green Claim verified 3 times. Retrying once.")
                continue
            reason = "bank unchanged" if unchanged == 3 else "inconsistent shop readings"
            _log(f"[FREEBIES] No confirmed decrease from {count} ({reason}). Rechecking next cycle.")
            return collected
        if row[0] and row[2] != 0:
            if not _cycle_wait(random.uniform(.5, 1.) - (time.monotonic()-started), generation):
                return collected
    if collected:
        _log(f"[FREEBIES] Confirmed {collected} packs. Last confirmed bank: {last_confirmed}.")
    elif row is None:
        _log("[FREEBIES] No confirmed change. Pack count or shop row unverified. Retrying next cycle.")
    else:
        _log(f"[FREEBIES] Banked: {row[2]}. No verified claim available. Retrying next cycle.")
    return collected


def _record_claim(verified=False):
    amount = int(getattr(s, "FREEBIES_DIAMONDS_PER_CLAIM", 0))
    state.freebies_claimed_count = getattr(state, "freebies_claimed_count", 0) + 1
    state.freebies_diamonds_total = getattr(state, "freebies_diamonds_total", 0) + amount
    state.freebies_last_claim_ts = time.time()
    claimed_level = getattr(s, "FREEBIES_LOG_LEVEL_CLAIMED", getattr(s, "FREEBIES_LOG_LEVEL", "FULL"))
    result = "Counter changed" if verified else "Claim tap sent"
    bot_log(f"[FREEBIES] {result}; estimated +{amount} Diamonds (totals: {state.freebies_diamonds_total} estimated gems / {state.freebies_claimed_count}x; reward unverified)", claimed_level)

    # Record into Freebie-Gems statistics (survives restarts, tracked per hourly bucket)
    try:
        from features.gem_statistics import get_gem_statistics
        recorded = (get_gem_statistics().record_claim("gem", amount=amount, in_flight=True)
                    if getattr(state, "gem_statistics_enabled", True) else None)
        if recorded is not None:
            _log(f"[FREEBIES] Freebie-Gems stats updated (+{recorded})")
    except Exception as e:
        _log(f"[FREEBIES] stats update failed: {type(e).__name__}: {e}")

def _try_find_claim() -> dict:
    img = _fresh_screen()
    if img is None:
        return {"found": False, "score": 0.0}
    roi = tuple(getattr(s, "FREEBIES_CLAIM_ROI", (645, 107, 835, 1472)))
    thr = float(getattr(s, "FREEBIES_MATCH_THRESHOLD", 0.8))
    tpl = getattr(s, "FREEBIES_CLAIM_TEMPLATE", "freebie/freebie_claim.png")
    m = find_template(img, tpl, roi=roi, threshold=thr)
    return m


def _run_claim_cycle() -> bool:
    """Full flow: detect button on base screen, open menu, find+tap claim.
    Returns True on full success.
    """
    global _detected_generation
    generation = _activation_generation
    if not _cycle_active(generation):
        return False
    # Step 1: Detect base button
    base_img = _fresh_screen()
    if base_img is None:
        _log("[FREEBIES] no screenshot -> skipping cycle")
        return False

    detect_roi = tuple(getattr(s, "FREEBIES_DETECT_ROI", (713, 1470, 820, 1550)))
    thr = float(getattr(s, "FREEBIES_MATCH_THRESHOLD", 0.8))
    tpl_full = getattr(s, "FREEBIES_FULL_TEMPLATE", "freebie/freebie_full.png")
    tpl_full2 = getattr(s, "FREEBIES_FULL2_TEMPLATE", "freebie/freebie_full2.png")

    phone = getattr(s, "PHONE_FRAME", None)
    if phone:
        if base_img[1746:1818,395:468].mean() < 55:
            return False
        if find_template(base_img, "freebie/phone_close.png", (455,1728,630,1832), .90)["found"]:
            return False
        if not find_template(base_img, "freebie/phone_menu.png", (378, 1728, 490, 1832), .94)["found"]:
            return False
        tpl_full = "freebie/phone_store.png"
        tpl_full2 = "freebie/phone_full.png"
        thr = .92
    m = find_template(base_img, tpl_full, roi=detect_roi, threshold=thr)
    which = "full"
    if not m["found"]:
        m2 = find_template(base_img, tpl_full2, roi=detect_roi, threshold=thr)
        if phone and not m2["found"]:
            # The full chest pulses. Check another frame before declaring a miss.
            if not _cycle_wait(.5, generation):
                return False
            retry = _fresh_screen()
            if retry is not None and retry[1746:1818,395:468].mean() > 55:
                m2 = find_template(retry, tpl_full2, roi=detect_roi, threshold=thr)
        if m2["found"]:
            m = m2
            which = "full2"
        else:
            _log(f"[FREEBIES] nothing to claim (full={m['score']:.3f} full2={m2['score']:.3f} thr={thr})")
            if _cycle_active(generation) and _detected_generation == generation:
                _detected_generation = None
                _log(f"[FREEBIES] no freebie detected -> mode=FIRST "
                     f"(fast checks, interval={_check_interval():g}s)")
            return False

    if not _cycle_active(generation):
        return False
    # A detection from before reactivation must not switch the new session.
    first_detection = _detected_generation != generation
    _detected_generation = generation
    if first_detection and generation == _activation_generation:
        _log(f"[FREEBIES] first freebie detected -> mode=SLOW "
             f"(interval={_check_interval():g}s)")
    _log(f"[FREEBIES] freebie available ({which} score={m['score']:.3f}) -> opening menu")
    if not _click_with_log(m["cx"], m["cy"], "freebie-icon"):
        return False

    # Give the menu a moment to open
    if not _cycle_wait(getattr(s, "FREEBIES_POST_OPEN_DELAY_S", 1.0), generation):
        return False

    # Step 2: Search claim button, scrolling if necessary
    max_scroll_attempts = int(getattr(s, "FREEBIES_SCROLL_ATTEMPTS", 4))
    claim_area = tuple(getattr(s, "FREEBIES_CLAIM_ROI", (645, 107, 835, 1472)))

    m = _phone_claim(generation) if phone else _try_find_claim()
    if m is None:
        return False
    if m["found"]:
        _log(f"[FREEBIES] claim button visible immediately (score={m['score']:.3f})")
    else:
        _log(f"[FREEBIES] claim button not visible (score={m['score']:.3f}) -> scrolling")
        if not _scroll_to_top(generation):
            return False
        if not _cycle_wait(0.4, generation):
            return False
        m = _try_find_claim()
        attempts = 0
        while (not m["found"]) and attempts < max_scroll_attempts:
            if not _cycle_active(generation):
                return False
            attempts += 1
            _log(f"[FREEBIES] slow-scroll searching attempt {attempts}/{max_scroll_attempts}")
            if not scroll_up(area=claim_area, speed="slow"):
                _log("[FREEBIES] search scroll failed -> abort cycle")
                return False
            if not _cycle_wait(0.4, generation):
                return False
            m = _try_find_claim()

    if not m["found"]:
        _log(f"[FREEBIES] claim button NOT found after {max_scroll_attempts} scrolls -> abort cycle")
        return False

    if not _cycle_active(generation):
        return False
    if phone:
        confirmed = _phone_collect_all(generation)
    else:
        if not _click_with_log(m["cx"], m["cy"], "claim-button"):
            return False
        _record_claim()

    # Step 3: close the menu
    if not _cycle_wait(getattr(s, "FREEBIES_POST_CLAIM_DELAY_S", 1.0), generation):
        return False
    close_img = _fresh_screen()
    if close_img is not None:
        close_roi = tuple(getattr(s, "FREEBIES_CLOSE_ROI", (3, 1472, 898, 1547)))
        close_tpl = getattr(s, "FREEBIES_CLOSE_TEMPLATE", "close_menu.png")
        if phone:
            if not _phone_shop(close_img):
                return False
            close_tpl = "freebie/phone_close.png"
        cm = find_template(close_img, close_tpl, roi=close_roi, threshold=thr)
        if cm["found"]:
            if not _cycle_active(generation):
                return False
            if not _click_with_log(cm["cx"], cm["cy"], "close-menu"):
                return False  # claim was sent, but the complete cycle failed
        else:
            _log(f"[FREEBIES] close button NOT found (score={cm['score']:.3f}) -> menu stays open")
    return not phone or confirmed > 0


def _worker():
    _log(f"[FREEBIES] worker thread started (enabled={state.freebies_enabled}, "
         f"mode=FIRST, FIRST={s.FREEBIES_CHECK_INTERVAL_S_FIRST:g}s, "
         f"SLOW={s.FREEBIES_CHECK_INTERVAL_S_SLOW:g}s)")
    # Small initial delay so ADB + game_state get a head start (wake-able)
    _sleep_interruptible(3.0)
    while not _stop_evt.is_set():
        if not bot_pause.begin_cycle():
            continue
        try:
            interval = _check_interval()
            if not getattr(state, "freebies_enabled", True):
                state.freebies_next_check_ts = 0.0  # disabled -> no cooldown shown
                # Use interruptible sleep so a toggle-ON wake doesn't get
                # buffered and trigger an extra cycle after the first run.
                _sleep_interruptible(min(5.0, interval))
                continue

            lock = getattr(state, "ingame_action_lock", None)
            generation = _activation_generation
            if lock is not None and not actions.acquire(lock, "freebies", lambda: _cycle_active(generation)):
                if _cycle_active(generation):
                    _wait_for_next_check(min(5, interval), "busy")
                continue
            try:
                running = is_game_running()
                if running and _cycle_active(generation):
                    _run_claim_cycle()
            finally:
                if lock is not None:
                    actions.release(lock)
            if not running:
                _log("[FREEBIES] game not running -> skipping tick")
                wait = min(30.0, interval)
                _wait_for_next_check(wait, "no_game")
                continue

            delay = _check_interval()
            if getattr(s, "PHONE_FRAME", None):
                due = getattr(state, "freebie_ready_ts", 0)
                bank = getattr(state, "freebie_banked", None)
                if bank == 0 and due > time.time():
                    delay = due - time.time() + 2
                else:
                    delay = min(delay, 12)
            _wait_for_next_check(delay, "ok")
        except Exception as e:
            _log(f"[FREEBIES] worker error: {type(e).__name__}: {e}")
            time.sleep(5.0)


def _wait_for_next_check(wait: float, reason: str):
    state.freebies_next_check_ts = time.time() + wait if state.freebies_enabled else 0.0
    if state.freebies_enabled:
        mode = "SLOW" if _detected_generation == _activation_generation else "FIRST"
        _log(f"[FREEBIES] next check in {wait:g}s (mode={mode}, reason={reason})")
    _sleep_interruptible(wait)


def _sleep_interruptible(seconds: float):
    """Sleep until `seconds` elapse, or until stop/wake is signalled.
    Wake clears itself, so a toggle()-induced wake triggers exactly one cycle."""
    if _wake_evt.wait(timeout=seconds):
        _wake_evt.clear()


def _sync_statistics(active):
    """Keep statistics failures from stopping game automation or its switch."""
    try:
        from features.gem_statistics import get_gem_statistics
        get_gem_statistics().set_active(active and not bot_pause.paused() and getattr(state, "gem_statistics_enabled", True))
    except Exception as exc:
        _log(f"[FREEBIES] statistics state update failed: {type(exc).__name__}: {exc}")


def start():
    """Start the background worker (idempotent)."""
    global _thread, _thread_started, _detected_generation
    if _thread_started:
        return
    _sync_statistics(bool(getattr(state, "freebies_enabled", True)))
    _thread_started = True
    _detected_generation = None
    _stop_evt.clear()
    _thread = threading.Thread(target=_worker, daemon=True, name="freebies-worker")
    _thread.start()


def toggle() -> bool:
    """Flip state.freebies_enabled. Returns the new value.
    On ON-transition the worker wakes immediately and runs a cycle — no
    waiting for the configured interval first."""
    global _activation_generation
    new = not bool(getattr(state, "freebies_enabled", True))
    _sync_statistics(new)
    state.freebies_enabled = new
    state.freebies_next_check_ts = 0.0
    if new:
        _activation_generation += 1
    _wake_evt.set()
    if new:
        _log(f"[FREEBIES] toggled -> ON (mode=FIRST, "
             f"interval={s.FREEBIES_CHECK_INTERVAL_S_FIRST:g}s; checking now)")
    else:
        _log("[FREEBIES] toggled -> OFF")
    return new
