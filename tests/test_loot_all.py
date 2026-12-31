"""Replay normalized phone screens. Never send input to a device."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import cv2
import numpy as np
from flask import Flask
from config import loot_all as rules, settings
from core import loot_all as vision
from features import lootbug as bot
from web.stats_view import viewer


def add(img, key, x, y):
    template = cv2.imread(str(settings.IMG_DIR / "Lootbug" / ("all_"+key+".png")), 0)
    h, w = template.shape
    img[y:y+h, x:x+w] = template


def dialog(qty=1, price=13, total=None):
    from core.freebie_timer import _font

    def digits(value, x):
        for d in str(value):
            img[915:934,x:x+10] = _font()[int(d)] * 255
            x += 15

    img = np.zeros((1872, 864), np.uint8)
    add(img, "looted", 290, 348)
    add(img, "free", 134, 467)
    add(img, "close", 711, 375)
    add(img, "column", 520, 841)
    add(img, "ore_icon", 96, 895)
    add(img, "ore", 230, 894)
    add(img, "total", 653, 841)
    digits(qty, 184 if qty < 10 else 176)
    x = 199 if qty < 10 else 206
    cv2.line(img, (x,921), (x+10,933), 255, 1)
    cv2.line(img, (x,933), (x+10,921), 255, 1)
    for left, value in [(535, price), (674, qty*price if total is None else total)]:
        img[906:944,left:left+86] = 74
        offset = 7*(2-len(str(value)))
        add(img, "gem", left+10+offset, 912)
        digits(value, left+47+offset)
    return img


class LootAllTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        for obj, key, val in [(rules, "FILE", Path(folder.name)/"test.json"),
                              (settings, "PHONE_FRAME", (1440,3120,864,1872)),
                              (bot.state, "lootbug_enabled", True),
                              (bot.state, "lootbug_clicked_count", 0),
                              (bot.state, "lootbug_last_click_ts", 0),
                              (bot.state, "lootbug_alerts", 0)]:
            guard = patch.object(obj, key, val, create=True)
            guard.start()
            self.addCleanup(guard.stop)
        from features import live_stats
        self.export = self.stub(live_stats, "latest", return_value={"stats": {"lootbug_gem_cost_reduction": 2.0}})
        self.tap = self.stub(bot, "tap", return_value=True)
        self.wait = self.stub(bot, "_sleep_interruptible")
        self.stub(bot, "_log")

    def stub(self, obj, key, **kwargs):
        guard = patch.object(obj, key, **kwargs)
        self.addCleanup(guard.stop)
        return guard.start()

    def test_default_and_reloaded_limit(self):
        self.assertEqual(rules.current()["selected"], {})
        self.assertFalse(rules.reserve("ore", 13, self.tap))
        rules.save(25, {"ore":13, "speed":12})
        self.assertFalse(rules.reserve("speed", 13, self.tap))
        self.assertTrue(rules.reserve("ore", 13, self.tap))
        rules.save(25, {"ore":13})
        self.assertFalse(rules.reserve("ore", 13, self.tap))
        self.assertEqual(rules.current()["reserved"], 13)
        self.assertEqual(self.tap.call_count, 1)

    def test_explicit_uncapped_still_requires_selection_and_price(self):
        rules.save(None, {"ore":13})
        self.assertTrue(rules.reserve("ore", 13, self.tap))
        self.assertFalse(rules.reserve("speed", 13, self.tap))
        self.assertFalse(rules.reserve("ore", 33, self.tap))
        self.assertIsNone(rules.current()["limit"])
        with self.assertRaises(ValueError):
            rules.save(0, {"ore":13})

    def test_stats_discount_required_and_applied_once(self):
        rules.save(100, {"ore":15})
        for reduction in (None, True, 2.5, -1, 15, 0, 3):
            self.export.return_value = {"stats": {"lootbug_gem_cost_reduction": reduction}}
            self.assertFalse(rules.reserve("ore", 13, self.tap))
        self.tap.assert_not_called()
        self.assertEqual(rules.current()["reserved"], 0)

    def test_all_calibrated_rows(self):
        for key, (_, base) in rules.OFFERS.items():
            with self.subTest(key=key):
                price = base - 2
                img = dialog(5, price)
                img[888:953, 85:165] = 0
                img[888:953, 222:510] = 0
                add(img, key + "_icon", 96, 895)
                add(img, key, 230, 894)
                row = vision.offer(img, key)
                self.assertEqual(row and row[2:], (price, 5, price * 5))

    def test_exact_column_and_price(self):
        img = dialog()
        for qty, price in [(1,13),(3,13),(3,33),(3,12),(10,13),(1,15)]:
            row = vision.offer(dialog(qty, price), "ore")
            self.assertEqual(row and row[2:], (price,qty,qty*price))
        self.assertIsNone(vision.offer(dialog(3,13,45), "ore"))
        self.assertIsNone(vision.offer(dialog(1,13,33), "ore"))
        img[841:885] = 0
        self.assertIsNone(vision.offer(img, "ore"))
        self.assertIsNone(vision.offer(dialog()//2, "ore"))

    def test_unreadable_price_is_not_a_sold_row(self):
        img = dialog()
        obscured = img.copy()
        obscured[900:950,535:623] = 0
        data = rules.save(50, {"ore":13})
        self.stub(bot, "_fresh_own_screen", side_effect=[img,img,obscured])
        self.assertFalse(bot._buy_selected(vision.panel(img), data))
        self.tap.assert_called_once()

    def test_multiple_units_require_decrement(self):
        a,b,c = dialog(3),dialog(2),dialog()
        empty = dialog()
        empty[890:970] = 0
        data = rules.save(50, {"ore":13}, {"ore":4})
        self.stub(bot, "_fresh_own_screen", side_effect=[a,a,b,b,b,c,c,c,empty])
        self.assertTrue(bot._buy_selected(vision.panel(a), data))
        self.assertEqual(self.tap.call_count, 3)
        self.assertEqual(rules.current()["reserved"], 39)

    def test_quantity_cap_and_price_change(self):
        self.export.return_value["stats"]["lootbug_gem_cost_reduction"] = 3
        a,b = dialog(3,12), dialog(2,12)
        data = rules.save(50, {"ore":13}, {"ore":1})
        frames = self.stub(bot, "_fresh_own_screen", side_effect=[a,a,b])
        self.assertTrue(bot._buy_selected(vision.panel(a), data))
        self.assertEqual(rules.current()["reserved"], 12)
        frames.side_effect = [a, dialog(3,13)]
        self.assertFalse(bot._buy_selected(vision.panel(a), data))
        self.tap.assert_called_once()
        for count in [True, 0, 100, 1.5]:
            with self.assertRaises(ValueError):
                rules.save(50, {"ore":13}, {"ore":count})

    def test_no_confirmation_no_second_tap(self):
        self.stub(vision, "target", return_value=(106, 1102, False))
        self.stub(bot, "_fresh_own_screen", return_value=None)
        self.assertFalse(bot._collect_all(None))
        self.tap.assert_called_once()

    def test_manual_grace_then_close(self):
        img = dialog()
        self.stub(bot, "_fresh_own_screen", return_value=img)
        bot._handle_all(vision.panel(img), True)
        self.assertEqual(sum(call.args[0] for call in self.wait.call_args_list), 15)
        self.tap.assert_called_once_with(743,407,jitter=0,hold_ms=55)

    def test_paid_once_then_stop_even_if_unchanged(self):
        img = dialog()
        rules.save(100, {"ore":13})
        self.stub(bot, "_fresh_own_screen", return_value=img)
        bot._handle_all(vision.panel(img), True)
        self.assertEqual([x.args for x in self.tap.call_args_list], [(578,925),(743,407)])
        self.assertEqual(rules.current()["reserved"], 13)

    def test_already_open_is_manual(self):
        img = dialog()
        rules.save(100, {"ore":13})
        self.stub(bot, "_fresh_own_screen", return_value=img)
        bot._collect_all(img)
        self.tap.assert_called_once_with(743,407,jitter=0,hold_ms=55)

    def test_pause_or_changed_screen(self):
        img = dialog()
        rules.save(100, {"ore":13})
        self.stub(bot, "_fresh_own_screen", side_effect=[img,None,None])
        bot._handle_all(vision.panel(img), True)
        self.stub(bot.bot_pause, "interrupted", return_value=True)
        bot._handle_all(vision.panel(img), True)
        self.tap.assert_not_called()
        self.assertEqual(rules.current()["reserved"],0)

    def test_display_only_offers_cannot_be_enabled(self):
        app = Flask(__name__)
        app.register_blueprint(viewer)
        client = app.test_client()
        path = "/api/loot-all"
        data = client.get(path).json
        self.assertEqual(set(data["manual"]), {"bomb", "cherry"})
        self.assertFalse(set(data["manual"]) & set(data["offers"]))
        for key in data["manual"]:
            response = client.post(path, headers={"X-Loot-All":"settings"},
                                   json=dict(limit=50, selected={key:25}))
            self.assertEqual(response.status_code, 400)
        self.assertFalse(rules.current()["selected"])

    def test_local_api_validates_settings(self):
        app = Flask(__name__)
        app.register_blueprint(viewer)
        client = app.test_client()
        path = "/api/loot-all"
        headers = {"X-Loot-All":"settings"}
        self.assertEqual(client.post(path,json={}).status_code,403)
        self.assertEqual(client.get(path,base_url="http://example.org").status_code,403)
        for value in ({"ore":True},{"unknown":13},{"speed":0}):
            self.assertEqual(client.post(path,headers=headers,json=dict(limit=20,selected=value)).status_code,400)
        data = dict(limit=13,selected={"speed":13})
        self.assertEqual(client.post(path,headers=headers,json=data).status_code,200)
        self.assertEqual(client.get(path).json["selected"],data["selected"])
