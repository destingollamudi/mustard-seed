# Progress

## Current milestone: 3 (PostgreSQL with raw SQL)

Next step: clean up `.env.example` to just `PORT=3000`, then commit Lesson 2.3b plus note 06. Then start Milestone 3 (check the roadmap for whether it needs a design note first).

### Milestone 2: TypeScript and validation (finished 2026-12-15)
- **2.1 (done 2026-12-08)** Converted to `server.ts`. TypeScript 7 with `tsconfig.json` (strict, `noEmit`; Node 24 strips types and runs `.ts` directly; no ts-node or tsx). Scripts: `npm run dev`, `npm run typecheck`. Typed the error handler (`err: unknown`, Express `Request`/`Response`/`NextFunction`). Added a `Transaction` type on the sample data.
- **2.2 (done 2026-12-10)** `POST /transactions` validated with Zod: `TransactionSchema` → `type Transaction = z.infer<...>`, `CreateTransactionSchema = .omit({ id: true })`, `safeParse`. 400 with a slim `{ field, message }` list (via `.map`); 201 with a server-generated `crypto.randomUUID()`. Error handler now uses a type predicate `isClientError(err): err is Error & { status: number; expose: boolean }` so broken JSON returns **400** with its message, while real bugs stay a generic **500** (details only in the log).
- **2.3a (done 2026-12-14)** `GET /transactions?limit` validated with Zod: string → `regex(/^\d+$/)` → `transform(Number)` → `pipe(int, min 1, max 100)` → `default(20)`, with readable messages. Replaced the first version (`z.coerce.number()`), which accepted `0x5`, `1e1` and `""`. Shared `sendValidationError(res, error)` for both 400s. Refactored all handlers to early returns. Commits `e828c31`, `6d813f1`.
- **2.3b (done 2026-12-15)** Env vars validated with Zod at startup: `process.loadEnvFile('.env')` (built-in, no `dotenv`), `EnvSchema = z.object({ PORT: coerce int 1..65535, default 3000 })`, `safeParse(process.env)`, exit `1` on failure, `listen(result.data.PORT)`. Bugs found and fixed along the way: passed `process.env.PORT` (a string) to an object schema, so every port failed; used the raw `process.env.PORT` instead of `result.data`; failure exited with code 0.
- **Milestone 2 checkpoint (passed 2026-12-15):** types vanish at runtime, so request data needs runtime validation; floats can't store decimal cents exactly, so money is integer cents.

---

## Done

### Milestone 0: A server with no framework (finished 2026-11-18)
- `api/server.js` with only `node:http`: `GET /health`, `GET /transactions`, JSON 404 catch-all.
- Transaction shape decided: `id` (string), `date` (`YYYY-MM-DD`), `description`, `amountCents` (integer, negative = money out), `pending`.
- Repo at the root with `.gitignore`; `@types/node@24` plus JSDoc for IntelliSense.

### Milestone 1: Express 5 (finished 2026-11-28)
- **1.1** Rebuilt the server in Express 5.3 (`app.get`, `res.json`, `app.listen`).
- **1.2** Request-logger middleware (`res.on('finish')`, prints method, path, status, duration) and a JSON 404 middleware.
- **1.3** Error-handling middleware (4 params), logs with `console.error`, returns a generic JSON 500. Proved that sync (`/boom`) and async (`/boom-async`) errors both reach it.
- Sample data expanded to 86 transactions (useful for filtering and pagination later).

---

## Concepts learned

### HTTP and Node
- HTTP is plain text: a first line (request line or status line), headers, a blank line, a body. Did it by hand with `nc`.
- `req` is read, `res` is written, and `end()` sends. Every request gets exactly one response (zero means it hangs; two throws `ERR_HTTP_HEADERS_SENT`).
- Status codes: 2xx success, 4xx the client's fault (don't retry), 5xx the server's fault (retry later).
- Callbacks: you hand Node a function and Node calls it later. Line order isn't timing order.
- Events: `emit` fires and `on` listens. `createServer` subscribes to `'request'`; `res` fires `'finish'`.
- Closures: a callback remembers variables from where it was created (`start` in the logger).
- Node runs JavaScript on one thread: it's fast at waiting (network, database) but heavy computation (a huge `JSON.stringify`) blocks every request.
- Types power IntelliSense: plain JavaScript needs `@types/*` plus JSDoc.
- A running program is a copy in memory. Edits need a restart (`node --watch`).

