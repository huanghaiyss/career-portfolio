import test from "node:test";
import assert from "node:assert/strict";
import { spans, sample } from "../tracegarden/model.js";
import { reconcile, sample as csv } from "../tallyline/model.js";
import { inspect, sample as snapshot } from "../relay/model.js";
test("overlap is counted once", () =>
  assert.equal(spans(sample)[0].self, 24 + 12 + 14));
test("nanoseconds survive epoch offsets", () => {
  const data = JSON.parse(sample),
    s = data.resourceSpans[0].scopeSpans[0].spans[0];
  s.startTimeUnixNano = "1700000000000000000";
  s.endTimeUnixNano = "1700000000000000001";
  assert.equal(spans(JSON.stringify(data)).at(-1).ms, 0.000001);
});
test("duplicate span", () => {
  let d = JSON.parse(sample);
  d.resourceSpans.push(d.resourceSpans[0]);
  assert.throws(() => spans(JSON.stringify(d)));
});
test("ambiguous payments remain unresolved", () =>
  assert.equal(reconcile(...csv)[3].status, "Ambiguous"));
test("quoted and signed amounts", () => {
  const h = 'reference,currency,amount\n"a,b",USD,';
  assert.equal(
    reconcile(h + "-0.01", h + "9999999999999999")[0].delta,
    "9999999999999999.01",
  );
  assert.throws(() => reconcile(h + "1.001", h + "0"));
});
test("snapshot conditions", () => {
  assert.equal(inspect(snapshot)[2].condition, "Expired");
  assert.throws(() => inspect("{}"));
});
