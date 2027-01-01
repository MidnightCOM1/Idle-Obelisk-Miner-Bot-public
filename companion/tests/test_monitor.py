"""Loopback protocol checks. No device, game or real ADB process required."""

from contextlib import redirect_stderr, redirect_stdout
import io
import json
from pathlib import Path
import socket
import sys
import threading
import unittest
from unittest.mock import call, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pc"))
import monitor


SAMPLE = dict(ok=True, active=True, ageMs=14, sequence=5, analysisMs=43,
              hud=True, freebie=False, claim=False, lootbug=True)


class MonitorTests(unittest.TestCase):
    def exchange(self, reply):
        received = []
        with socket.socket() as server:
            server.settimeout(3)
            server.bind(("127.0.0.1", 0))
            server.listen()
            port = server.getsockname()[1]

            def respond():
                peer, _ = server.accept()
                with peer, peer.makefile("rb") as stream:
                    received.append(stream.readline(64))
                    peer.sendall(reply)

            thread = threading.Thread(target=respond)
            thread.start()
            try:
                return monitor.read_status(port, "001234")
            finally:
                thread.join(4)
                self.assertEqual(received, [b"STATUS 001234\n"])

    def test_reads_status_and_rejects_bad_code_before_network(self):
        data = self.exchange(json.dumps(SAMPLE).encode() + b"\n")
        self.assertEqual(data, SAMPLE)
        self.assertIn("lootbug=yes", monitor.describe(data))
        with self.assertRaises(ValueError):
            monitor.read_status(0, "12345\n")

    def test_visible_timer_and_bank(self):
        message = monitor.describe(dict(SAMPLE, shop=True, banked=0, capacity=35, nextSeconds=62))
        self.assertIn("packs=0/35", message)
        self.assertIn("next=1:02", message)
        self.assertNotIn("packs=", monitor.describe(SAMPLE))

    def test_inactive_or_stale_never_displays_detections(self):
        data = self.exchange(b'{"ok":true,"active":false}\n')
        self.assertIn("inactive", monitor.describe(data))
        for age in (-1, 2000):
            self.assertNotIn("lootbug", monitor.describe(dict(SAMPLE, ageMs=age)))

    def test_missing_truncated_and_invalid_responses(self):
        for reply in (b"", b"{}\n", b'{"ok":false,"error":"denied"}\n',
                      json.dumps(SAMPLE).encode(), b"x" * (monitor.MAX_LINE + 1),
                      json.dumps(dict(SAMPLE, claim="false")).encode() + b"\n"):
            with self.subTest(reply=reply[:20]), self.assertRaises((RuntimeError, ValueError)):
                self.exchange(reply)

    @patch.object(monitor, "_forward")
    def test_failure_removes_only_the_assigned_mapping(self, forward):
        forward.side_effect = ["1234", f"device tcp:1234 {monitor.ENDPOINT}", ""]
        with self.assertRaises(KeyboardInterrupt):
            with monitor.bridge("adb", "device") as port:
                self.assertEqual(port, 1234)
                raise KeyboardInterrupt
        self.assertEqual(forward.call_args_list, [
            call("adb", "device", "tcp:0", monitor.ENDPOINT),
            call("adb", "device", "--list"),
            call("adb", "device", "--remove", "tcp:1234"),
        ])

    @patch.object(monitor, "_forward")
    def test_reassigned_port_is_preserved(self, forward):
        forward.side_effect = ["1234", f"other tcp:1234 {monitor.ENDPOINT}"]
        with monitor.bridge("adb", "device"):
            pass
        self.assertEqual(forward.call_count, 2)

    @patch.object(monitor, "_forward", side_effect=["1234", ""])
    @patch.object(monitor, "read_status", return_value=SAMPLE)
    def test_json_once_outputs_only_telemetry(self, read, forward):
        stdout, stderr = io.StringIO(), io.StringIO()
        with redirect_stdout(stdout), redirect_stderr(stderr):
            self.assertEqual(monitor.main(["--serial", "demo", "--once", "--json",
                                           "--code", "012345"]), 0)
        read.assert_called_once_with(1234, "012345")
        self.assertEqual(json.loads(stdout.getvalue()), SAMPLE)
        self.assertEqual(stderr.getvalue(), "")


if __name__ == "__main__":
    unittest.main()