### Express
- Express wraps `node:http`; `app` is just a request handler, and `req`/`res` are the same Node objects with extras.
- Express does the plumbing (routing, `res.json`, `req.query`, a default 404, `ETag`); your code supplies the meaning (e.g. what `limit` does).
- Convert data exactly once: `res.json` already stringifies, so stringifying first double-encodes.
- `res.statusCode` is a property; `res.status()` is a chainable method.
- Middleware is one ordered list (routes included). Each function either responds or calls `next()`. A 404 goes last.
- Two lanes: a throw or `next(err)` skips to the error handlers. Express recognizes an error handler by **4 parameters**.
- Express 5 catches rejected promises from async routes and passes them to `next(err)`. Express 4 ignored them, so the request hung or Node crashed.

### Validation (Zod)
- The schema is a real JS object, so it exists at runtime; `z.infer` is a type, erased at runtime. One source of truth, so the type can't drift from the rules.
- Input shape vs stored shape: the client sends a transaction without `id` (`.omit`); the server adds it.
- Zod strips unknown keys by default (a client-sent `id` is dropped). Spread order matters: later keys win, so put fields you must control **after** the spread.
- The server owns identity (`id`, later `userId`): clients must not choose them (mass assignment).
- Send clients only what they need (`field`, `message`), not Zod internals.
- Parsing (`express.json()`: bytes → JS value) vs validation (Zod: is the value correct?).
- Query values are always strings (a URL has no types); JSON keeps types. So convert `?limit`, but never coerce body fields: a string `"-450"` for `amountCents` is a client bug → 400. (Note 09)
- `z.coerce.number()` is `Number()` underneath: `""` → 0, `"0x5"` → 5, `"1e1"` → 10. Check the text first (regex), then convert, then `pipe` into number rules.
- Be strict in what you accept: clients come to depend on whatever you allow (Hyrum's law).

### Code style and git
- Early return: handle the error case, `return`, and let the happy path sit unindented below. Guards stay flat as checks pile up.
- One concern per commit: stage specific files (`git add <file>`) or chunks (`git add -p`), not `git add .`.
- Run it, don't just type-check it: `/^d+$/` (missing `\`) passed `tsc` but rejected every valid limit. Types can't see what a regex means.

### Async
- A promise is a value that arrives later (resolved or rejected). `async` functions return promises; `await` pauses only that function, and turns a rejection into a throw.

### TypeScript
- Types are checked before running (`tsc`) and **erased** when running (Node strips them). Types can't protect against runtime data such as request bodies.
- Types describe shape, not rules: they can't say "integer", "a valid date" or "not empty". That's validation's job (Zod).
- Inference describes what you wrote; an explicit type is a contract that catches mistakes.
- `unknown` is the honest type for something you know nothing about (like a thrown error), and forces a check. `any` turns checking off.
- Name collisions: Node has global `Request`/`Response` (from `fetch`). Import Express's with `import type`. When an error makes no sense, hover and ask "which X is this?"
- Reading errors: `file(line,col): error TSxxxx: message`. "No overload matches" means none of a function's call signatures fit what you passed.
- Narrowing: `typeof x === "object"`, `x !== null`, `"key" in x`, `instanceof Error` each prove more about an `unknown`.
- A function returning `boolean` loses the narrowing; a **type predicate** (`err is Shape`) keeps it. TypeScript trusts the predicate, so check every field you promise.
- `A & B` = has everything from both (intersection); `A | B` = one or the other (union).
- Built-in types like `Error` are TypeScript's descriptions of JS built-ins, from the ECMAScript spec. JS itself has no types.
- `tsconfig.json` holds the checker's settings; `package.json` scripts are named shortcuts for commands.

### Layers (from `api/CLAUDE.md`)
- Core owns the app's own types (`Transaction`) and business logic, and imports from no other layer. API, jobs, adapter and db depend on core, never the reverse.
- The adapter keeps its own raw provider type (e.g. SimpleFIN's) and translates it into `Transaction`.

### Data and money
- Floats are wrong for money (`0.1 + 0.2`). Store integer cents and convert only at the edges: once on the way in, once for display.
- Put units in names (`amountCents`).
- APIs send data; clients do presentation (formatting `$6.24`).

### System design
- **Adapter pattern / anti-corruption layer:** the provider's shape goes through a translator into our shape. Only the adapter knows "SimpleFIN"; swapping providers means writing a new adapter.
- Rate limits count requests, not records (batching): one SimpleFIN call returns all transactions in a date range.
- Big responses are costly in serialization, network and client memory. Filtering (`?from=&to=`) vs pagination (`?limit=`).
- Page numbers point at positions (duplicates or skipped rows when data changes); cursors point at rows.
- Logs must never contain credentials, tokens, request bodies or financial details. Log `req.path`, not the full URL.
- Keep slow or unreliable work (like shipping logs) out of the request path.
- 500 responses: log details on the server, send a generic message to the client.
- Errors have two audiences: the client gets a safe message, the log gets the details. Client errors (4xx, `expose: true`) may show their message; server errors never do. Don't dump stack traces for 4xx (noise).
- Request bodies arrive in chunks (`data` events, then `end`). TCP keeps them in order; `express.json()` waits for all of them. HTTP/1.1 and 2 run on TCP; HTTP/3 on QUIC/UDP, avoiding head-of-line blocking. TLS is its own layer. (Note 11)
- Encryption in transit (TLS) vs at rest (stored secrets, key kept separately). Encrypt what you need back (Access URLs); hash what you only check (passwords). (Note 12)

---

## Revisit
- **Why bad config exits but a bad body gets a 400** (teach-back answer was "no port, no process"). The real reason: bad config breaks *every* request and only the operator can fix it; a bad body is one client's mistake, and other requests are fine. It would exit even if `PORT` were fine and `DATABASE_URL` were broken.
- Floats: not "inaccurate" in general. Binary can't represent decimal fractions like `0.1` exactly, so sums drift (`0.1 + 0.2 = 0.30000000000000004`). Integers are exact up to `Number.MAX_SAFE_INTEGER`.
- Runtime validation is **schema validation** (Zod); a regex is just one tool inside it.
- HTTP message parts: the **first line** comes before the headers.
- `req.url` includes the query string (raw Node); Express splits it into `req.path` and `req.query`.
- 405 vs 404: a route that exists but doesn't accept the method. Express still returns 404 by default.
- Error handlers are detected by **parameter count (4)**, not the name `err`. Don't remove the unused `next`.
- Express 4 vs 5 async difference (Express 4 hung or crashed on async errors).
- Middleware runs on every request in registration order, even when no route matches.
- Request IDs for matching errors to logs (timestamps aren't unique enough).
- Query values are always strings (`?limit=2` gives `"2"`).

- Type names are singular (`Transaction`); `[]` supplies the plural.
- `curl -d` sends `Content-Type: application/x-www-form-urlencoded` by default, so `express.json()` skips it. Add `-H "Content-Type: application/json"`.
- Why the server generates IDs: not just uniqueness, mainly **trust**.
- `express.json()` collects **body** chunks (not headers), only for `Content-Type: application/json`.
- Regex: a plain letter matches itself (`d`); `\d` is the digit class. Same backslash idea as `\n` in a string.
- Where types live: by **owner layer** (`src/core/`), not a shared `types/` junk drawer.

## Parked for later milestones
- When the server grows past one file: move to `src/` with the layer folders, and `Transaction` into `src/core/`.
- Milestone 2/9: body size limits (`express.json({ limit })`, default 100kb). What stops a 10 GB body?
- Milestone 6: a pending transaction missing from the 10-day re-fetch. Did it post under a new ID, or was it cancelled?
- Milestone 6: sync frequency vs the 24 requests per user per day limit.
- Milestone 3 (when `DATABASE_URL` arrives): print Zod's issues (`z.prettifyError`, `console.error`) instead of the hardcoded PORT message; move the env check to right after the imports, before the DB connects; `loadEnvFile('.env')` throws if there's no file (real servers set variables directly), so look at `node --env-file-if-exists`.
- Milestone 8: disable the `X-Powered-By` header.
- Milestone 9: cursor pagination and filtering; consistent error format with request IDs.
