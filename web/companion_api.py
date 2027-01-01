"""Local-only pairing. No reusable credentials in configuration or responses."""
import base64
import re
import secrets
import threading
import time

from flask import Blueprint, jsonify, request
from config import settings
from core import bot_pause, companion

wifi = Blueprint("companion", __name__)
_lock = threading.Lock()
_ticket = None


@wifi.before_request
def local_only():
    if not settings.COMPANION_WIFI:
        return jsonify(error="Wi-Fi mode is off"), 404
    if (request.remote_addr not in ("127.0.0.1", "::1") or
            request.host.split(":")[0].lower() not in ("localhost", "127.0.0.1")):
        return jsonify(error="Pair on localhost"), 403
    if request.method in ("POST", "DELETE") and not request.is_json:
        return jsonify(error="Expected JSON"), 400


@wifi.after_request
def no_cache(response):
    response.headers["Cache-Control"] = "no-store"
    return response


def _disconnect():
    global _ticket
    _ticket = None
    bot_pause.set_paused(True)
    settings.COMPANION_PAIRING = ""
    companion.close()


def resume_error():
    """Check readiness without letting an old response override a pause or re-pair."""
    epoch = bot_pause.pause_generation()
    try:
        status = companion.status()
    except Exception:
        return "Connect Companion using Scan dashboard QR."
    if not status.get("inputEnabled"):
        return "Enable Companion game controls in Android Accessibility."
    if not status.get("gameVisible"):
        return "Bring Idle Obelisk Miner to the foreground."
    if not status.get("active") or not 0 <= status.get("ageMs", -1) <= 1500:
        return "Share the game window in Companion and wait for a fresh frame."
    if not bot_pause.resume_if_unchanged(epoch):
        return "Resume cancelled by a newer pause or pairing request."
    return None


@wifi.post("/api/companion/qr")
def qr():
    import cv2
    global _ticket
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not companion.valid_host(data.get("host")):
        return jsonify(error="Enter the private Wi-Fi address shown on your phone"), 400
    with _lock:
        if not bot_pause.paused():
            return jsonify(error="Pause before pairing"), 409
        _disconnect()
        secret = "IOM1:" + secrets.token_hex(20).upper()
        pixels = cv2.QRCodeEncoder_create().encode(secret)
        pixels = cv2.copyMakeBorder(pixels, 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=255)
        image = cv2.resize(pixels, None, fx=7, fy=7, interpolation=cv2.INTER_NEAREST)
        png = cv2.imencode(".png", image)[1]
        identifier = secrets.token_hex(12)
        _ticket = (identifier, data["host"], secret, time.monotonic() + 120)
        return jsonify(id=identifier, image=base64.b64encode(png).decode("ascii"))


@wifi.delete("/api/companion/qr")
def cancel_qr():
    global _ticket
    data = request.get_json(silent=True)
    with _lock:
        # A stale tab must never disconnect a newer, already paired session.
        if _ticket and isinstance(data, dict) and _ticket[0] == data.get("id"):
            _ticket = None
    return jsonify(ok=True)


@wifi.post("/api/companion/qr/check")
def check_qr():
    global _ticket
    data = request.get_json(silent=True)
    with _lock:
        if not _ticket or not isinstance(data, dict) or _ticket[0] != data.get("id"):
            return jsonify(error="Code replaced. Request a new code."), 409
        _, host, secret, expiry = _ticket
        if time.monotonic() >= expiry or not bot_pause.paused():
            _ticket = None
            return jsonify(error="Code expired. Request a new code."), 410
        try:
            pairing = companion.pair_qr(host, secret)
        except (OSError, RuntimeError) as exc:
            return jsonify(paired=False, reachable=not isinstance(exc, OSError))
        _ticket = None
        if time.monotonic() >= expiry or not bot_pause.paused():
            return jsonify(error="Code expired. Request a new code."), 410
        settings.COMPANION_HOST = host
        settings.COMPANION_PAIRING = pairing
        return jsonify(paired=True)


@wifi.route("/api/companion", methods=["GET", "POST", "DELETE"])
def connection():
    with _lock:
        if request.method in ("POST", "DELETE"):
            data = request.get_json(silent=True)
            if request.method == "POST" and (not isinstance(data, dict)
                    or not companion.valid_host(data.get("host"))
                    or not isinstance(data.get("code"), str)
                    or not re.fullmatch(r"[a-fA-F0-9]{16}-[0-9]{8}", data["code"].strip())):
                return jsonify(error="Check phone IP and code"), 400
            _disconnect()
            if request.method == "POST":
                settings.COMPANION_HOST = data["host"]
                settings.COMPANION_PAIRING = data["code"].strip()
        info = {}
        if settings.COMPANION_PAIRING:
            try:
                # FRAME metadata omits some status fields. Poll the phone for a
                # current foreground check even when the action queue is idle.
                info = companion.status()
            except Exception:
                if request.method == "POST":
                    settings.COMPANION_PAIRING = ""
                    companion.close()
                return jsonify(error="Phone unavailable. Check Wi-Fi or disconnect to pair again.",
                               paired=bool(settings.COMPANION_PAIRING),
                               host=settings.COMPANION_HOST, paused=bot_pause.paused()), 503
        return jsonify(host=settings.COMPANION_HOST, paired=bool(settings.COMPANION_PAIRING),
                       paused=bot_pause.paused(), signals=info)
