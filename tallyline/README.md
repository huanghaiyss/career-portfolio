# Tallyline

![Reconciliation results](../screenshots/tallyline-1280.png)

Open [Workbench](../Workbench.html) and select Tallyline. Supply two UTF-8 CSVs and map three distinct columns in each file. Standard headers below are selected automatically. For a quick check use this file on both sides and change 10.20 to 10.19 on the bank side. Compare ledgers shows a delta of -0.01.

```csv
reference,currency,amount
"order, East",USD,10.20
credit,EUR,-0.50
```

Fields are trimmed. References are case sensitive. Currency labels require three uppercase letters. Signed decimals allow a leading minus, up to 24 integer digits and up to two fractional digits. BigInt cents avoid floating-point errors. Use only two-decimal currency conventions. No conversion or fuzzy matching is performed.

Two maps group rows by currency and reference in expected linear time. Any duplicate on either side takes precedence over missing or mismatched status. Only unique pairs get a bank-minus-books delta. Invalid records reject the entire import. Filter by status or pending decisions. Each page contains up to 50 groups.

For INV-206, compare books records 5 and 6 against bank record 4. Enter a reason and select Investigate or Verified. Pending reopens the case. Decisions apply to the whole group and leave amounts unchanged. Export all groups before changing inputs, comparing again or navigating away. An export is a review snapshot. Record numbers count parsed nonempty CSV records with the header as number 1. Quoted fields may span physical lines. Preserve both original files for reproduction.

Run `node --test tests/review.test.js tests/models.test.js` from the root.
