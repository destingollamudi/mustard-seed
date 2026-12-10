# CLAUDE.md: MustardSeed API

The API is a multi-user backend that syncs bank and credit card transactions from SimpleFIN into Destin's own database and API. How to teach and review is in the root `CLAUDE.md`; this file holds the API's technical rules.

- Milestones: `docs/ROADMAP.md`
- Where Destin left off, and what he's learned: `docs/PROGRESS.md`
- Design notes Destin writes before milestones: `docs/design/`, named like `03-database-schema.md`
- System design study notes (concepts learned so far): `docs/system-design/`

## Stack (decided)

- Node.js (current LTS), TypeScript in strict mode, ES modules
- Express 5 (use only Express 5 docs and patterns; most online tutorials are Express 4 and outdated)
- Zod for validation (requests, environment variables, external API responses)
- PostgreSQL via the `pg` library with **raw SQL**. No ORM until milestone 11.
- Vitest for tests, Supertest for HTTP tests
- Local Postgres runs in Docker Compose

## Architecture (decided; enforce these)

Core sits in the middle; everything else plugs into it:

1. **Adapter** (`src/adapters/simplefin/`): calls SimpleFIN and converts its responses into our own types. The only place the word "SimpleFIN" may appear.
2. **Core** (`src/core/`): business logic. Stores, deduplicates, and categorizes using our own types only. Talks to the adapter only through an interface that core defines.
3. **API** (`src/api/`): Express routes. Validates input, calls core, returns JSON.
4. **Jobs** (`src/jobs/`): scheduled syncs that call core.
5. **DB** (`src/db/`): SQL queries and migrations. Called by core.

If provider-specific details leak outside the adapter, flag it in review.

### Data rules

- **Money:** integer cents (`BIGINT` in Postgres, `number` safe-integer in TS). Never floating point for money. Negative = money out, positive = money in.
- **Dedupe key:** unique on `(account_id, provider_transaction_id)`. Every write must be idempotent: syncing twice changes nothing.
- **Pending transactions:** request them (`pending=1`) and expect them to change or disappear when they post.
- **Sync window:** re-fetch the last 10 days on every sync, because pending transactions can change dates when they post. Dedupe handles the overlap.
- **SimpleFIN limits:** at most 24 requests per user per day; each request covers at most 90 days, so backfill in 90-day chunks.
- **Multi-user from day one:** every table holding user data has a `user_id`, and every query filters by it.

### Security rules

- SimpleFIN Access URLs contain credentials. Encrypt them at rest, never log them, never return them from the API.
- Secrets come from environment variables, validated with Zod at startup. Never commit `.env`.
- Use parameterized SQL only. Never build SQL with string concatenation.
- Never log full transaction data or personal details in production logs.

## Commands (run from `api/`)

Fill these in as they're created:

- Dev server: `npm run dev`
- Tests: `npm test`
- Type check: `npm run typecheck`
- Migrations: `npm run migrate`
- Local database: `docker compose up -d`
