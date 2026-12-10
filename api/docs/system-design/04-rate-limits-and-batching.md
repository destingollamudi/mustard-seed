# 04. Rate limits and batching

## The constraint

SimpleFIN allows **at most 24 requests per user per day**, and each request covers **at most 90 days** of history.

## The key insight: limits count requests, not records

One call to SimpleFIN's `/accounts` returns **all** of a user's accounts and **all** their transactions in the date range:

```
GET /accounts?start-date=<10 days ago>&pending=1      ← 1 request

response:
  Checking:     14 transactions
  Credit card:  31 transactions                        ← all of this together
  Savings:       2 transactions
```

Re-fetching the last 10 days costs **1 request**, whether it holds 5 transactions or 500. Asking about transactions one at a time is what would burn the limit.

This is **batching**. Providers rate-limit *requests* because each one has a fixed cost (a connection, authentication, a bank query), so returning lots of data per request is cheap for them. Like a grocery trip: the trip is the cost, not the number of items in the cart.

## The daily budget

| Plan | Requests per day | Left over |
|---|---|---|
| Sync once at midnight | 1 | 23 |
| Sync every 6 hours | 4 | 20 |
| Sync every 2 hours | 12 | 12 |
| New user's 1-year backfill (90 days per request) | 5, one time | the rest of the day |

The real trade-off: **how fresh the data is** vs **how much margin you keep** for retries and backfills.

## Where it shows up

Milestone 6 (background syncing) and its design note, `06-sync-job.md`: how often each user syncs, and how to stay under the limit as users grow.

## Test yourself

1. Why is re-fetching 10 days of transactions nearly free against the limit?
2. A sync fails halfway and you retry three times. What did that cost you, and why keep margin?
3. A new user wants 2 years of history. How many requests is that?
