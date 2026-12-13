import Papa from "papaparse";
import { reconcile } from "./model.js";
export const fields = ["reference", "currency", "amount"];
export function parse(text) {
  const { data, errors } = Papa.parse(text.trim(), {
    delimiter: ",",
    skipEmptyLines: "greedy",
  });
  const header = data.shift();
  if (
    errors.length ||
    !header ||
    header.length < 3 ||
    !data.length ||
    data.some((r) => r.length !== header.length)
  )
    throw Error("Expected a header and consistent CSV records");
  return { header, data };
}
export function review(inputs, maps) {
  const sources = inputs.map(({ data, header }, i) => {
    const indices = maps[i];
    if (
      indices.length !== 3 ||
      new Set(indices).size !== 3 ||
      indices.some((n) => !Number.isInteger(n) || header[n] === undefined)
    )
      throw Error("Choose three distinct columns per file");
    return data.map((row) => indices.map((n) => row[n].trim()));
  });
  const records = sources.map((rows) => {
    const index = new Map();
    rows.forEach(([ref, code], i) => {
      const key = code + ":" + ref;
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(i + 2);
    });
    return index;
  });
  return reconcile(
    ...sources.map((rows) => Papa.unparse([fields, ...rows])),
  ).map((r) => {
    const [bookRows, bankRows] = records.map((index) =>
      (index.get(r.currency + ":" + r.reference) || []).join(", "),
    );
    return {
      ...r,
      bookRows,
      bankRows,
      decision: r.status === "Matched" ? "Automatic" : "Pending",
      note: "",
    };
  });
}
export function decide(row, decision, note) {
  if (
    !["Verified", "Investigate", "Pending"].includes(decision) ||
    (!note.trim() && decision !== "Pending")
  )
    throw Error("Add a review note first");
  Object.assign(row, { decision, note: note.trim() });
}
