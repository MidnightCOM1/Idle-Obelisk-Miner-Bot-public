import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from features import reward_history as history


class HistoryTests(unittest.TestCase):
    def test_rollover_preserves_last_observation_until_reset(self):
        with TemporaryDirectory() as tmp, patch.object(history, "FILE", Path(tmp) / "history.json"):
            history.record(packs=4)
            history.record(looted=8, rows={"ore": 3})
            data = history.snapshot()
            self.assertEqual((data["packs"], data["looted"], data["windows"]), (4, 8, 1))
            history.atomic_write_json(history.FILE, dict(data, day="2000-01-01"))
            today = history.snapshot()
            self.assertEqual(today["packs"] + today["looted"] + today["windows"], 0)
            self.assertEqual(today["rows"], {"ore": 3})
            history.reset()
            self.assertNotIn("rows", history.snapshot())
