import json
import unittest
from concurrent.futures import ThreadPoolExecutor
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from relay.server import server


class Integration(unittest.TestCase):
    def test_restart_and_race(self):
        with TemporaryDirectory() as folder:
            for phase in range(3):
                with server(folder + "/db", 0) as http:
                    Thread(target=http.serve_forever, daemon=True).start()
                    try:

                        def call(action, **kwargs):
                            req = Request(
                                f"http://127.0.0.1:{http.server_port}/api",
                                json.dumps(dict(action=action, **kwargs)).encode(),
                                {"Content-Type": "application/json"},
                            )
                            with urlopen(req, timeout=10) as response:
                                return json.load(response)

                        if phase == 0:
                            call("put", key="a", value="work")
                            with self.assertRaises(HTTPError) as error:
                                call("put", key="a", value="again")
                            self.assertEqual(error.exception.code, 409)
                        elif phase == 1:
                            with ThreadPoolExecutor(4) as pool:
                                claims = list(
                                    filter(None, pool.map(call, ["claim"] * 4))
                                )
                            self.assertEqual(len(claims), 1)
                            call("ack", key="a", value=claims[0]["lease"])
                        else:
                            self.assertEqual(
                                call("snapshot")["jobs"][0]["state"], "done"
                            )
                            self.assertEqual(len(call("history")), 3)
                    finally:
                        http.shutdown()
