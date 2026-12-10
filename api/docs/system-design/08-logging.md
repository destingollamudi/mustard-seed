# 08. Logging

## What a log line must never contain

Logs get copied, shipped to other services, read by more people and kept for a long time. Treat them as if they'll leak.

Never log:
- **Credentials:** cookies, `Authorization` headers, tokens, and especially **SimpleFIN access URLs** (they contain bank credentials).
- **Request bodies:** passwords at login, setup tokens.
- **Full URLs with query strings:** these sometimes carry tokens. Log `req.path`, not `req.originalUrl`.
- **Personal or financial data:** transaction descriptions and amounts.

Your logger logs method, path, status and duration, which is safe.

## Keep slow work out of the request path

What if each log line were sent to a remote logging service that takes 2 seconds to respond?

- **If the logger waits** for it before continuing: **every request takes 2 seconds longer.**
- **If it sends without waiting:** users aren't delayed (Node's single thread isn't stuck while waiting on the network), but there are new risks. If the service is down, unsent logs pile up in memory, and logs get lost.

**What well-designed systems do:** the app writes to `console.log` (stdout), which is fast and local, and a **separate program** collects those lines and ships them. The app never waits on the network to log.

The general principle: **keep slow or unreliable work out of the request path.** It comes back in Milestone 6 (background jobs).

## stdout vs stderr

`console.log` goes to **stdout** (normal output), and `console.error` goes to **stderr** (errors). They look the same in your terminal, but log tools use the split to find errors and raise alerts.

## How the logger works

```
logger: record start, subscribe to 'finish', next() ──► route runs ──► res.json() sends
                                                                          │
        'finish' fires ◄──────────────────────────────────────────────────┘
        callback logs: GET /health 200 3ms   (a closure remembers `start`)
```

## Test yourself

1. Name four things that must never appear in a log line for this app.
2. Why log `req.path` instead of the full URL?
3. Why is "write to stdout and let another program ship it" better than calling a logging service from each request?
