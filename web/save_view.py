"""Read-only local viewer for the GameMaker save map."""
import base64
import json
import re
import zlib
import os
import time
import uuid
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from flask import Blueprint, request, jsonify, render_template, abort

viewer = Blueprint("save_view", __name__)
BACKUPS = Path(__file__).resolve().parents[1] / "save"
BACKUP_NAME = re.compile(r"save_\d{8}_\d{6}_[a-f0-9]{8}\.dat")
PHONE = Path(r"Z:\data\user\0\com.checkbox.minershminer\files\save.dat")
LIMIT = 8 * 1024 * 1024
HEADER = bytes.fromhex("930100000100000001000000040000007361766501000000")
PRIVATE = {"networking", "rng_buffers", "gift_codes"}


def decode_block(value):
    # GameMaker exports may substitute dots for trailing Base64 padding.
    clean = value.rstrip(".")
    return base64.b64decode(clean + "=" * (len(value)-len(clean)), validate=True)


def event_rows(value, prefix="", depth=0):
    if depth > 12:
        raise ValueError("Invalid event structure")
    if isinstance(value, dict):
        for key, child in value.items():
            if re.fullmatch(r"[a-zA-Z0-9_ -]{1,80}", key):
                yield from event_rows(child, f"{prefix}.{key}" if prefix else key, depth+1)
    elif isinstance(value, list):
        for i, child in enumerate(value):
            yield from event_rows(child, f"{prefix}[{i}]", depth+1)
    elif isinstance(value, bool):
        yield ["event_new.data", prefix, str(int(value))]
    elif isinstance(value, Decimal) and value.is_finite() and abs(value.adjusted()) < 128:
        number = format(value, "f")
        yield ["event_new.data", prefix, number.rstrip("0").rstrip(".") if "." in number else number]


def read_activity(value):
    if not value.startswith("z2~"):
        raise ValueError("Unsupported log format")
    stream = zlib.decompressobj()
    raw = stream.decompress(decode_block(value[3:]), 2*1024*1024)
    if not stream.eof:
        raise ValueError("Incomplete or oversized log")
    events = []
    for row in raw.decode("utf-8").split("~"):
        parts = row.split("|", 4)
        if len(parts) != 5 or not re.fullmatch(r"\d{10}", parts[0]):
            continue
        msg = parts[-1]
        if "Claimed Freebie Pack" in msg:
            label = "Freebie claimed"
        elif "Founder Jackpot" in msg:
            label = "Founder jackpot"
        elif "Lootbug loot" in msg:
            label = "Lootbug reward purchased"
        else:
            continue
        events.append([int(parts[0]), label])
    return events[-12:][::-1]


def parse_save(raw):
    if len(raw) > LIMIT:
        raise ValueError("File exceeds 8 MiB.")
    try:
        data = bytes.fromhex(raw.decode("ascii"))
        if not data.startswith(HEADER) or len(data) < 28:
            raise ValueError
        size = int.from_bytes(data[24:28], "little")
        if size != len(data) - 28:
            raise ValueError
        lines = data[28:].decode("utf-8").splitlines()
    except ValueError:
        raise ValueError("Expected a complete Idle Obelisk Miner save.dat.") from None
    section = None
    sections = {}
    blocks = []
    rows = []
    activity = []
    warnings = []
    buffers = 0
    count = 0
    for line in lines:
        if not line.strip():
            continue
        if line.startswith("[") and line.endswith("]"):
            section = line[1:-1]
            sections.setdefault(section, 0)
            continue
        if not section or "=" not in line:
            raise ValueError("Malformed save entry.")
        key, val = line.split("=", 1)
        count += 1
        sections[section] += 1
        if (section, key) in {("event_new", "data"), ("single_vars", "player_log")}:
            try:
                payload = val[1:-1]
                if key == "data":
                    obj = json.loads(decode_block(payload),
                                     parse_float=Decimal, parse_int=Decimal)
                    rows.extend(list(event_rows(obj)))
                else:
                    activity = read_activity(payload)
            except (ValueError, RecursionError, zlib.error):
                warnings.append(f"Could not decode {section}.{key}")
            continue
        if section == "rng_buffers":
            buffers += 1
            try:
                blocks.append([key, len(decode_block(val[1:-1]))])
            except ValueError:
                blocks.append([key, None])
        if section.lower() in PRIVATE or re.search(
                r"account|token$|guid|player_id|password|cloud|email|device|nickname|minername|secret", key, re.I):
            continue
        if not re.fullmatch(r'"-?[0-9]{1,128}(?:\.[0-9]{1,32})?"', val):
            continue
        number = val[1:-1]
        if "." in number:
            number = number.rstrip("0").rstrip(".")
        rows.append([section, key, number])
    if not rows or "single_vars" not in sections:
        raise ValueError("No compatible game data found.")
    return dict(rows=rows, entries=count, sections=len(sections), activity=activity,
                warnings=warnings, buffers=buffers, blocks=blocks, catalog=sections)


