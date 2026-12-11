# 05. Syncing data that changes

## The problem

Pending transactions don't stay put. When a pending charge posts, at many banks:
- the **ID changes** (the posted version is a brand-new record),
- the **date shifts** to the posting date,
- the **amount changes** (a $50 restaurant hold becomes $58 with the tip),
- or it **disappears** (a cancelled hold).

So "look up each pending transaction by ID and check on it" breaks: it may not exist under that ID anymore.

## The approach: re-fetch a window and treat it as the truth

On **every** sync, re-fetch the last **10 days** and compare with what you stored for that window:

| Case | Action |
|---|---|
| In both the database and the fetch | update it |
| New in the fetch | insert it |
| A pending transaction in the database but **not** in the fetch | ? (open question, below) |

**Dedupe** makes re-fetching safe: a unique key on `(account_id, provider_transaction_id)` means inserting the same transaction twice changes nothing. Syncing twice must change nothing; that property is called **idempotency**.

It's cheap, too: one request covers the whole window (see note 04).

## Open questions (for the Milestone 6 design note)

1. A pending transaction is missing from the latest fetch. Did it **post under a new ID**, or was it **cancelled**? Can you tell, and does it matter?
2. The sync crashes halfway through saving. What state is the database in, and what happens on the next run?
3. Two syncs for the same user run at the same time. What could go wrong?
4. Manual transactions (cash spending added by the user with `POST /transactions`) have no provider. What goes in `provider_transaction_id` for them, and does the dedupe key still work? (For the Milestone 3 schema design note.)

## Test yourself

1. Why does tracking individual pending transactions by ID fail?
2. Why 10 days and not 1?
3. What does "idempotent" mean, and which database feature gives it to you here?
