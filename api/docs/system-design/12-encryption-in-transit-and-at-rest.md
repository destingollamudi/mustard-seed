# 12. Encryption in transit, at rest, and hashing

## Two places data needs protecting

```
  user's phone ══TLS══▶ your API ──▶ Postgres
   IN TRANSIT                         AT REST
   (while traveling)                  (while stored)
```

You need both. TLS stops protecting data the moment it arrives.

## In transit: TLS

TLS solves two problems:
1. **Eavesdropping**, solved by **encryption**. Through **key exchange**, both sides compute the same secret key without ever sending it.
2. **Impersonation**, solved by **certificates**. The server proves who it is with a certificate signed by a Certificate Authority your OS already trusts (root → intermediate → site).

The handshake also picks the HTTP version (ALPN: "I'd like h2").

**You don't implement TLS.** Libraries (OpenSSL) do. In production the host or proxy terminates TLS with auto-renewing certificates (Let's Encrypt). Local dev uses plain `http://localhost`. Rule: **never write your own crypto.**

## At rest: encrypting stored secrets

Encryption at rest protects against a database that leaks: a stolen backup, a DB exposed to the internet, SQL injection, a nosy insider.

It **only works if the key is stored separately** from the data (an env var or key vault, never the DB, never git). If an attacker takes over the running API server, which holds the key, encryption at rest doesn't save you.

## Encrypt or hash?

| | Encrypt (two-way) | Hash (one-way) |
|---|---|---|
| Can you get the original back? | yes, with the key | no, never |
| Use when | you need the real value | you only need to **check** a value |
| In this app | **SimpleFIN Access URLs** (the sync must send them) | **user login passwords** (Auth milestone, argon2/bcrypt) |

Rule: **if you never need to read it back, don't store anything readable.**

## How it applies to this app

- Access URLs: encrypt at rest, key from an env var, never log, never return from the API (`api/CLAUDE.md`).
- Passwords: hash with a slow algorithm, on purpose, so guessing billions takes too long.
- TLS: handled by the host at deploy time. `fetch('https://...')` to SimpleFIN does the handshake for you.

## Test yourself

1. Does TLS protect an Access URL after it's saved in Postgres? Why or why not?
2. Why must the encryption key live somewhere other than the database?
3. Why hash passwords but encrypt Access URLs?
4. A teammate commits `secrets.json` with the encryption key to git. What did they just undo?
