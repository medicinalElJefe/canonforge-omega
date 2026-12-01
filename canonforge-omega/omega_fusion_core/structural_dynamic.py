"""Offline adapter to the exact OMEGAv6 structural-dynamic module.

No alternative numerical implementation, no shell execution, no host/Canon mutation.
The vendored source is a candidate pin, not an unconditional release claim.
"""
from __future__ import annotations
from pathlib import Path
from hashlib import sha256
import json
import shutil
import subprocess

UPSTREAM_COMMIT = "dcd3bfc7966c18827f7a53a06cba93d30684f090"
UPSTREAM_SHA256 = "a930c3f4484e99b8e9c983931e2ba0264d585d0e6028fe03672b72209905f928"
ROOT = Path(__file__).resolve().parent
OPERATIONS = frozenset(("execute", "verify", "nested", "inspect"))

def structural_dynamic(request: dict) -> dict:
    if not isinstance(request, dict) or request.get("operation") not in OPERATIONS:
        raise ValueError("Unregistered structural-dynamic operation")
    payload = json.dumps(request, ensure_ascii=False, allow_nan=False).encode("utf-8")
    if len(payload) > 1048576:
        raise ValueError("Structural-dynamic input bound")
    kernel = ROOT / "structural_dynamic_kernel.mjs"
    if sha256(kernel.read_bytes()).hexdigest() != UPSTREAM_SHA256:
        raise ValueError("Upstream kernel source digest mismatch")
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node.js 22+ required for shared kernel execution")
    result = subprocess.run(
        [node, str(ROOT / "structural_dynamic_runner.mjs")],
        input=payload, capture_output=True, timeout=15, check=False, shell=False,
        cwd=ROOT,
    )
    if len(result.stdout) > 2097152:
        raise RuntimeError("Structural-dynamic output bound")
    try:
        response = json.loads(result.stdout)
    except (ValueError, UnicodeError) as exc:
        raise RuntimeError("Shared kernel returned no valid response") from exc
    if result.returncode or response.get("ok") is not True or response.get("canonicalMutation") is not False:
        raise ValueError(str(response.get("error", "Shared kernel execution held")))
    return response["value"]
