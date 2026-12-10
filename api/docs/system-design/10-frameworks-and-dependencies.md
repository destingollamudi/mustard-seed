# 10. Frameworks and dependencies

## Frameworks do plumbing; your code owns meaning

Express is a layer over `node:http`. It took over the repetitive jobs you did by hand in Milestone 0:

| Job | By hand (Milestone 0) | Express |
|---|---|---|
| Routing | `if (req.method === ... && req.url === ...)` | `app.get(path, handler)` |
| Responses | status + header + stringify + end | `res.json(data)` |
| Query strings | broke your routing | parsed into `req.query` |
| Catch-all 404 | your `else` | built in (but HTML) |
| Starting the server | `createServer` + `listen` | `app.listen` |
| Extras | none | `ETag`, `charset` |

What it **doesn't** do is decide meaning. It parses `?limit=2`, but only your code can decide what "limit" means. Its default 404 and 500 are HTML because it doesn't know you're building a JSON API.

## Know what a framework adds without asking

- **`X-Powered-By: Express`** tells every visitor what you run, which gives attackers a head start. Disable it (Milestone 8).
- **`ETag`** is free caching: clients can ask "has this changed?"
- Defaults (HTML errors, 404 instead of 405) are choices made for you. Check them.

## Coupling: which dependencies can hurt you?

Every dependency is something you rely on. They're not all equal risks:

| | Express | SimpleFIN |
|---|---|---|
| Kind | a library inside your app | an outside service |
| Could it vanish tomorrow? | No. The code is on your machine, and an old version keeps working. | Yes. It's a service someone else runs. |
| Controls your data? | No | Yes: its format, its limits, its uptime |
| Protection | keep it in the api layer (core never imports Express) | the adapter pattern (note 01) |

**Open question (System design question #3, not answered yet):** is depending on Express the same kind of risk as depending on SimpleFIN? What would break if `core/` imported Express?

## Before adding a dependency

Ask what problem it solves, and whether the platform already solves it. Examples from this project:
- Node 24 runs `.ts` directly, so `ts-node` and `tsx` aren't needed.
- `node --watch` is built in, so `nodemon` isn't needed.
- `crypto.randomUUID()` is built in, so no UUID package is needed.

## Test yourself

1. List five jobs Express took over from you.
2. Why are Express's default 404 and 500 wrong for this API?
3. Answer the open question above.
