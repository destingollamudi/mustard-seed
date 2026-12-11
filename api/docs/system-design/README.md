# System design notes

Study notes for review: the system design ideas that have come up while building the API, explained with examples from this app. Each note ends with questions to test yourself.

These are different from `../design/`. Those are the design notes **you** write before a milestone (Problem, Options, Trade-offs, Decision). These are reference notes on concepts.

| # | Note | One-line summary | Learned in |
|---|---|---|---|
| 01 | [Decoupling with adapters](01-decoupling-adapter-pattern.md) | Translate the provider's data into your own shape at one boundary, so the provider can be swapped | M0 |
| 02 | [Layered architecture](02-layered-architecture.md) | Core in the middle; everything depends on core, core depends on nothing | M2 |
| 03 | [Modeling money and data](03-money-and-data-modeling.md) | Integer cents, convert only at the edges, units in names, APIs send data and clients present it | M0 |
| 04 | [Rate limits and batching](04-rate-limits-and-batching.md) | Limits count requests, not records, so ask for a lot per request | M0 |
| 05 | [Syncing changing data](05-syncing-pending-transactions.md) | Pending transactions change ID, date or amount, or vanish; re-fetch a window and treat it as truth | M0 |
| 06 | [Large responses, filtering and pagination](06-large-responses-and-pagination.md) | Big responses hurt everyone; filter and paginate, and use cursors, not page numbers | M0 |
| 07 | [Errors and status codes](07-errors-and-status-codes.md) | Status codes tell the client what to do next; hide internals; request IDs link users to logs | M0–M1 |
| 08 | [Logging](08-logging.md) | Never log secrets or personal data; keep slow work out of the request path | M1 |
| 09 | [Trust boundaries and validation](09-trust-boundaries-and-validation.md) | Types vanish at runtime; validate everything that enters from outside | M2 |
| 10 | [Frameworks and dependencies](10-frameworks-and-dependencies.md) | Frameworks do plumbing, your code owns meaning; know which dependencies you're coupled to | M1 |
| 11 | [How HTTP travels](11-how-http-travels.md) | Bodies arrive in chunks; TCP orders bytes; TLS is its own layer; HTTP/3 uses QUIC to avoid head-of-line blocking | M2 |
| 12 | [Encryption in transit and at rest](12-encryption-in-transit-and-at-rest.md) | TLS protects data traveling; encrypt stored secrets with a separate key; hash what you never need back | M2 |

New notes get added here as new concepts come up.

## Companion book

*Designing Data-Intensive Applications*, 2nd edition (Kleppmann & Riccomini). It goes much deeper on the data side of these ideas. Topics that line up with this project, roughly in the order you'll hit them:

| Book topic | Matches | When |
|---|---|---|
| Nonfunctional requirements: response time, percentiles, reliability | your logger's `duration`; why one slow request matters | now |
| Data models and query languages | `Transaction`, relational tables | Milestone 3 |
| Transactions (atomicity, isolation) | "the sync crashes halfway" and "two syncs at once" (note 05) | Milestones 3 and 6 |
| Encoding and evolution | changing your API without breaking clients | Milestone 9 |
| Stream processing (change data capture) | "give me what changed since my cursor" (note 06) | Milestone 9 |

Read one section when its milestone comes up, not cover to cover. Use the book's table of contents to find them.
