# Workbench • huanghaiyss

Three local tools for debugging software and data. Each opens with synthetic inputs you can replace. No account, API keys or hosted services required.

**[Download Workbench.html](./Workbench.html)** using GitHub’s **Download raw file** button and open it in a modern browser. All three interfaces run offline. The queue itself runs separately in Python.

![Workbench project gallery](screenshots/home-1280.png)

| Project | Try this | Engineering decision |
| --- | --- | --- |
| [Tracegarden](tracegarden/README.md) | Select GET /basket to see where 50 ms went | Union child intervals before subtracting concurrent work |
| [Tallyline](tallyline/README.md) | Filter Ambiguous and review INV-206 | Quarantine duplicate references and preserve decimal precision |
| [Relay](relay/README.md) | Find an expired job, then run the real queue | Transactional claims with expiring ownership and bounded retries |

## Run from source

Use Node 22.12+ or 24, npm and Python 3.11+. From the repository root run:

```sh
npm ci
npm test
npm run build
npm run smoke
npm run dev
```

The smoke suite opens the built HTML at desktop and mobile sizes and refreshes screenshots. Set CHROMIUM to a local Chromium executable if it differs from /usr/bin/chromium. The dev server prints its local URL. Deploy dist/ to any static host or share the generated HTML. Rerun build after changing source. The bundled CSV parser is [Papa Parse](THIRD-PARTY-LICENSE.txt).

## Design notes

Two hiring signals informed these exercises. [Datadog’s visualization role](https://careers.datadoghq.com/detail/8359339/) emphasizes making complex telemetry understandable. [Stripe’s integration reliability role](https://stripe.com/careers/listing/integration-reliability-engineer-technical-operations/8186445) describes isolating bad data and reducing recurring operational work. These are design references, not employment claims.

The browser tools process data in memory. Reloading clears results. Each input accepts up to 2 MB per file or two million pasted characters. CSV export covers the filtered set and prefixes formula-like cells with an apostrophe for spreadsheet use. Review exports before sharing. Runtime diagnostics appear inline or on stderr. Relay persists its own event history.
