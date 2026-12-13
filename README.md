# huanghaiyss / Software engineering portfolio

[**Open the interactive workbench ↗**](https://huanghaiyss12.github.io/career-portfolio/) · [Tracing](https://huanghaiyss12.github.io/career-portfolio/#tracegarden) · [Reconciliation](https://huanghaiyss12.github.io/career-portfolio/#tallyline) · [Queue simulator](https://huanghaiyss12.github.io/career-portfolio/#relay)

I build tools for investigating failures. Here are three small systems you can break, inspect and run locally. Every example starts with synthetic data.

[![Interactive 420 ms checkout trace](screenshots/home-1280.png)](https://huanghaiyss12.github.io/career-portfolio/)

## 01 / Why does adding span durations overstate latency?

[Try Tracegarden](https://huanghaiyss12.github.io/career-portfolio/#tracegarden) · [Interval algorithm](tracegarden/model.js) · [Case study](tracegarden/README.md)

Select **GET /basket**. Two calls overlap, so subtracting their full durations would erase time twice. The waterfall attributes 50 ms to the parent after merging covered intervals. Zoom to 4× and jump to **Next error** to inspect a cache timeout.

## 02 / Would you approve the second €90 entry?

[Try Tallyline](https://huanghaiyss12.github.io/career-portfolio/#tallyline) · [Review model](tallyline/review.js) · [Case study](tallyline/README.md)

Two book entries share one bank reference. Mark INV-206 for investigation and export the evidence. The decision travels with both source record numbers and the original ambiguity. No payment gets silently discarded.

## 03 / Who owns the job after a crash?

[Simulate Relay](https://huanghaiyss12.github.io/career-portfolio/#relay) · [SQLite transactions](relay/queue.py) · [HTTP race test](relay/test_server.py) · [Run the API](relay/README.md)

Race two claims and advance the simulated clock by 61 seconds. The next claim can recover expired work. For real concurrency, launch the loopback server below and race two requests for one fresh job. Only one receives a lease.

[![Relay job states](screenshots/relay-1280.png)](relay/README.md)

**Offline** · Download [Workbench.html](Workbench.html) with GitHub’s Download raw file button and open it directly. Like the public site, it simulates the queue. Only the local Python service stores jobs.

## Run from source

Use Node 22.12+ or 24, npm and Python 3.11+. From the repository root run:

```sh
npm ci
npm test
npm run build
npm run smoke
PYTHONPATH=. python3 tests/live.py
python3 -m relay.server
```

The smoke suite opens the built HTML at desktop and mobile sizes and refreshes screenshots. Set CHROMIUM to a local Chromium executable if it differs from /usr/bin/chromium. Open http://127.0.0.1:8765/#relay for SQLite mode. Stop with Ctrl+C. For frontend development use `npm run dev`. Deploy dist/ to any static host or share the generated HTML. Rerun build after changing source. The bundled CSV parser is [Papa Parse](THIRD-PARTY-LICENSE.txt).

## Design notes

Two hiring signals informed these exercises. [Datadog’s visualization role](https://careers.datadoghq.com/detail/8359339/) emphasizes making complex telemetry understandable. [Stripe’s integration reliability role](https://stripe.com/careers/listing/integration-reliability-engineer-technical-operations/8186445) describes isolating bad data and reducing recurring operational work. These are design references, not employment claims.

The browser tools process data in memory. Reloading clears results. Each input accepts up to 2 MB per file or two million pasted characters. Trace export follows filters. Ledger export includes all groups. CSV output prefixes formula-like cells with an apostrophe for spreadsheet use. Review exports before sharing. Runtime diagnostics appear inline or on stderr. Relay persists its own event history.
