"""Local, durable, at-least-once job queue."""

import argparse
import json
import sqlite3
import time
import uuid


class Queue:
    def __init__(self, path, clock=time.time):
        self.clock = clock
        self.db = sqlite3.connect(path, timeout=5)
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS jobs (
                id TEXT PRIMARY KEY, payload TEXT, state TEXT,
                due REAL, attempts INTEGER, token TEXT);
            CREATE INDEX IF NOT EXISTS schedule ON jobs(state,due);
            CREATE TABLE IF NOT EXISTS events (time REAL, job TEXT, state TEXT);
        """)

    def _record(self, key, state, now):
        self.db.execute("INSERT INTO events VALUES (?,?,?)", (now, key, state))

    def run(self, action, key=None, value=None):
        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            now = self.clock()
            if action == "put":
                if not key or value is None:
                    raise ValueError("Expected put ID PAYLOAD")
                self.db.execute(
                    "INSERT INTO jobs VALUES (?,?,'ready',?,0,NULL)", (key, value, now)
                )
                self._record(key, "ready", now)
                return key
            if action == "snapshot":
                return {
                    "at": now,
                    "jobs": [
                        dict(row)
                        for row in self.db.execute(
                            "SELECT id,state,due,attempts FROM jobs ORDER BY due,id"
                        )
                    ],
                }
            if action == "history":
                return [
                    dict(row)
                    for row in self.db.execute(
                        "SELECT * FROM events ORDER BY rowid DESC LIMIT 100"
                    )
                ]
            if action == "claim":
                for row in self.db.execute(
                    "SELECT id FROM jobs WHERE state='leased' AND due<=? AND attempts>=3",
                    (now,),
                ).fetchall():
                    self._finish(row["id"], "dead", now, now)
                row = self.db.execute(
                    """
                    SELECT * FROM jobs WHERE state IN ('ready','leased')
                    AND due<=? ORDER BY due,id LIMIT 1""",
                    (now,),
                ).fetchone()
                if not row:
                    return None
                token = uuid.uuid4().hex
                self.db.execute(
                    """UPDATE jobs SET state='leased',due=?,token=?,
                    attempts=attempts+1 WHERE id=?""",
                    (now + 60, token, row["id"]),
                )
                self._record(row["id"], "leased", now)
                return {"id": row["id"], "payload": row["payload"], "lease": token}
            if action not in ("ack", "fail"):
                raise ValueError("Unknown action")
            row = self.db.execute(
                """SELECT attempts FROM jobs WHERE id=?
                AND token=? AND state='leased' AND due>?""",
                (key, value, now),
            ).fetchone()
            if not row:
                raise ValueError("Missing or stale lease")
            state = (
                "done"
                if action == "ack"
                else ("dead" if row["attempts"] >= 3 else "ready")
            )
            delay = 2 ** row["attempts"] if state == "ready" else 0
            self._finish(key, state, now + delay, now)
            return state

    def _finish(self, key, state, due, now):
        self.db.execute(
            "UPDATE jobs SET state=?,due=?,token=NULL WHERE id=?", (state, due, key)
        )
        self._record(key, state, now)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", default="relay.sqlite")
    parser.add_argument(
        "action", choices=["put", "claim", "ack", "fail", "snapshot", "history"]
    )
    parser.add_argument("key", nargs="?")
    parser.add_argument("value", nargs="?")
    args = parser.parse_args()
    try:
        print(json.dumps(Queue(args.db).run(args.action, args.key, args.value)))
    except (sqlite3.Error, ValueError) as exc:
        parser.error(str(exc))
