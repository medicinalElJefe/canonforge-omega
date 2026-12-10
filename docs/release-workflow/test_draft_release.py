#!/usr/bin/env python3
"""Test the draft workflow's shell step without credentials or network."""
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess
from tempfile import TemporaryDirectory

here = Path(__file__).resolve().parent
text = (here / "draft-research-release.yml").read_text()
assert text.count("workflow_dispatch:") == 1
assert "-F draft=true" in text
assert "--method PATCH" not in text and "--method DELETE" not in text
shell = "\n".join(line[10:] for line in text.split("        run: |\n", 1)[1].splitlines()) + "\n"

mock = r"""#!/usr/bin/env bash
printf "%s\n" "$*" >> "$CALLS"
case "$*" in
  *contents/MANIFEST.tsv*) printf 'file\tbytes\tsha256\n' ;;
  *matching-refs/tags/*) [[ "${COLLISION:-}" != tag ]] || printf 'refs/tags/%s\n' "$TAG" ;;
  *'--method GET '*'/releases -f'*) [[ "${COLLISION:-}" != release ]] || echo 9 ;;
  *'--method POST '*'/releases '*) [[ " $* " == *' -F draft=true '* ]] || exit 97; echo 42 ;;
  *releases/42) printf '{"draft":%s,"tag_name":"%s","target_commitish":"%s","html_url":"https://github.com/example/research/releases/42"}\n' "${DRAFT_READBACK:-true}" "$TAG" "$EXPECTED_COMMIT" ;;
  *) exit 98 ;;
esac
"""

with TemporaryDirectory() as tmp:
    kind = Path(tmp)
    (kind / "gh").write_text(mock)
    (kind / "gh").chmod(0o755)
    call_log = kind / "calls"
    summary = kind / "summary"
    sha = "a" * 40
    env = dict(os.environ, PATH=f"{kind}:{os.environ['PATH']}", GITHUB_REPOSITORY="example/research",
               APPROVED_REPOSITORY="example/research", GITHUB_EVENT_NAME="workflow_dispatch",
               GITHUB_REF="refs/heads/main", DEFAULT_BRANCH="main", TAG="canonforge-research-v0.2.0",
               GITHUB_SHA=sha, EXPECTED_COMMIT=sha,
               MANIFEST_SHA256=hashlib.sha256(b"file\tbytes\tsha256\n").hexdigest(),
               CALLS=str(call_log), GITHUB_STEP_SUMMARY=str(summary))
    scenarios = {
        "valid draft": ({}, True, 1),
        "missing opt-in": ({"APPROVED_REPOSITORY": ""}, False, 0),
        "engine repo refused": ({"APPROVED_REPOSITORY": "medicinalElJefe/canonforge-omega",
                                  "GITHUB_REPOSITORY": "medicinalElJefe/canonforge-omega"}, False, 0),
        "non-default ref": ({"GITHUB_REF": "refs/heads/another"}, False, 0),
        "wrong commit": ({"EXPECTED_COMMIT": "b" * 40}, False, 0),
        "wrong digest": ({"MANIFEST_SHA256": "b" * 64}, False, 0),
        "occupied tag": ({"COLLISION": "tag"}, False, 0),
        "existing release": ({"COLLISION": "release"}, False, 0),
        "unexpected published readback": ({"DRAFT_READBACK": "false"}, False, 1),
    }
    subprocess.run(["bash", "-n"], input=shell, text=True, check=True)
    for name, (delta, success, post_count) in scenarios.items():
        call_log.write_text("")
        summary.write_text("")
        result = subprocess.run(["bash", "-e"], input=shell, text=True, capture_output=True, env=env | delta)
        calls = call_log.read_text()
        assert (result.returncode == 0) == success, (name, result.stderr, calls)
        assert calls.count("--method POST") == post_count, (name, calls)
        assert bool(summary.read_text()) == success, name
        print("PASS", name)
