export function spans(input) {
  const rows = [],
    seen = new Set();
  for (const r of JSON.parse(input).resourceSpans ?? []) {
    const service =
      r.resource?.attributes?.find((a) => a.key === "service.name")?.value
        ?.stringValue ?? "unknown";
    for (const scope of r.scopeSpans)
      for (const s of scope.spans) {
        if (rows.length >= 1500) throw Error("Limit 1500 spans");
        const {
          traceId,
          spanId,
          parentSpanId,
          name,
          startTimeUnixNano: a,
          endTimeUnixNano: b,
        } = s;
        const key = traceId + ":" + spanId;
        if (
          ![traceId, spanId, name, service].every(
            (v) => typeof v === "string" && v.trim(),
          ) ||
          seen.has(key) ||
          ![a, b].every((v) => typeof v === "string" && /^\d{1,20}$/.test(v)) ||
          BigInt(b) < BigInt(a)
        )
          throw Error("Invalid or duplicate span: " + name);
        seen.add(key);
        rows.push({
          key,
          service,
          name,
          parent: traceId + ":" + parentSpanId,
          start: BigInt(a),
          end: BigInt(b),
          message: String(s.status?.message ?? ""),
          error: s.status?.code === 2,
        });
      }
  }
  if (!rows.length) throw Error("Expected OTLP JSON with resourceSpans");
  rows.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  return rows.map((r) => {
    let cursor = r.start,
      covered = 0n;
    for (const c of rows) {
      if (c.parent !== r.key || c.start >= r.end || c.end <= cursor) continue;
      const until = c.end < r.end ? c.end : r.end;
      covered += until - (c.start > cursor ? c.start : cursor);
      cursor = until;
    }
    return {
      name: r.name,
      service: r.service,
      id: r.key,
      error: r.error,
      parent: r.parent,
      message: r.message,
      offset: Number(r.start - rows[0].start) / 1e6,
      ms: Number(r.end - r.start) / 1e6,
      self: Number(r.end - r.start - covered) / 1e6,
    };
  });
}
export const sample = JSON.stringify(
  {
    resourceSpans: ["gateway", "catalog", "storage", "pricing"].map(
      (service, i) => ({
        resource: {
          attributes: [
            { key: "service.name", value: { stringValue: service } },
          ],
        },
        scopeSpans: [
          {
            spans: [
              [0, "GET /basket", 0, 420, 0],
              [1, "load items", 24, 245, 1],
              [2, "SELECT products", 50, 151, 2],
              [3, "apply coupon", 136, 356, 1],
              [2, "cache lookup", 151, 218, 4, true],
              [3, "fetch rules", 228, 338, 4],
              [0, "serialize", 368, 406, 1],
            ].flatMap(([n, name, a, b, p, error], j) =>
              n === i
                ? [
                    {
                      name,
                      traceId: "1".repeat(32),
                      spanId: String(j + 1).padStart(16, "0"),
                      parentSpanId: p ? String(p).padStart(16, "0") : "",
                      startTimeUnixNano: String(a * 1e6),
                      endTimeUnixNano: String(b * 1e6),
                      status: {
                        code: error ? 2 : 1,
                        message: error
                          ? "Read timeout · cache unavailable"
                          : "",
                      },
                    },
                  ]
                : [],
            ),
          },
        ],
      }),
    ),
  },
  null,
  2,
);
