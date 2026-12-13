# Tracegarden

![Trace waterfall](../screenshots/tracegarden-1280.png)

Open [Workbench](../Workbench.html), choose Tracegarden and expand Import. Paste an OTLP JSON export with resourceSpans → scopeSpans → spans. The editable sample shows the accepted shape. Select Analyze, filter by service, search by name or ID and select a bar for offset and self time. Use Next error to jump to a failure. Longest self and Next error search the entire trace and reset filters. Zoom expands the timeline horizontally. Export produces a flat CSV in milliseconds.

The model keys spans by trace and span ID. It sorts decimal nanosecond strings as BigInt, clips direct children to the parent and sweeps their union with a cursor. In the fixture, children cover [24,356] and [368,406] ms. The remaining 50 ms is unaccounted wall time, not CPU usage.

All traces share the earliest origin. Missing children, missing parents and clock skew can distort attribution. Numeric status code 2 marks errors. This viewer expects valid OTLP identifiers and does not validate the entire schema. The quadratic child scan is capped at 1,500 spans. Test with `node --test tests/models.test.js` from the root.
