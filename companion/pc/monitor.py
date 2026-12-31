"""Read the IOM Companion status over an isolated, temporary ADB forward."""

import argparse
from contextlib import contextmanager
import getpass
import json
import re
import socket
import subprocess
import sys
import time

ENDPOINT = "localabstract:iom_companion_v1"
SIGNALS = ("hud", "freebie", "claim", "lootbug")
MAX_LINE = 16_384


def _forward(adb, serial, *args):
    # This monitor is independent of the bot's active-device and reconnect state.
    result = subprocess.run(
        [adb, "-s", serial, "forward", *args],
        capture_output=True, text=True, timeout=10,
    )
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or "ADB forwarding failed")
    return result.stdout.strip()


@contextmanager
def bridge(adb, serial):
    port = _forward(adb, serial, "tcp:0", ENDPOINT)
    if not port.isdecimal() or not 1 <= int(port) <= 65535:
        raise RuntimeError("ADB did not allocate a port. Check your platform-tools version.")
    try:
        yield int(port)
    finally:
        binding = [serial, f"tcp:{port}", ENDPOINT]
        try:
            entries = _forward(adb, serial, "--list").splitlines()
            if any(line.split() == binding for line in entries):
                _forward(adb, serial, "--remove", binding[1])
        except (OSError, RuntimeError, subprocess.TimeoutExpired) as exc:
            print(f"Could not verify cleanup of {binding[1]} ({exc})", file=sys.stderr)


def read_status(port, code):
    if not re.fullmatch(r"[0-9]{6}", code):
        raise ValueError("Enter the six digits displayed on the phone.")
    with socket.create_connection(("127.0.0.1", port), timeout=2) as sock:
        sock.sendall(f"STATUS {code}\n".encode("ascii"))
        with sock.makefile("rb") as stream:
            line = stream.readline(MAX_LINE + 1)
    if not line:
        raise RuntimeError("No reply. Open IOM Companion on the selected phone.")
    if len(line) > MAX_LINE or not line.endswith(b"\n"):
        raise ValueError("Incomplete or oversized Companion message.")
    try:
        data = json.loads(line.decode("utf-8"))
    except ValueError:
        raise ValueError("Invalid Companion JSON.") from None
    if not isinstance(data, dict) or type(data.get("ok")) is not bool:
        raise ValueError("Missing Companion status.")
    if not data["ok"]:
        raise RuntimeError("Companion rejected the request. Check the pairing code and session.")
    if type(data.get("active")) is not bool:
        raise ValueError("Missing capture state.")
    if data["active"]:
        for key in ("sequence", "ageMs", "analysisMs"):
            if type(data.get(key)) is not int:
                raise ValueError(f"Missing or invalid {key}.")
        for key in SIGNALS:
            if type(data.get(key)) is not bool:
                raise ValueError(f"Missing or invalid {key}.")
    return data


def describe(data):
    if not data["active"]:
        return "Capture inactive. Start sharing the game on the phone."
    age = data["ageMs"]
    if age < 0:
        return "Waiting for the first frame."
    if age > 1500:
        return f"Stale frame ({age} ms old). Waiting for a new frame."
    flags = "  ".join(f"{key}={'yes' if data[key] else '-'}" for key in SIGNALS)
    if data.get("shop"):
        flags += "  shop"
    if all(type(data.get(k)) is int for k in ("banked", "capacity")):
        flags += f"  packs={data['banked']}/{data['capacity']}"
    if type(data.get("nextSeconds")) is int:
        minutes, seconds = divmod(data["nextSeconds"], 60)
        flags += f"  next={minutes}:{seconds:02d}"
    return f"#{data['sequence']}  age {age} ms  analysis {data['analysisMs']} ms  {flags}"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--adb", default="adb", help="Path to adb")
    parser.add_argument("--serial", help="Device serial, required for multiple devices")
    parser.add_argument("--code", help="Six digits (omit to use the private prompt)")
    parser.add_argument("--json", action="store_true", help="Print one JSON response per line")
    parser.add_argument("--once", action="store_true", help="Read one response and exit")
    args = parser.parse_args(argv)
    interactive = sys.stdout.isatty() and not args.json and not args.once
    previous = 0
    try:
        if not args.serial:
            device = subprocess.run([args.adb, "get-serialno"], capture_output=True,
                                    text=True, timeout=10)
            args.serial = device.stdout.strip()
            if device.returncode or not args.serial or args.serial == "unknown":
                raise RuntimeError("Connect one authorized device or specify --serial.")
        code = args.code if args.code is not None else getpass.getpass("Phone pairing code: ")
        with bridge(args.adb, args.serial) as port:
            while True:
                started = time.monotonic()
                status = read_status(port, code)
                if args.json:
                    print(json.dumps(status, allow_nan=False), flush=True)
                elif interactive:
                    line = describe(status)
                    print("\r" + line.ljust(previous), end="", flush=True)
                    previous = len(line)
                else:
                    print(describe(status), flush=True)
                if args.once:
                    return 0
                time.sleep(max(0, 1 / 3 - (time.monotonic() - started)))
    except KeyboardInterrupt:
        return 130
    except (OSError, EOFError, ValueError, RuntimeError, subprocess.TimeoutExpired) as exc:
        print(f"Monitor stopped ({exc})", file=sys.stderr)
        return 1
    finally:
        if interactive:
            print()


if __name__ == "__main__":
    raise SystemExit(main())
