# Roadmap

Each milestone: one main concept, the docs to read first, what to build, how to know it's done, and checkpoint questions. Destin writes the code. Claude teaches and reviews (see `CLAUDE.md`).

Principle: **use as little magic as possible at first, and add each tool only after feeling the problem it solves.**

**Design notes:** milestones marked **Design note required** start with a half-page note in `docs/design/` (Problem, Options, Trade-offs, Decision and why), written before any code and reviewed by Claude. See `CLAUDE.md`. Each one lists the question the note must answer.

---

## Milestone 0: A server with no framework

**Concept:** what an HTTP server actually does.
**Read:** Node.js `http` module, https://nodejs.org/api/http.html
**Build:** using only Node's built-in `http` module (plain JavaScript is fine here):
- `GET /health` returns `{ "ok": true }` with status 200 and a JSON content type
- `GET /transactions` returns a hardcoded list of 3 fake transactions
- Any other route returns 404 with a JSON error

**Done when:** both routes work in the browser and with `curl`, and unknown routes return 404.
**Checkpoint questions:**
- What's in an HTTP request and response?
- What did you have to do by hand that felt repetitive?
- What is a status code, and why does 404 vs 500 matter?

---

## Milestone 1: Express 5

**Concept:** routing and middleware, the problems a framework removes.
**Read:** Express 5 API, https://expressjs.com/en/5x/api.html, and the migration guide, https://expressjs.com/en/guide/migrating-5.html (to recognize outdated Express 4 patterns)
**Build:** rebuild Milestone 0 in Express. Add:
- A request-logging middleware you write yourself
- A central error-handling middleware that returns JSON errors
- A route that throws on purpose, to prove async errors reach your error handler

**Done when:** same behavior as Milestone 0, plus logging and centralized errors.
**Checkpoint questions:**
- What is middleware, and in what order does it run?
- How does Express 5 handle a rejected promise in a route, and how was Express 4 different?

---

## Milestone 2: TypeScript and validation

**Concept:** never trust incoming data; types at compile time vs. validation at runtime.
**Read:** TypeScript Handbook, https://www.typescriptlang.org/docs/handbook/intro.html, and Zod, https://zod.dev
**Build:**
- Convert the project to TypeScript (strict mode, ES modules)
- Define our own `Transaction` type (see Data rules in `CLAUDE.md`)
- Add `POST /transactions` that validates the body with Zod and returns 400 with clear errors on bad input
- Validate environment variables with Zod at startup

**Done when:** `npm run typecheck` passes and invalid requests are rejected with useful messages.
**Checkpoint questions:**
- Why isn't a TypeScript type enough to protect you from a bad request body?
- Why do we store money as integer cents?

---

## Milestone 3: PostgreSQL with raw SQL

**Concept:** relational design, migrations, and safe queries.
**Design note required:** `03-database-schema.md`. What tables and relationships do you need, what makes a transaction unique, and how will you guarantee every query only touches one user's data?
**Read:** PostgreSQL tutorial, https://www.postgresql.org/docs/current/tutorial.html, node-postgres, https://node-postgres.com, and Docker Compose, https://docs.docker.com/compose/
**Build:**
- Run Postgres locally with Docker Compose
- Design tables: `users`, `connections`, `accounts`, `transactions` (with the dedupe unique constraint)
- Write migrations as plain numbered `.sql` files and a small script that applies them in order and records which ones ran
- Make `GET /transactions` read from the database, filtered by user

**Done when:** a fresh database can be built from migrations alone, and inserting the same transaction twice does not create a duplicate.
**Checkpoint questions:**
- What is a parameterized query, and what attack does it prevent?
- What does your unique constraint guarantee, and what does `ON CONFLICT` do?
- Why do migrations exist instead of editing tables by hand?

---

## Milestone 4: The SimpleFIN adapter

**Concept:** integrating an external API behind your own abstraction.
**Design note required:** `04-provider-adapter.md`. What interface does the rest of the app see, how do SimpleFIN's fields map to yours, and what would have to change if you swapped providers?
**Read:** SimpleFIN protocol, https://simplefin.org/protocol.html, and the Bridge developer guide, https://beta-bridge.simplefin.org/info/developers
**Build:**
- Explore the demo token with `curl` first: claim the Access URL, call `/accounts`
- An adapter module that claims a setup token and fetches `/accounts` (with `pending=1` and a start date)
- Validate SimpleFIN responses with Zod
- Convert SimpleFIN accounts and transactions into our own types, then save them through core
- Surface SimpleFIN errors (like `con.auth`) as our own error types

**Done when:** running the sync against the demo token fills your database, running it again adds nothing, and nothing outside `src/adapters/simplefin/` knows about SimpleFIN's format.
**Checkpoint questions:**
- Why validate a response from an API you trust?
- Where exactly does SimpleFIN's format stop and ours begin?

