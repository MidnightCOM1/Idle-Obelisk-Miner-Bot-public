"""Game-only wireless transport. No ADB fallback, shell commands or gesture replay."""
import hashlib
import hmac
import json
import re
import socket
import secrets
import ssl
import threading
import time

from config import settings
from config.validation import valid_host
from core import bot_pause

_PORT = 49871
_LOCK = threading.Lock()
_socket = _reader = _identity = _last = None
_last_use = 0.0
_sequence = None
_generation = 0
_FLAGS = ("active", "inputEnabled", "gameVisible", "statsReady", "hud", "shop",
          "freebie", "claim", "lootbug")
_COUNTS = ("sequence", "ageMs", "analysisMs", "banked", "capacity", "nextSeconds")


def _config():
    host = getattr(settings, "COMPANION_HOST", "")
    pairing = getattr(settings, "COMPANION_PAIRING", "")
    if not getattr(settings, "COMPANION_WIFI", False) or not valid_host(host):
        raise RuntimeError("Companion Wi-Fi needs a private IPv4 address")
    if not isinstance(pairing, str) or not re.fullmatch(r"[a-fA-F0-9]{16}-[0-9]{8}", pairing):
        raise RuntimeError("Pair the Companion in the local dashboard")
    return host, pairing


def _disconnect():
    global _reader, _socket, _identity, _sequence
    try:
        if _reader is not None:
            _reader.close()
    finally:
        if _socket is not None:
            _socket.close()
        _reader = _socket = _identity = _sequence = None


def close():
    """Discard both the connection and any signals from the previous pairing."""
    global _last, _generation
    with _LOCK:
        _disconnect()
        _last = None
        _generation += 1


def generation():
    return _generation


def snapshot():
    latest = _last
    if latest is None:
        return {}
    stamp, data = latest
    current = data.copy()
    age = time.monotonic() - stamp
    if "ageMs" in current:
        current["ageMs"] += int(age * 1000)
        if current["ageMs"] > 1500:
            current["active"] = False
            for key in ("hud", "shop", "freebie", "claim", "lootbug", "banked", "capacity", "nextSeconds"):
                current.pop(key, None)
    if age > 30:
        return {}
    return current


def connected():
    return bool(snapshot())


def _tls(host, timeout):
    if not valid_host(host):
        raise ValueError("Expected a private Wi-Fi address")
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    # The local Android certificate is self-signed. Authenticate its displayed
    # fingerprint before sending even the PIN, without any CA or DNS lookup.
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    raw = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    raw.settimeout(timeout)
    try:
        raw.connect((host, _PORT))
        if not valid_host(raw.getsockname()[0]):
            raise RuntimeError("Companion requires a local network")
        raw.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        return ctx.wrap_socket(raw)
    finally:
        raw.close()


def pair_qr(host, ticket):
    """Authenticate this phone certificate and get the PIN inside that TLS session."""
    key = ticket.encode("ascii")
    nonce = secrets.token_hex(16)
    with _tls(host, 1.5) as peer, peer.makefile("rb") as stream:
        cert = hashlib.sha256(peer.getpeercert(binary_form=True)).hexdigest()

        def proof(role):
            return hmac.new(key, f"{role}:{cert}:{nonce}".encode(), "sha256").hexdigest().encode()

        peer.sendall(f"PAIR {nonce}\n".encode())
        if not hmac.compare_digest(stream.readline(66), proof("phone") + b"\n"):
            raise RuntimeError("Waiting for QR scan")
        peer.sendall(proof("desktop") + b"\n")
        pin = stream.readline(10)
        if not re.fullmatch(rb"[0-9]{8}\n", pin):
            raise RuntimeError("Incomplete pairing")
        return cert[:16] + "-" + pin[:8].decode("ascii")


def _connect(host, pairing):
    global _socket, _reader, _identity
    _socket = _tls(host, 4)
    try:
        actual = hashlib.sha256(_socket.getpeercert(binary_form=True)).hexdigest()[:16]
        if not hmac.compare_digest(actual, pairing[:16].lower()):
            raise RuntimeError("Companion identity mismatch. Check pairing on the phone")
        _reader = _socket.makefile("rb")
        _identity = host, pairing
    except Exception:
        _disconnect()
        raise


