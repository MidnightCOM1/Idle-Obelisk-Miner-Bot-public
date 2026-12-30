"""Loopback-only viewer for validated in-game stats exports."""
from flask import Blueprint, request, jsonify, render_template, abort

viewer = Blueprint("stats_view", __name__)


@viewer.before_request
def local_only():
    if request.remote_addr not in ("127.0.0.1", "::1") or request.host.split(":")[0] not in ("localhost", "127.0.0.1"):
        abort(403)


@viewer.after_request
def private(response):
    response.headers["Cache-Control"] = "no-store"
    response.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"
    return response


@viewer.route("/api/live-stats", methods=["GET", "POST"])
def live_stats_view():
    from features import live_stats
    if request.method == "POST":
        if request.headers.get("X-Stats-Request") != "export":
            abort(403)
        live_stats.request_export()
    return jsonify(live_stats.info())


@viewer.get("/stats")
def page():
    return render_template("stats.html")