@viewer.before_request
def local_only():
    if request.remote_addr not in ("127.0.0.1", "::1") or request.host.split(":")[0] not in ("localhost", "127.0.0.1"):
        abort(403)


@viewer.after_request
def private(response):
    response.headers["Cache-Control"] = "no-store"
    response.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"
    return response


@viewer.get("/save")
def page():
    return render_template("save.html")


@viewer.route("/api/save", methods=["GET", "POST"])
def snapshot():
    try:
        if request.method == "POST":
            if request.mimetype != "application/octet-stream" or not request.content_length:
                abort(400)
            if request.content_length > LIMIT:
                abort(413)
            raw = request.get_data(cache=False)
        else:
            source = request.args.get("source", "phone")
            if source == "backup":
                name = request.args.get("name", "")
                if not BACKUP_NAME.fullmatch(name):
                    abort(400)
                path = BACKUPS / name
                if path.is_symlink() or not path.is_file():
                    abort(404)
            elif source == "phone":
                path = PHONE
            else:
                abort(400)
            _, result = read_snapshot(path)
            return jsonify(result)
        result = parse_save(raw)
        return jsonify(result)
    except OSError:
        if request.args.get("source", "phone") == "phone":
            return jsonify(error="Phone save unavailable. Check the Z: drive."), 404
        return jsonify(error="Select a local save.dat to begin."), 404
    except ValueError as exc:
        return jsonify(error=str(exc)), 422


def read_snapshot(path):
    for attempt in range(3):
        try:
            before = path.stat()
            with path.open("rb") as stream:
                raw = stream.read(LIMIT + 1)
            after = path.stat()
            if (before.st_mtime_ns != after.st_mtime_ns
                    or before.st_size != after.st_size or len(raw) != after.st_size):
                raise ValueError("The save changed during the read. Try again.")
            result = parse_save(raw)
            result["modified"] = after.st_mtime
            return raw, result
        except (ValueError, OSError):
            if attempt == 2:
                raise
            time.sleep(.15)


@viewer.get("/api/backups")
def backup_list():
    files = [dict(name=p.name, modified=p.stat().st_mtime, size=p.stat().st_size)
             for p in BACKUPS.glob("save_*.dat")
             if BACKUP_NAME.fullmatch(p.name) and not p.is_symlink() and p.is_file()]
    return jsonify(sorted(files, key=lambda x:x["modified"], reverse=True))


@viewer.post("/api/backups")
def backup_phone():
    if request.mimetype != "application/json" or request.headers.get("Origin") != request.host_url.rstrip("/"):
        abort(403)
    try:
        raw, result = read_snapshot(PHONE)
    except (OSError, ValueError):
        return jsonify(error="Could not read a complete save from Z:. No backup created."), 422
    name = datetime.now().strftime("save_%Y%m%d_%H%M%S_") + uuid.uuid4().hex[:8] + ".dat"
    path = BACKUPS / name
    temp = path.with_suffix(".part")
    try:
        BACKUPS.mkdir(parents=True, exist_ok=True)
        with temp.open("xb") as stream:
            stream.write(raw)
            stream.flush()
            os.fsync(stream.fileno())
        if temp.read_bytes() != raw:
            raise OSError("Backup verification failed")
        temp.rename(path)
    except OSError:
        temp.unlink(missing_ok=True)
        return jsonify(error="Cannot write local backup."), 500
    return jsonify(name=name, modified=path.stat().st_mtime, size=len(raw),
                   source_modified=result["modified"]), 201