def _receive_frame(data, started):
    global _sequence
    size, age, sequence = (data.get(key) for key in ("length", "ageMs", "sequence"))
    if type(size) is not int or not 45 <= size <= 8_000_000:
        raise RuntimeError("Invalid Companion frame size")
    if (type(age) is not int or not 0 <= age < 1500 or type(sequence) is not int
            or sequence < 0 or (_sequence is not None and sequence <= _sequence)
            or data.get("active") is False or data.get("gameVisible") is False):
        raise RuntimeError("Companion game frame unavailable or stale")
    payload = _reader.read(size)
    if len(payload) != size or time.monotonic() - started > 3:
        raise RuntimeError("Incomplete or delayed Companion frame")
    _sequence = sequence
    return payload


def _request(command, *, gesture=False):
    global _last, _last_use, _sequence
    generation_at_start = generation()
    with _LOCK:
        try:
            host, pairing = _config()
            if _identity != (host, pairing) or time.monotonic() - _last_use >= 60:
                _disconnect()
                _connect(host, pairing)
            if generation() != generation_at_start or _identity != _config():
                raise RuntimeError("Companion pairing changed")
            if gesture and (bot_pause.interrupted() or _sequence is None):
                raise RuntimeError("Input stopped. Wait for a fresh game frame")
            _socket.settimeout(8 if gesture else 4)
            started = time.monotonic()
            _socket.sendall(f"{pairing[17:]} {command}\n".encode("ascii"))
            limit = 1024 * 1024 if command == "STATS" else 16384
            line = _reader.readline(limit + 1)
            if len(line) > limit or not line.endswith(b"\n"):
                raise RuntimeError("Incomplete Companion response")
            data = json.loads(line)
            if not isinstance(data, dict) or data.get("ok") is not True:
                raise RuntimeError("Companion refused request. Check pairing, sharing and permissions")
            payload = _receive_frame(data, started) if command == "FRAME" else None
            if _identity != _config():
                raise RuntimeError("Companion pairing changed")
            _last_use = time.monotonic()
            if command in ("STATUS", "FRAME"):
                observed = {k: data[k] for k in _FLAGS if type(data.get(k)) is bool}
                observed.update({k: data[k] for k in _COUNTS if type(data.get(k)) is int})
                observed.setdefault("active", command == "FRAME")
                if command == "STATUS" and (not observed.get("active") or
                        not observed.get("gameVisible") or not observed.get("inputEnabled") or
                        not 0 <= observed.get("ageMs", -1) <= 1500):
                    _sequence = None
                _last = (_last_use, observed)
                return observed.copy(), payload
            return data, payload
        except Exception:
            _last = None
            _disconnect()
            raise


def status():
    return _request("STATUS")[0]


def capture():
    return _request("FRAME")[1]


def read_stats():
    return _request("STATS")[0].get("stats")


def send_input(args):
    """Only allow the phone profile's game coordinates and gestures."""
    if not getattr(settings, "PHONE_FRAME", None) or args[:2] != ("shell", "input"):
        raise ValueError("Unsupported Companion command")
    if args[2:3] == ("tap",) and len(args) == 5:
        x, y = map(int, args[3:])
        x2, y2, duration = x, y, 0
    elif args[2:3] == ("swipe",) and len(args) == 8:
        x, y, x2, y2, duration = map(int, args[3:])
    else:
        raise ValueError("Unsupported Companion gesture")
    if not (0 <= x < 864 and 0 <= y < 1872 and 0 <= x2 < 864 and 0 <= y2 < 1872
            and 0 <= duration <= 5000):
        raise ValueError("Invalid Companion gesture")
    command = (f"TAP {x} {y} {duration}" if (x, y) == (x2, y2)
               else f"SWIPE {x} {y} {x2} {y2} {duration}")
    _request(command, gesture=True)
    return ""
