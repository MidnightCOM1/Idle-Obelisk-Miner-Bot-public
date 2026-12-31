"""Local-only pairing. No reusable credentials in configuration or responses."""
import threading

from flask import Blueprint, jsonify, request
from config import settings
from core import bot_pause, companion

wifi = Blueprint("companion", __name__)
_lock = threading.Lock()


@wifi.route("/api/companion", methods=["GET", "POST", "DELETE"])
def connection():
    if not settings.COMPANION_WIFI:
        return jsonify(error="Wi-Fi mode is off"), 404
    if (request.remote_addr not in ("127.0.0.1", "::1") or
            request.host.split(":")[0].lower() not in ("localhost", "127.0.0.1")):
        return jsonify(error="Pair on localhost"), 403
    with _lock:
        if request.method in ("POST", "DELETE"):
            if not request.is_json:
                return jsonify(error="Expected JSON"), 400
            data = request.get_json(silent=True)
            if request.method == "POST" and (not isinstance(data, dict)
                    or not companion.valid_host(data.get("host"))
                    or not isinstance(data.get("code"), str)):
                return jsonify(error="Check phone IP and code"), 400
            bot_pause.set_paused(True)
            settings.COMPANION_PAIRING = ""
            companion.close()
            if request.method == "POST":
                settings.COMPANION_HOST = data["host"]
                settings.COMPANION_PAIRING = data["code"].strip()
        info = {}
        if settings.COMPANION_PAIRING:
            try:
                info = companion.status() if bot_pause.paused() else companion.snapshot()
            except Exception:
                if request.method == "POST":
                    settings.COMPANION_PAIRING = ""
                    companion.close()
                return jsonify(error="Check phone Wi-Fi, IP and session code"), 503
        return jsonify(host=settings.COMPANION_HOST, paired=bool(settings.COMPANION_PAIRING),
                       paused=bot_pause.paused(), signals=info)