---

## Milestone 5: Testing

**Concept:** unit vs. integration tests; testing without live services.
**Read:** Vitest guide, https://vitest.dev/guide/, and Supertest, https://github.com/ladjs/supertest
**Build:**
- Unit tests for the adapter's conversion using saved JSON fixtures (Claude may create fixtures from the spec)
- Tests for money conversion edge cases (e.g. `"-0.10"`, `"1234.5"`)
- Integration tests for the API routes against a test database

**Done when:** `npm test` passes with no network access.
**Checkpoint questions:**
- What's the difference between a unit test and an integration test here?
- Why use fixtures instead of calling SimpleFIN in tests?

---

## Milestone 6: Background syncing

**Concept:** jobs, scheduling, retries, and idempotency.
**Design note required:** `06-sync-job.md`. How often does each user sync, how do you stay within 24 requests per user per day as users grow, what happens if the job crashes halfway, and what happens if two syncs run at once?
**Read:** Node.js timers, https://nodejs.org/api/timers.html (start simple before reaching for a library)
**Build:**
- A scheduled job that syncs every connected user a few times a day, staying under 24 requests per user per day
- The 10-day overlap window on every sync
- Backfill in 90-day chunks for new connections
- Retry transient failures with backoff; record auth failures so the user can be prompted to reconnect
- Track each sync run (started, finished, result) in the database

**Done when:** the job can be killed mid-run and restarted without duplicates or corruption.
**Checkpoint questions:**
- What does idempotent mean, and how does your sync achieve it?
- Which failures should be retried, and which should not?

---

## Milestone 7: Users and authentication

**Concept:** authentication (who you are) vs. authorization (what you may see).
**Design note required:** `07-authentication.md`. Sessions vs. tokens (JWT): which fits this app and why, where session data lives, and how logout and expiry work?
**Read:** OWASP Password Storage, https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html, and Session Management, https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
**Build:**
- Sign-up and login with properly hashed passwords (use a proven library; never invent crypto)
- Session-based auth with secure cookie settings
- Middleware that requires login, and every query scoped to the logged-in user
- An endpoint to add a SimpleFIN connection by pasting a setup token

**Done when:** a test proves user A cannot read user B's transactions through any endpoint.
**Checkpoint questions:**
- Why hash passwords instead of encrypting them?
- What are `HttpOnly`, `Secure`, and `SameSite` on a cookie, and why do they matter?

---

## Milestone 8: Secrets and security hardening

**Concept:** protecting sensitive data at rest and in logs.
**Design note required:** `08-secrets.md`. What data is sensitive, where does the encryption key live, how would you rotate it, and what's exposed if the database or the key leaks?
**Read:** Node.js `crypto`, https://nodejs.org/api/crypto.html
**Build:**
- Encrypt SimpleFIN Access URLs before storing them (authenticated encryption, key from an environment variable)
- Redact sensitive fields from logs
- A "delete my account" endpoint that actually removes all of a user's data

**Done when:** the database contains no readable Access URLs, and logs contain no credentials or full transaction data.
**Checkpoint questions:**
- What happens if the encryption key leaks? If the database leaks?
- Why does "authenticated" encryption matter?

---

## Milestone 9: Your public API contract

**Concept:** designing an API others (your frontend) depend on.
**Design note required:** `09-api-contract.md`. What does a cursor represent, how does a client learn about modified and removed transactions, and how will you change the API later without breaking clients?
**Build:**
- Version the API (`/v1/...`)
- Cursor-based `GET /v1/transactions` that returns only changes since the last cursor (added, modified, removed)
- `GET /v1/accounts` with balances
- Consistent error format across all endpoints
- Document the API with an OpenAPI spec

**Done when:** a client can stay in sync using only the cursor, without re-downloading everything.
**Checkpoint questions:**
- Why cursors instead of page numbers for syncing?
- What counts as a breaking change to an API?

---

## Milestone 10: Shipping

**Concept:** reproducible builds, CI, and deployment.
**Read:** Docker, https://docs.docker.com/get-started/, and GitHub Actions, https://docs.github.com/en/actions
**Build:**
- A Dockerfile for the API
- CI that runs type checks and tests on every push
- Deploy the API, the database, and the sync job to a host of your choice

**Done when:** pushing to main runs CI, and the deployed app syncs on schedule.

---

## Milestone 11 and beyond (optional)

- Try a query builder or ORM and compare it to your raw SQL
- Merchant name cleanup and categorization (a good place for statistics)
- Aspire Budget (Google Sheets) writer as a consumer of your API
- React dashboard as a second consumer
