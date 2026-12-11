# 11. How HTTP travels: chunks, TCP, UDP and versions

## One request, many chunks

A POST is one **message**, but the network moves it in small packets. Node hands you the body in pieces as they arrive:

```
one 224 KB POST ─TCP─▶ [pkt][pkt][pkt]... ─▶ Node: 'data' 'data' 'data' 'data' 'end'
                                                     64KB   64KB   64KB   27KB
```

- Your handler runs when the **headers** arrive, before the body has finished arriving.
- `express.json()` collects every chunk, waits for `end`, joins them and runs `JSON.parse`, then sets `req.body` and calls `next()`. It only does this when `Content-Type: application/json`. Otherwise it skips, and `req.body` stays `undefined` (Express 5).
- Small test bodies arrive as one chunk, which hides all this.

## Layers: each one does one job

```
  HTTP/1.1    HTTP/2     HTTP/3
  ────────    ──────     ──────
  (TLS)       TLS*       QUIC (TLS 1.3 built in)
  TCP         TCP        UDP
```

- **TCP** guarantees bytes arrive **in order**, so chunks can just be joined.
- **TLS** is a separate encryption layer. Any HTTP version can use it; `https://` = HTTP + TLS. (*Browsers require it for HTTP/2.)
- **UDP** guarantees nothing. **QUIC** (a library, not your code) adds delivery and ordering back **per stream**.

## Why HTTP/3 exists: head-of-line blocking

HTTP/2 sends many requests over one TCP connection. TCP orders **everything as one line**, so one lost packet freezes every request:

```
HTTP/2 over TCP:   [A1][B1][C1] ✗lost [C2][A3]   → A, B and C all wait
HTTP/3 over QUIC:  A ✅   B ⏳ (only B waits)   C ✅
```

## Which version am I using?

- `curl -v`: look at the first line, e.g. `> GET / HTTP/1.1`.
- Node: `req.httpVersion`.
- Browser: DevTools → Network → turn on the **Protocol** column.
- The module decides: `node:http` (which Express uses) only speaks **1.1**. In production a proxy usually speaks HTTP/2 or 3 to browsers and plain 1.1 to Node.

## How it applies to this app

Your Express code is the same on every version. Upgrading the transport is the host's job. It's the same idea as your SimpleFIN adapter: **swap the layer underneath, and the code on top doesn't notice.**

## Open question

A client streams a 10 GB body. What stops it from filling your server's memory? (Hint: `express.json()`'s `limit` option, default `100kb`.)

## Test yourself

1. Why does a big POST body arrive as several `data` events?
2. With no `Content-Type` header, what is `req.body`, and why?
3. What's head-of-line blocking, and how does HTTP/3 avoid it?
4. The browser shows `h2`, but `req.httpVersion` is `"1.1"`. Is something broken?

## Go deeper

DDIA: the section on **unreliable networks** (in the chapter on the trouble with distributed systems) covers why TCP vs UDP and timeouts matter.
