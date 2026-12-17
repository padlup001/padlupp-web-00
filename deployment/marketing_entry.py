"""Root-installed forced SSH command. Run as the unprivileged deployment user."""

import os
import re
import signal
import subprocess
import sys

import jwt


REPOSITORY = "padlup001/padlupp-web-00"
REF = "refs/heads/main"
WORKFLOW = f"{REPOSITORY}/.github/workflows/deploy-production.yml@{REF}"
ISSUER = "https://token.actions.githubusercontent.com"


def parse_request(command):
    match = re.fullmatch(r"deploy ([0-9a-f]{40}) ([0-9a-f]{64})", command)
    if not match:
        raise ValueError("Invalid release request")
    return match.groups()


def authorize(token, commit, checksum, keys):
    key = keys.get_signing_key_from_jwt(token).key
    audience = "padlupp-marketing-" + checksum
    claims = jwt.decode(
        token, key, algorithms=["RS256"], issuer=ISSUER, audience=audience,
        options={"require": ["exp", "nbf", "iat", "sub", "jti"]},
    )
    expected = {
        "iss": ISSUER,
        "aud": audience,
        "repository": REPOSITORY,
        "repository_id": "997629811",
        "repository_owner_id": "215213198",
        "ref": REF,
        "ref_type": "branch",
        "sha": commit,
        "workflow_ref": WORKFLOW,
        "workflow_sha": commit,
        "runner_environment": "github-hosted",
    }
    if any(claims.get(name) != value for name, value in expected.items()):
        raise ValueError("Identity does not match the release")
    if claims.get("event_name") not in {"push", "workflow_dispatch"}:
        raise ValueError("Unexpected workflow event")
    if claims.get("job_workflow_ref", WORKFLOW) != WORKFLOW:
        raise ValueError("Unexpected reusable workflow")


def read_token():
    # Leave all bytes after the newline on stdin for the controller after exec.
    token = bytearray()
    for _ in range(16384):
        byte = os.read(0, 1)
        if not byte:
            break
        if byte == b"\n" and token:
            return token.decode("ascii")
        token.extend(byte)
    raise ValueError("Invalid identity header")


def main():
    signal.alarm(60)
    commit, checksum = parse_request(os.environ.get("SSH_ORIGINAL_COMMAND", ""))
    keys = jwt.PyJWKClient(ISSUER + "/.well-known/jwks", timeout=12)
    authorize(read_token(), commit, checksum, keys)
    latest = subprocess.check_output(
        ["/usr/bin/git", "ls-remote", "--exit-code", f"https://github.com/{REPOSITORY}.git", REF],
        env={"GIT_TERMINAL_PROMPT": "0", "PATH": "/usr/bin:/bin"},
        text=True, timeout=15,
    ).split()
    if latest != [commit, REF]:
        raise ValueError("Not the current main commit")

    signal.alarm(0)
    os.execv("/usr/bin/sudo", [
        "sudo", "-n", "/usr/local/sbin/padlupp-deploy", "marketing", commit, checksum,
    ])


if __name__ == "__main__":
    try:
        main()
    except Exception:
        # Do not echo the identity token, command or client-provided input.
        sys.exit("Marketing deployment rejected: check signed identity and current main.")
