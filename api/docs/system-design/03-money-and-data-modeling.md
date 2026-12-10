# 03. Modeling money and data

## Never use decimals for money

```
node -e "console.log(0.1 + 0.2)"   →   0.30000000000000004
```

Computers store numbers in binary, and most decimal fractions (like 0.1) can't be stored exactly, the same way 1/3 can't be written exactly in decimal. Tiny errors add up in a finance app.

**Fix: store integer cents.** $12.34 is `1234`. Whole numbers are exact.

**Sign rule:** negative = money out, positive = money in. A $4.50 coffee is `-450`; a $2,000 paycheck is `200000`.

## Convert only at the edges

```
   INTO the system          INSIDE the system         OUT to the user
 bank sends "-4.50"   →   store, add, compare    →   show "$4.50"
 (convert ONCE here)        -450 (integers only)       (convert ONCE here)
```

- **Coming in** (the adapter, Milestone 4): SimpleFIN sends strings like `"-4.50"`, `"1234.5"`, `"-0.10"`, `"7"`.
  - Parse-multiply-round is simple but routes through floating point: `1.005 * 100` gives `100.49999999999999`.
  - Text parsing (split at `"."`) is exact, but has edge cases: one cents digit, `-0`, no decimal point. These become tests in Milestone 5.
- **Going out:** the **client** formats for display (`Intl.NumberFormat` adds `$` and commas). **APIs send data; clients do presentation**, because a UK client might show `£` and the API shouldn't have to guess.

## Other data decisions

| Decision | Why |
|---|---|
| **Units in names** (`amountCents`) | `amount: 450` is ambiguous: $450 or $4.50? NASA lost the Mars Climate Orbiter (1999) to a unit mix-up between two teams. |
| **Dates as `YYYY-MM-DD`** | Unambiguous worldwide, and sorts correctly as plain text. `11/14/2026` doesn't do either. |
| **IDs as strings** | IDs are labels, not quantities. You never add them, and providers use IDs like `"TRN-8f3a..."`. |
| **Explicit types** | `Transaction` is a contract. Inference only describes whatever you happened to write. |

## Test yourself

1. Why does `amountCents: 4.5` break your money rule, and why can't a TypeScript type catch it?
2. Your API returns `-624`. Whose job is it to show "-$6.24", and why?
3. Why is `"2026-11-14"` better than `"11/14/2026"` for sorting?
