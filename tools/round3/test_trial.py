"""Refuse unexpected targets and permission changes before invoking Oyster."""
import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from trial import Trial


class InstallationChecks(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.dist = Path(directory.name)
        (self.dist / "artifacts").mkdir()
        self.trial = object.__new__(Trial)
        self.trial._owner = "never-used"
        self.trial.snapshot = lambda: {}

    def candidate(self, **new_fields):
        declaration = dict(roles=[], capabilities=[], handlers=[],
                           api={"methods": {"draw": {"effect": "read", "requires": []}}})
        declaration.update(new_fields)
        data = json.dumps({"declaration": declaration}).encode()
        (self.dist / "artifacts/test").write_bytes(data)
        (self.dist / "release.json").write_text(json.dumps({
            "appId": "expected", "releaseId": "release",
            "artifact": {"artifactRef": "artifact:test",
                         "artifactDigest": "sha256:" + hashlib.sha256(data).hexdigest()},
        }))

    def refused(self, message):
        with patch("trial.subprocess.run") as cli, self.assertRaisesRegex(RuntimeError, message):
            try:
                self.trial.install("oyster", "spin-draw", self.dist, "expected")
            finally:
                cli.assert_not_called()

    def test_wrong_trial(self):
        (self.dist / ".oyster").mkdir()
        (self.dist / ".oyster/origin").write_text("http://127.0.0.1:8787")
        with self.assertRaisesRegex(RuntimeError, "port 19876"):
            Trial(self.dist)

    def test_name_collision(self):
        self.candidate()
        self.trial.snapshot = lambda: {"spin-draw": {"appId": "unrelated"}}
        self.refused("another App")

    def test_digest_mismatch(self):
        self.candidate()
        (self.dist / "artifacts/test").write_bytes(b"changed")
        self.refused("Digest mismatch")

    def test_new_authority(self):
        for field in ("roles", "capabilities", "handlers", "calls", "storage", "receives",
                      "runsBeside", "repositoryScopedKeys", "commands", "gills", "backend"):
            with self.subTest(field=field):
                self.candidate(**{field: ["unexpected"]})
                self.refused("permissions")
        for method in (dict(effect="write", requires=[]), dict(effect="read", requires=["files.read"])):
            self.candidate(api={"methods": {"draw": method}})
            self.refused("permissions")


if __name__ == "__main__":
    unittest.main()
