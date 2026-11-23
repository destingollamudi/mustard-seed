# Progress

## Current milestone: 1 (Express 5)

Next step: Lesson 1.1, rebuild the Milestone 0 server in Express 5.

## Done

### Milestone 0: A server with no framework (finished 2026-11-18)
- `api/server.js`: `GET /health`, `GET /transactions` (3 fake transactions), JSON 404 catch-all, using only `node:http`.
- Transaction shape decided: `id` (string), `date` (`YYYY-MM-DD`), `description`, `amountCents` (integer, negative = money out), `pending`.
- Repo set up at the root with `.gitignore`; `@types/node@24` plus JSDoc for IntelliSense.

## Concepts that clicked
- HTTP is plain text (did it by hand with `nc`); `req` is read, `res` is written, `end()` sends.
- Callbacks: Node calls your function later (`createServer`, the `listen` callback). Line order isn't timing order.
- Events: `emit` fires and `on` listens; `createServer` subscribes to `'request'`.
- Every request needs exactly one response, so routing needs a catch-all.
- Floats are wrong for money; store cents and convert only at the edges.
- The adapter pattern keeps us decoupled from SimpleFIN: the provider's shape goes through a translator into our shape.
- One SimpleFIN request returns all transactions in a date range (rate limits count requests, not records).
- Page numbers point at positions (duplicates or skipped rows when data changes); cursors point at rows.

## Revisit
- HTTP message parts: the **first line** (request line: method, path, version; status line: version, code, reason) comes before the headers.
- `req.url` includes the query string, so `/transactions?limit=2` doesn't match `"/transactions"`.
- 405 vs 404: a route that exists but doesn't accept the method.

## Parked for later milestones
- Milestone 6: a pending transaction that's missing from the 10-day re-fetch. Did it post under a new ID, or was it cancelled?
- Milestone 6: sync frequency vs the 24 requests per user per day limit.
- Milestone 9: cursor pagination and filtering (`?from=&to=`).
