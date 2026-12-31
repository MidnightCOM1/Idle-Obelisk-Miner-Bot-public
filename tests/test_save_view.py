"""Exercise the local viewer without touching a phone or user backups."""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from flask import Flask
from web import save_view


class BackupLocationTests(unittest.TestCase):
    def test_backup_folder_is_repo_relative(self):
        self.assertEqual(save_view.BACKUPS, Path(__file__).resolve().parents[1] / "save")


class SaveViewerTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.phone = Path(tmp.name) / "save.dat"
        self.backups = Path(tmp.name) / "backups"
        paths = patch.multiple(save_view, PHONE=self.phone, BACKUPS=self.backups)
        paths.start()
        self.addCleanup(paths.stop)
        app = Flask(__name__)
        app.register_blueprint(save_view.viewer)
        self.client = app.test_client()
        payload = b'[single_vars]\ngems="42"\n[networking]\nsecret="123"\n'
        raw = save_view.HEADER + len(payload).to_bytes(4, "little") + payload
        self.phone.write_bytes(raw.hex().encode())

    def test_backup_and_offline_read(self):
        original = self.phone.read_bytes()
        reply = self.client.post("/api/backups", json={}, headers={"Origin": "http://localhost"})
        self.assertEqual(reply.status_code, 201)
        name = reply.json["name"]
        self.assertEqual(self.phone.read_bytes(), original)
        self.assertEqual((self.backups / name).read_bytes(), original)
        self.phone.unlink()
        self.assertEqual(self.client.get("/api/save?source=phone").status_code, 404)
        saved = self.client.get("/api/save?source=backup&name=" + name)
        self.assertEqual(saved.json["rows"], [["single_vars", "gems", "42"]])
        self.assertEqual(saved.headers["Cache-Control"], "no-store")
        self.assertEqual(self.client.post("/api/save", data=original,
                                          content_type="application/octet-stream").json["rows"],
                         saved.json["rows"])

    def test_local_access_and_path_restrictions(self):
        for url in ("/save", "/api/save", "/api/backups"):
            self.assertEqual(self.client.get(url, environ_overrides={"REMOTE_ADDR": "192.168.1.1"}).status_code, 403)
            self.assertEqual(self.client.get(url, base_url="http://example.org").status_code, 403)
        self.assertEqual(self.client.post("/api/backups", json={}).status_code, 403)
        self.assertEqual(self.client.get("/api/save?source=backup&name=../save.dat").status_code, 400)
        self.assertEqual(self.client.post("/api/save", data=b"bad", content_type="application/octet-stream").status_code, 422)
