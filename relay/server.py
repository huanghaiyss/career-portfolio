"""Serve built assets and the queue exclusively on loopback."""

import json
import sqlite3
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from relay.queue import Queue


class Console(SimpleHTTPRequestHandler):
    def do_POST(self):
        origin = f"http://127.0.0.1:{self.server.server_port}"
        if (
            self.path != "/api"
            or self.headers.get("Host") != origin[7:]
            or self.headers.get("Origin", origin) != origin
            or self.headers.get_content_type() != "application/json"
        ):
            return self.send_error(403)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 65536:
                raise ValueError("Invalid request size")
            args = json.loads(self.rfile.read(size))
            if not isinstance(args, dict) or not isinstance(args.get("action"), str):
                raise TypeError("Expected action")
            key, value = args.get("key"), args.get("value")
            if any(v is not None and not isinstance(v, str) for v in (key, value)):
                raise TypeError("Expected strings")
            queue = Queue(self.server.database)
            try:
                result = queue.run(args["action"], key, value)
            finally:
                queue.db.close()
            self.respond(200, result)
        except sqlite3.IntegrityError:
            self.respond(409, {"error": "Duplicate ID"})
        except sqlite3.Error:
            self.respond(503, {"error": "Database unavailable"})
        except (TypeError, ValueError, RecursionError) as error:
            self.respond(400, {"error": str(error)})

    def respond(self, status, result):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())


def server(database="relay.sqlite", port=8765):
    http = ThreadingHTTPServer(
        ("127.0.0.1", port),
        partial(Console, directory=str(Path(__file__).resolve().parents[1] / "dist")),
    )
    http.database = database
    return http


if __name__ == "__main__":
    with server() as http:
        print("http://127.0.0.1:8765/#relay", flush=True)
        http.serve_forever()
