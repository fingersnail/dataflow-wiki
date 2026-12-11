"""Run the shared frontend against a public-catalog fixture, without touching PostgreSQL."""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import subprocess
import threading

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.mark.parametrize("script", ["public_reader.cjs", "explore_map.cjs"])
def test_public_reader_in_chromium(script):
    if not shutil.which("node") or subprocess.run(
        ["node", "-e", "require.resolve('playwright')"], capture_output=True,
        cwd=ROOT / "tests",
    ).returncode:
        pytest.skip("Browser check requires Node and playwright (NODE_PATH supported)")
    handler = functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            subprocess.run(
                ["node", f"tests/{script}", f"http://127.0.0.1:{server.server_port}/"],
                cwd=ROOT, check=True, timeout=120,
            )
        finally:
            server.shutdown()
            thread.join()
