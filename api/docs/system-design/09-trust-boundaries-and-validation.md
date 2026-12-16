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

## Query strings are text; JSON has types

```
URL:   /transactions?limit=5        → req.query.limit is "5"  (string, always)
JSON:  {"amountCents": -450}        → req.body.amountCents is -450 (number)
       {"amountCents": "-450"}      → a string: a client bug, so reject it
```

A URL has no types, so every query value arrives as a string (or an array, for `?limit=1&limit=2`) and **must** be converted. JSON can tell `5` from `"5"`, so body fields must **not** be coerced: a wrong type there is a client bug that deserves a 400.

## Be strict in what you accept

`z.coerce.number()` calls JavaScript's `Number()`, which quietly accepts `"0x5"` (5), `"1e1"` (10) and `""` (0). Whatever your API accepts, some client will eventually depend on (**Hyrum's law**). Loosening a rule later is easy; tightening it breaks those clients. So for `?limit`, check the text first (`/^\d+$/`), then convert, then apply the number rules:

```
string ──regex: digits only──► transform(Number) ──pipe──► int, 1..100 ──► default 20 if missing
```

## Config: fail fast at startup

Environment variables cross a trust boundary too: all strings, maybe missing. Check them **once, before the server starts**, and exit with code `1` if any is wrong.

| | Bad request body | Bad config |
|---|---|---|
| Whose mistake? | one client | whoever deployed the server |
| Who is affected? | that one request | **every** request |
| Response | `400`, keep serving others | log the problem, `process.exit(1)` |

Exit code `1` matters: code `0` means "success", so a deploy tool would think a broken start went fine. Validation can't catch everything, though: it proves `PORT=5000` is a valid port, not that the port is **free** (macOS AirPlay already uses 5000, so `listen` fails with `EADDRINUSE`). Some errors only show up when you actually try.

## Test yourself

1. Why can't a `Transaction` type protect you from a bad request body?
2. Give two things a type can't express that validation can.
3. List this app's trust boundaries. Which one is easiest to forget?
4. Why does `?limit` need converting from a string while `amountCents` in a JSON body must not be?
5. What does `Number("")` return, and why does that make `z.coerce.number()` risky for query params?
6. Why does bad config exit the process while a bad body gets a 400? (Hint: not "no port, no process". What if `PORT` is fine but `DATABASE_URL` is broken?)
7. Why must a failed startup exit with code `1`, not `0`?

## Open questions

- (Lesson 2.3b) Should a server with a missing `DATABASE_URL` refuse to start, or start and report "unhealthy"? What does each do to a deploy that rolls out a broken config?
