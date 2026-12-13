import Papa from "papaparse";
function ledger(text) {
  const { data, errors } = Papa.parse(text.trim(), {
    delimiter: ",",
    skipEmptyLines: "greedy",
  });
  if (
    errors.length ||
    data.shift()?.join(",") !== "reference,currency,amount" ||
    !data.length
  )
    throw Error("Use reference,currency,amount and at least one row");
  const groups = new Map();
  data.forEach((row, i) => {
    const [ref, code, value] = row.map((s) => s.trim());
    if (
      row.length !== 3 ||
      !ref ||
      !/^[A-Z]{3}$/.test(code) ||
      !/^-?\d{1,24}(\.\d{1,2})?$/.test(value)
    )
      throw Error("Invalid record " + (i + 2));
    const [whole, fraction = ""] = value.split(".");
    const cents = BigInt(whole + fraction.padEnd(2, "0"));
    const key = code + ":" + ref;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(cents);
  });
  return groups;
}
function money(n) {
  return (
    (n < 0n ? "-" : "") +
    (n < 0n ? -n : n).toString().padStart(3, "0").replace(/(..)$/, ".$1")
  );
}
export function reconcile(left, right) {
  const a = ledger(left),
    b = ledger(right);
  return Array.from(new Set([...a.keys(), ...b.keys()]), (key) => {
    const x = a.get(key) ?? [],
      y = b.get(key) ?? [];
    const status =
      x.length > 1 || y.length > 1
        ? "Ambiguous"
        : !x.length
          ? "Bank only"
          : !y.length
            ? "Books only"
            : x[0] === y[0]
              ? "Matched"
              : "Mismatch";
    return {
      reference: key.slice(4),
      currency: key.slice(0, 3),
      books: x.map(money).join(" / "),
      bank: y.map(money).join(" / "),
      delta: x.length === 1 && y.length === 1 ? money(y[0] - x[0]) : "",
      status,
    };
  });
}
export const sample = [
  "reference,currency,amount\nINV-203,USD,145.50\nINV-204,USD,360\nINV-205,EUR,-42\nINV-206,EUR,90\nINV-206,EUR,90\nINV-207,USD,34",
  "reference,currency,amount\nINV-203,USD,145.50\nINV-204,USD,350\nINV-206,EUR,90\nINV-207,USD,34\nINV-208,USD,75",
];
