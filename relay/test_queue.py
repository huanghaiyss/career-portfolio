import sqlite3
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor

from relay.queue import Queue


class Tests(unittest.TestCase):
    def setUp(self):
        self.now = 0
        self.q = Queue(":memory:", lambda: self.now)
        self.q.run("put", "one", "test")
        self.addCleanup(self.q.db.close)

    def test_retry(self):
        for delay in [2, 4, 0]:
            job = self.q.run("claim")
            self.q.run("fail", "one", job["lease"])
            self.assertIsNone(self.q.run("claim"))
            self.now += delay
        self.assertEqual(self.q.run("history")[0]["state"], "dead")

    def test_expiry(self):
        old = self.q.run("claim")
        self.now = 60
        new = self.q.run("claim")
        with self.assertRaises(ValueError):
            self.q.run("ack", "one", old["lease"])
        self.assertEqual(self.q.run("ack", "one", new["lease"]), "done")
        with self.assertRaises(sqlite3.IntegrityError):
            self.q.run("put", "one", "again")

    def test_race(self):
        with tempfile.TemporaryDirectory() as folder:
            path = folder + "/test.sqlite"
            q = Queue(path)
            q.run("put", "x", "test")
            q.db.close()

            def claim(_):
                db = Queue(path)
                try:
                    return db.run("claim")
                finally:
                    db.db.close()

            with ThreadPoolExecutor(4) as executor:
                self.assertEqual(sum(bool(x) for x in executor.map(claim, range(4))), 1)
