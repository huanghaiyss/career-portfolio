import test from "node:test";
import assert from "node:assert/strict";
import { parse, review, decide } from "../tallyline/review.js";
const books = parse('total,id,unit,extra\n90,"A,B",EUR,x\n90,"A,B",EUR,y');
const bank = parse('ref,ccy,value\n"A,B",EUR,90');
test("mapping retains both candidate records and preserves the original finding", () => {
  const [item] = review(
    [books, bank],
    [
      [1, 2, 0],
      [0, 1, 2],
    ],
  );
  assert.equal(item.bookRows, "2, 3");
  assert.throws(() => decide(item, "Verified", " "));
  decide(item, "Investigate", "Duplicate");
  assert.equal(item.status, "Ambiguous");
  assert.equal(item.decision, "Investigate");
});
test("reject ragged input and repeated field selections", () => {
  assert.throws(() => parse("a,b,c\nx,y"));
  assert.throws(() =>
    review(
      [books, bank],
      [
        [1, 1, 0],
        [0, 1, 2],
      ],
    ),
  );
});
