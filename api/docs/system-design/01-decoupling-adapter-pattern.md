# 01. Decoupling with adapters

## The problem

Your app gets transactions from SimpleFIN. If SimpleFIN's data format spreads through your code (your database columns, your API responses, your frontend), then the day SimpleFIN changes or shuts down, **everything** has to change.

Providers describe the same thing differently. The same $4.50 coffee:

```
SimpleFIN:  { "id": "...",             "posted": 1731542400,  "amount": "-4.50", "description": "STARBUCKS" }
Plaid:      { "transaction_id": "...", "date": "2026-11-14",  "amount": 4.5,     "name": "STARBUCKS" }
```

- The ID has a different field name.
- The date is a Unix timestamp in one and a date string in the other.
- The amount is a string in one and a number in the other.
- **The sign is flipped:** Plaid uses positive for money *leaving* the account.

## The idea: your own model, plus a translator

```
 provider's shape        translator            YOUR shape            rest of the app
 { amount: "-4.50" }  →  (the adapter)   →   { amountCents: -450 } → db, routes, jobs, frontend
                         one per provider                            only ever see YOUR shape
```

1. **Your data model:** you decide what a `Transaction` is, with names and units that make sense to you.
2. **An adapter per provider:** a small module that takes the provider's shape and returns yours. It's the only code that knows the provider exists.
3. **Everything else** only touches your shape.

This is the **adapter pattern**. The broader idea is an **anti-corruption layer**: it stops another system's design decisions (like Plaid's flipped sign) from leaking into yours. Without it, `if (provider === 'plaid') amount = -amount` ends up scattered everywhere.

## In this app

- Your model: `{ id, date, description, amountCents, pending }`, decided in Milestone 0.
- The adapter: `src/adapters/simplefin/` (Milestone 4). **Rule: the word "SimpleFIN" never appears outside that folder.** If it does, that's a leak.
- The adapter has its **own** raw type (`SimpleFinTransaction`) and validates it, because you don't control their data either.

**If SimpleFIN dies:** write a new adapter for another provider. The database, routes, sync logic and frontend don't change.

## The same idea elsewhere

`fetch` hides the raw HTTP text you typed into netcat. A database library hides which database you're on. Good design is mostly deciding **what each layer is allowed to know**.

## Test yourself

1. Which parts of the app change if you switch from SimpleFIN to Plaid? Which don't?
2. Why put the unit conversion (`"-4.50"` → `-450`) in the adapter rather than in the API route?
3. What's a "leak", and how would you spot one in code review?
