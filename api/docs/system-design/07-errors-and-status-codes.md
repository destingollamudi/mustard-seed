# 07. Errors and status codes

## Status codes are a contract

The first digit tells the client **what to do next**:

| Range | Meaning | What the client should do |
|---|---|---|
| 2xx | success | use the data |
| 3xx | look elsewhere | follow the redirect |
| **4xx** | **the client's fault** | fix the request; retrying the same thing won't help |
| **5xx** | **the server's fault** | retry later; someone should check the logs |

Precise codes matter:
- **404 Not Found:** this doesn't exist.
- **405 Method Not Allowed:** it exists, just not for this method (e.g. `POST /health`). Express returns 404 by default, so a correct 405 is your job.
- **400 Bad Request:** the request is malformed or invalid (Milestone 2, validation).

## Every request gets exactly one response

- **Zero** responses: the client hangs forever (a route or middleware that never responds or calls `next()`).
- **Two** responses: Node throws `ERR_HTTP_HEADERS_SENT`.

That's why routing needs a catch-all 404, and why errors need a handler.

## Centralized error handling

One error handler at the end of the middleware list catches everything: sync throws, async rejections (Express 5) and `next(err)`. One place decides what the client sees.

## Hide internals from the client

For a 500, **log the details on the server and send a generic message**:

```
Log:      Error: connection to db.internal:5432 failed for user admin
Client:   { "error": "Internal server error" }
```

`err.message` can reveal hostnames, usernames and file paths, which give an attacker a map of your system.

## Request IDs: matching a user's report to your logs

A user says, "I got an error at 3:15pm." There were 4,000 requests around then. Timestamps aren't enough: many land in the same millisecond, and the user only knows roughly when.

Fix: generate a unique ID per request (`crypto.randomUUID()`, built into Node), and put it in **both** places:

```
Log:      [req 7f3a91c2] GET /transactions 500 12ms  Error: DB is down!
Response: { "error": "Internal server error", "requestId": "7f3a91c2" }
```

The user sends you `7f3a91c2`, and you find the exact log line. Planned for Milestone 9's consistent error format.

## Client errors can explain themselves; server errors can't

Broken JSON used to return 500. But `express.json()` marks its errors with `status: 400` and `expose: true` ("safe to show"). The error handler now checks for that with a type predicate:

```
4xx + expose: true  → that status, { error: err.message }, no stack dump (it's not your bug)
anything else       → console.error(err) + generic 500
```

Two audiences: the client gets a safe message, the log gets every detail.

## Test yourself

1. Why does 404 vs 500 matter to a client?
2. Why not send `err.message` to the client for a 500?
3. How would a request ID flow from a middleware to both the log and the response?
