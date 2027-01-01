"""Configuration recovery and transport selection without a real device."""
import json
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

from flask import Flask

from config import settings
from config.user_overrides import load_user_settings
from web import config_api

ROOT = Path(__file__).resolve().parents[1]


class CompanionConfigTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.path = self.root / "config" / "user_settings.json"
        self.path.parent.mkdir()

    def runtime(self):
        overrides = load_user_settings(self.root)
        with patch("config.user_overrides.load_user_settings", return_value=overrides):
            return runpy.run_path(str(ROOT / "config" / "settings.py"))

    def test_invalid_wifi_stays_on_phone_and_starts_without_actions(self):
        for invalid in ({"adb": {"COMPANION_WIFI": True, "COMPANION_HOST": "invalid"}},
                        {"adb": {"COMPANION_WIFI": True, "ADB_AUTO_CONNECT": True},
                         "freebies": {"FREEBIES_CHECK_INTERVAL_S": -1}}):
            with self.subTest(settings=invalid):
                self.path.write_text(json.dumps(invalid), encoding="utf-8")
                with self.assertWarnsRegex(RuntimeWarning, "Companion"):
                    runtime = self.runtime()
                self.assertTrue(runtime["COMPANION_WIFI"])
                self.assertEqual(runtime["PHONE_FRAME"], (1440, 3120, 864, 1872))
                self.assertEqual(runtime["COMPANION_HOST"], "")
                self.assertEqual(runtime["COMPANION_PAIRING"], "")
                for key in ("ADB_AUTO_CONNECT", "WORKFLOWS_ENABLED_DEFAULT", "FREEBIES_ENABLED_DEFAULT",
                            "LOOTBUG_ENABLED_DEFAULT", "FOUNDERS_ENABLED", "NOTICES_ENABLED",
                            "DETECT_LEVEL_ENABLED"):
                    self.assertFalse(runtime[key], key)
                self.assertEqual(json.loads(self.path.read_text(encoding="utf-8")), invalid)

    def test_settings_editor_can_repair_invalid_host(self):
        app = Flask(__name__)
        app.register_blueprint(config_api.config_bp)
        client = app.test_client()
        self.path.write_text('{"adb":{"COMPANION_WIFI":true,"COMPANION_HOST":"bad"}}')
        with (patch.object(config_api, "BASE_DIR", self.root), patch.object(config_api, "_push_log"),
              patch.object(settings, "PHONE_FRAME", (1440, 3120, 864, 1872))):
            with self.assertWarnsRegex(RuntimeWarning, "Companion"):
                response = client.get("/api/config/settings")
            self.assertEqual(response.status_code, 200)
            data = response.get_json()
            self.assertTrue(data["adb"]["COMPANION_WIFI"])
            self.assertEqual(data["adb"]["COMPANION_HOST"], "")
            self.assertNotIn("COMPANION_PAIRING", data["adb"])
            data["adb"].update(COMPANION_HOST="192.168.10.2", ADB_AUTO_CONNECT=True)
            self.assertEqual(client.post("/api/config/settings", json=data).status_code, 200)
        runtime = self.runtime()
        self.assertEqual(runtime["COMPANION_HOST"], "192.168.10.2")
        self.assertFalse(runtime["ADB_AUTO_CONNECT"])
        self.assertFalse(runtime["WORKFLOWS_ENABLED_DEFAULT"])

    def test_first_wifi_switch_migrates_layout_but_preserves_disabled_actions(self):
        app = Flask(__name__)
        app.register_blueprint(config_api.config_bp)
        data = {"adb": {"COMPANION_WIFI": True, "PHONE_PROFILE": False},
                "startup_defaults": {"workflows_enabled": False, "lootbug_enabled": False,
                                     "freebies_enabled": True},
                "detect_level": {"DETECT_LEVEL_ROI": [1, 5, 6, 8]}}
        with (patch.object(config_api, "BASE_DIR", self.root), patch.object(config_api, "_push_log"),
              patch.object(settings, "PHONE_FRAME", None)):
            response = app.test_client().post("/api/config/settings", json=data)
            self.assertEqual(response.status_code, 200)
        runtime = self.runtime()
        self.assertFalse(runtime["WORKFLOWS_ENABLED_DEFAULT"])
        self.assertFalse(runtime["LOOTBUG_ENABLED_DEFAULT"])
        self.assertTrue(runtime["FREEBIES_ENABLED_DEFAULT"])
        self.assertEqual(tuple(runtime["DETECT_LEVEL_ROI"]), (0, 132, 65, 175))
        self.assertTrue(runtime["COMPANION_WIFI"])
        self.assertFalse(runtime["ADB_AUTO_CONNECT"])

    def test_legacy_defaults_do_not_activate_wifi(self):
        self.assertFalse(self.runtime()["COMPANION_WIFI"])
        for invalid in ('{"adb":{"COMPANION_WIFI":false,"ADB_MAX_RETRIES":0}}', '{'):
            self.path.write_text(invalid)
            with self.assertWarns(RuntimeWarning):
                self.assertFalse(self.runtime()["COMPANION_WIFI"])
