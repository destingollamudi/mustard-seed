# 06. Large responses, filtering and pagination

## The problem

`GET /transactions` returns **everything**. A real user with 5 years of history has about 10,000 transactions.

## Where the cost actually is

**The database is the smallest part.** Postgres reads 10,000 indexed rows in milliseconds. The expensive parts come after:

```
DB query       → ~ms            fast with an index
JSON.stringify → blocks Node    ← the hidden cost
network        → ~1.5 MB        10,000 × ~150 bytes, slow on a phone
client         → parse, hold in memory, render 10,000 rows
```

**The hidden cost:** Node runs your JavaScript on **one thread**. While it stringifies 10,000 objects, it can't do anything else, so **every other user's request waits**. Node is fast at *waiting* (network, database), not at heavy computation.

It's also repeated every time the app opens, even though only a few transactions are new.

## Two ways to ask for less

| Technique | Meaning | Example |
|---|---|---|
| **Filtering** | a subset that meets a condition | `?from=2026-11-01&to=2026-11-07` |
| **Pagination** | the results in chunks | `?limit=50`, then "the next 50" |

They combine: "November, 50 at a time." Both go in the **query string**. Query values always arrive as **strings** (`?limit=2` gives `"2"`), so they need validation.

## Page numbers vs cursors

**Page numbers** (`?page=2` = rows 51–100) point at **positions**, and positions move when data changes:

```
User loads page 1 (rows 1–50: ... X Y Z)
3 new transactions sync in → everything shifts down 3
User loads page 2 → starts with X Y Z again   ← duplicates
```

If a pending transaction disappears, everything shifts *up* instead, and a row is **skipped** without the user ever seeing it.

**Cursors** point at a **row**: "give me 50 transactions **older than transaction Z**." Z doesn't move when new data arrives. Infinite scroll in most apps works this way.

## Where it shows up

Milestone 9 (`09-api-contract.md`): cursor-based `GET /v1/transactions` that returns only what changed since the last cursor (added, modified, removed).

## Would threads fix it? (Go and others)

Threads only fix the **CPU** part. A huge response also costs memory, bandwidth and database work, which every language shares.

| Cost | Node (one thread) | Go (many threads) |
|---|---|---|
| CPU (encoding JSON) | blocks every request | uses one core; others keep going |
| Memory | shared heap | shared heap |
| Bandwidth, DB work | finite | finite |

One huge request: Go copes, Node freezes. Fifty huge requests at once: Go runs out of memory and the OS kills the process, so everyone is down anyway. Limits and pagination are the fix in every language. Node's extra tools for CPU-heavy work: `worker_threads`, several processes (one per core), streaming responses.

Go deeper (DDIA): response time and percentiles (tail latency), in the chapter on nonfunctional requirements.

## Test yourself

1. Why is `JSON.stringify` on a huge array a problem for *other* users?
2. What's the difference between filtering and pagination?
3. Explain the duplicate and skipped-row problems with page numbers, and how a cursor avoids them.
4. Why doesn't switching to a multi-threaded language like Go remove the need for a `limit`?

## Open questions

- ~~(Lesson 2.3) Who should own `default(20)` and `max(100)`?~~ **Answered:** the server owns the range and the default; the client only chooses within it. Client-side checks are politeness, not enforcement (`curl` skips them). Whoever pays the cost sets the limit: a huge `limit` costs the client nothing but costs the server memory and event-loop time, which every other user waits on.
- (Lesson 2.3) With only `?limit`, a client gets the first N transactions. What would a response need to include so a client can fetch the next page? (Milestone 9.)
