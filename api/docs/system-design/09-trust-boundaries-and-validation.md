# 09. Trust boundaries and validation

## Types disappear at runtime

```
server.ts ──tsc──► "any mistakes?"  (checks your code, runs nothing)
    │
    └──strip types──► plain JavaScript ──► Node runs it  (checks nothing)
```

A TypeScript type is checked against **your code, before it runs**, and erased **when it runs**. A client's request body only arrives **at runtime**, so no type ever sees it. `{ "amountCents": "lots" }` walks straight in.

## Types describe shape, not rules

This passes the `Transaction` type:

```ts
{ id: "", date: "banana", description: "", amountCents: 4.5, pending: false }
```

- `date: "banana"`: the type says *string*. It can't say "a real `YYYY-MM-DD` date."
- `amountCents: 4.5`: the type says *number*. It can't say **integer**, and half a cent breaks the money rule.
- `id: ""`: an empty string is still a string.

**Validation** checks shape **and** rules, **at runtime**, on real data. That's Zod's job.

## Trust boundaries: where data enters from outside

A **trust boundary** is anywhere data comes from something you don't control. Validate everything that crosses one, **once, at the boundary**, and trust it after that:

| Boundary | What crosses it | When you validate it |
|---|---|---|
| Client → API | request bodies, query strings (`?limit=abc`, `-1`, `99999`) | Milestone 2 |
| Environment → app | environment variables (secrets, config), checked at startup | Milestone 2 |
| SimpleFIN → adapter | provider responses, even from an API you "trust" | Milestone 4 |
| Database → app | (usually trusted, because your own code wrote it) | — |

It's the same idea as money conversion: **check once at the edge, then the inside can rely on it.**

## Why validate a provider you trust?

APIs change, have bugs, and return error shapes you didn't expect. If SimpleFIN suddenly sends `amount: null`, you want a clear error **at the boundary**, not a corrupted balance three layers deep.

## The server owns identity (mass assignment)

A client that can set `id` (or later `userId`, `isAdmin`) can collide with or overwrite other records. Defenses in this app:
- The create schema omits `id` (`.omit({ id: true })`), and Zod **strips unknown keys** by default.
- Spread order: `{ ...data, id: uuid }` so the server's value always wins.

## Parsing vs validation

| Step | Question | Tool | Failure |
|---|---|---|---|
| Parsing | can these bytes become a JS value? | `express.json()` | broken JSON → 400 |
| Validation | is that value a valid transaction? | Zod | wrong shape → 400 |

No `Content-Type: application/json` means parsing is skipped and `req.body` is `undefined`.

## Test yourself

1. Why can't a `Transaction` type protect you from a bad request body?
2. Give two things a type can't express that validation can.
3. List this app's trust boundaries. Which one is easiest to forget?
