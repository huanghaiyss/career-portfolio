"""Exercise the real console with an isolated, empty queue from the repo root."""

import os
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

from relay.server import server

with TemporaryDirectory() as folder, server(folder + "/jobs.sqlite") as http:
    Thread(target=http.serve_forever, daemon=True).start()
    try:
        subprocess.run(
            ["node", "tests/browser.js"],
            env=dict(os.environ, SITE="http://127.0.0.1:8765/", LIVE="1"),
            check=True,
        )
    finally:
        http.shutdown()
