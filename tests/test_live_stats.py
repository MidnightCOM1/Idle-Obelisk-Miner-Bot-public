import json
import unittest
import numpy as np
from unittest.mock import patch
from features import live_stats as live


def parcel(obj, codec):
    raw = json.dumps(obj).encode(codec)
    raw += bytes(-len(raw) % 16)
    return "\n".join(f"  0x{i:08x}: " + "".join(
        f"{int.from_bytes(raw[j:j+4], 'little'):08x} " for j in range(i,i+16,4))
        for i in range(0,len(raw),16))


class StatsTests(unittest.TestCase):
    def setUp(self):
        wifi = patch.object(live.settings, "COMPANION_WIFI", False)
        wifi.start()
        self.addCleanup(wifi.stop)

    def test_valid_and_expired(self):
        obj = dict(version="v2.2.66", time=25570, stats=dict(
            freebie_bank_cap=35, game_speed_multi=2, stickers_array=[2], obelisk_level=40))
        for codec in ("utf-8", "utf-16le"):
            dump = parcel(obj, codec)
            self.assertEqual(live.unpack(dump, 86401)["stats"], obj["stats"])
            with self.assertRaises(ValueError):
                live.unpack(dump, 86600)
        with self.assertRaises(ValueError):
            live.unpack(parcel(dict(version="v2.2.66", stats={}), "utf-8"), 86400)

    def test_scroll_and_confirm(self):
        point = (95, 1180)
        with patch.object(live, "_frame", return_value=np.full((1872,864), 90, np.uint8)), patch.object(live, "_hit", return_value=(1,2)), \
             patch.object(live, "_exit", side_effect=[None, (3,4), None]), \
             patch.object(live, "_button", side_effect=[None]*5+[point, point]), \
             patch.object(live, "_click") as click, patch.object(live, "_read", return_value=42), \
             patch.object(live, "scroll_up", return_value=True) as scroll, \
             patch.object(live, "bot_log"), patch.object(live.time, "sleep"):
            self.assertEqual(live.collect(), 42)
            self.assertEqual(scroll.call_count, 5)
            self.assertEqual([x.args[0] for x in click.call_args_list[-2:]], [point,point])
