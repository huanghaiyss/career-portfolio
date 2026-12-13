# Tallyline

![Reconciliation results](../screenshots/tallyline-1280.png)

Open [Workbench](../Workbench.html) and select Tallyline. Supply two UTF-8 CSVs with the exact header below. For a quick check use this file on both sides and change 10.20 to 10.19 on the bank side. Analyze shows a delta of -0.01.

```csv
reference,currency,amount
"order, East",USD,10.20
credit,EUR,-0.50
```

Fields are trimmed. References are case sensitive. Currency labels require three uppercase letters. Signed decimals allow a leading minus, up to 24 integer digits and up to two fractional digits. BigInt cents avoid floating-point errors. Use only two-decimal currency conventions. No conversion or fuzzy matching is performed.

Two maps group rows by currency and reference in expected linear time. Any duplicate on either side takes precedence over missing or mismatched status. Only unique pairs get a bank-minus-books delta. Invalid records reject the entire import. Filter by status or search the results, then export CSV. The table displays the first 500 filtered rows. Test with `node --test tests/models.test.js`.
