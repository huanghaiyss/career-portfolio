# Relay

![Queue inspection](../screenshots/relay-1280.png)

[Public simulator](https://huanghaiyss12.github.io/career-portfolio/#relay) · [HTTP implementation](server.py)

### Recover a failed job

Run `npm ci && npm run build && python3 -m relay.server` and open http://127.0.0.1:8765/#relay. Use an empty working database for this exercise. Enqueue report-01 and click **Race 2 claims**. One worker is idle. Click **Fail**, wait two seconds, race again and **Ack**. Restart the server to verify the completed row. Reloading loses the browser's outstanding leases. Wait 60 seconds and claim again to recover.

The console submits IDs as placeholder payloads and lets you act as the consumer. It can claim existing CLI jobs too. Use a dedicated demo database. For custom payloads POST JSON to `/api` with Content-Type application/json. Send `{"action":"put","key":"report","value":"render"}`, then `{"action":"claim"}`. For ack or fail, pass the claimed ID as key and the returned lease as value. Snapshot and history need only the lowercase action. Duplicate IDs return 409 and invalid leases return 400. Requests are capped at 64 KiB. The threaded service opens a connection per request. This trusted single-machine tool has no user authentication. Keep it on loopback.

The public simulator advances only on button clicks. The local console refreshes after operations or on demand. Its job list and event stream are separate reads and can differ during concurrent writes.

### CLI contract

A local at-least-once queue for short jobs on one machine. Run from the repo root with Python 3.11+ and a fresh working database. The shell example completes one job. Substitute fail for ack to schedule a retry.

```sh
python3 relay/queue.py put report-01 render
lease=$(python3 relay/queue.py claim | python3 -c 'import json,sys; print(json.load(sys.stdin)["lease"])')
python3 relay/queue.py ack report-01 "$lease"
python3 relay/queue.py history
python3 relay/queue.py snapshot > snapshot.json
```

Import snapshot.json into Relay in [Workbench](../Workbench.html). Snapshots omit payloads and lease tokens. Times are relative to capture. For done and dead rows the time denotes final settlement. The viewer never mutates the database.

Use --db PATH before the action to select a database. Each claim returns a JSON job with its lease or null when none is eligible. Workers perform the payload themselves and pass ID and current lease to ack or fail. Keep work below 60 seconds. SQLite BEGIN IMMEDIATE serializes claims. Expired leases become eligible on the next claim. Explicit failures wait 2 then 4 seconds. A third failure or a third timeout observed during claim moves the job to dead. Stale acknowledgments and duplicate IDs exit 2.

Consumers must make effects idempotent because a crash after an external effect can cause redelivery. There is no heartbeat or automatic purge. Use trusted local storage, a stable system clock and non-sensitive payloads. The events table records transitions as Unix seconds in the same transaction. History reads the latest 100. Archive the database when idle to bound growth. Run `python3 -m unittest relay.test_queue` for concurrency, stale ownership and retry tests.
