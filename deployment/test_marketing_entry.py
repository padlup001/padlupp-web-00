import time
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa

import marketing_entry as entry


COMMIT = "a" * 40
CHECKSUM = "f" * 64
COMMAND = f"deploy {COMMIT} {CHECKSUM}"


class IdentityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)

    def get_signing_key_from_jwt(self, token):
        return SimpleNamespace(key=self.private_key.public_key())

    def token(self, **overrides):
        now = int(time.time())
        claims = {
            "iss": "https://token.actions.githubusercontent.com",
            "aud": "padlupp-marketing-" + CHECKSUM,
            "sub": "repo:padlup001/padlupp-web-00:ref:refs/heads/main",
            "iat": now, "nbf": now - 1, "exp": now + 120, "jti": "test",
            "repository": "padlup001/padlupp-web-00",
            "repository_id": "997629811", "repository_owner_id": "215213198",
            "ref": "refs/heads/main", "ref_type": "branch",
            "sha": COMMIT, "event_name": "push",
            "workflow_ref": "padlup001/padlupp-web-00/.github/workflows/deploy-production.yml@refs/heads/main",
            "workflow_sha": COMMIT, "runner_environment": "github-hosted",
        }
        return jwt.encode({**claims, **overrides}, self.private_key, algorithm="RS256")

    def test_only_fixed_deploy_requests(self):
        self.assertEqual(entry.parse_request(COMMAND), (COMMIT, CHECKSUM))
        for command in ["", "sh", COMMAND + "\n", COMMAND + ";id", COMMAND.replace("deploy", "deploy web")]:
            with self.assertRaises(ValueError):
                entry.parse_request(command)

    def test_only_authorized_workflow(self):
        for event in ("push", "workflow_dispatch"):
            entry.authorize(self.token(event_name=event), COMMIT, CHECKSUM, self)
        for name, value in [
            ("iss", "https://other.invalid"), ("aud", "padlupp-marketing-" + "0" * 64),
            ("exp", 1), ("repository", "example/fork"), ("repository_id", "12"),
            ("repository_owner_id", "12"), ("ref", "refs/heads/feature"), ("ref_type", "tag"),
            ("sha", "b" * 40), ("workflow_ref", "other"), ("workflow_sha", "b" * 40),
            ("job_workflow_ref", "other"), ("event_name", "pull_request_target"),
            ("event_name", "pull_request"), ("runner_environment", "self-hosted"),
        ]:
            with self.subTest(name=name), self.assertRaises((ValueError, jwt.InvalidTokenError)):
                entry.authorize(self.token(**{name: value}), COMMIT, CHECKSUM, self)

    def test_signature_required(self):
        token = self.token()
        bad = token.rsplit(".", 1)[0] + ".ZmFrZQ"
        with self.assertRaises(jwt.InvalidSignatureError):
            entry.authorize(bad, COMMIT, CHECKSUM, self)

    def test_stale_commit_never_reaches_controller(self):
        with (
            patch.dict(entry.os.environ, SSH_ORIGINAL_COMMAND=COMMAND),
            patch.object(entry.signal, "alarm", create=True),
            patch.object(entry, "read_token", return_value=self.token()),
            patch.object(entry.jwt, "PyJWKClient", return_value=self),
            patch.object(entry.subprocess, "check_output") as head,
            patch.object(entry.os, "execv") as execute,
        ):
            head.return_value = "b" * 40 + "\trefs/heads/main\n"
            with self.assertRaises(ValueError):
                entry.main()
            execute.assert_not_called()
            head.return_value = COMMIT + "\trefs/heads/main\n"
            entry.main()
            execute.assert_called_once_with("/usr/bin/sudo", [
                "sudo", "-n", "/usr/local/sbin/padlupp-deploy", "marketing", COMMIT, CHECKSUM,
            ])
