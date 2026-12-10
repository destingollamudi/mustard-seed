# 02. Layered architecture

## The problem

If every file can import every other file, a change anywhere can break anything, and you can't swap out a piece (Express, Postgres, SimpleFIN) without touching everything.

## The idea: core in the middle, arrows point in

```
                    ┌──────────────────────────┐
  api/      ──────► │                          │ ◄────── jobs/
  Express routes    │          core/           │         scheduled syncs
  (talk to clients) │  what a Transaction IS,  │         (no client involved)
                    │  the money rules,        │
                    │  dedupe, categorizing    │
                    └──────────────────────────┘
                        │                  │
                        ▼                  ▼
                      db/              adapters/simplefin/
                      SQL queries      talks to SimpleFIN,
                      (Postgres)       translates its shape
```

| Layer | Its one job | Knows about |
|---|---|---|
| **core** | the app's own concepts and rules | nothing else; it's the center |
| **api** | HTTP in, HTTP out | Express, plus core |
| **jobs** | run syncs on a schedule | core |
| **db** | storage | Postgres, plus core's types |
| **adapter** | talk to one provider | SimpleFIN, plus core's types |

**The rule: core imports from nobody.** Everything else depends on core. Delete Express, Postgres or SimpleFIN, and core doesn't change.

How core uses the adapter without importing it: core **defines an interface** ("something that can fetch transactions for a user"), and the SimpleFIN adapter **implements** it. Core only knows the interface. You'll design this in the Milestone 4 design note.

## Where types live

By **owner**, not in a shared `types/` folder:
- `Transaction` is the app's own concept, so it lives in `src/core/`.
- `SimpleFinTransaction` is SimpleFIN's raw shape, so it lives in `src/adapters/simplefin/`.

A shared `types/` folder turns into a junk drawer where nothing says who owns what. Putting types in their owner layer makes the boundaries visible.

## Keep scale realistic

This is about **organizing code inside one app**, not splitting it into separate services. One API plus one Postgres database handles thousands of users. Microservices, message brokers and load balancers are for problems this app doesn't have.

When `core/` gets big, split it **by feature** (`core/transactions/`, `core/accounts/`) rather than by kind of file.

## Test yourself

1. Why should core never import Express?
2. Why should core define the provider interface, rather than the adapter defining it and core importing it?
3. A route needs to dedupe transactions. Where does the dedupe logic go, and why not in the route?
