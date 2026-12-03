# Linkforge

Linkforge is a URL-shortening service with a React client and an Express API. It currently uses in-memory storage for local development.

## Architecture

```text
client/   React UI: URL form, alias controls, result/copy state
server/   HTTP API and redirect handler
tests/    Node test-runner contract tests
```

The client calls `POST /api/shorten` and `GET /api/links`. The server owns validation, alias uniqueness, storage, click counts, and redirects.

## API contract

Create a link:

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H 'content-type: application/json' \
  -d '{"url":"https://example.com/docs","alias":"docs"}'
```

Expected success is `201` with JSON containing `url`, `shortCode`, `shortUrl`, `clicks`, and `createdAt`. Invalid URLs return `400`; an occupied alias returns `409`. `GET /:shortCode` (for example, `/docs`) returns an HTTP redirect whose `Location` is the original URL. Validation errors are JSON with an `error` string.

## Setup and commands

Use Node.js 18+:

```bash
npm install
npm test
```

`npm test` runs the built-in Node test runner against the Express app. Install dependencies in `server/` and `client/`, then use their documented `npm run dev` and `npm run build` scripts. Keep secrets in untracked `.env` files; commit sanitized `.env.example` files only.

## Test wiring

The contract suite is in `tests/url-shortener.contract.test.mjs`. It is dependency-free and skips app tests when no implementation exists. To run it against an exported Express app:

```bash
LINKFORGE_APP_MODULE=../server/src/index.js npm test
```

The module must default-export (or export as `app`/`server`) an Express-compatible app function, without calling `listen()` itself. Tests cover URL validation, generated codes, custom aliases, duplicate aliases, redirects, and the frontend-facing JSON error contract.

## Limitations

Persistence, authentication, rate limiting, analytics, expiration, and production deployment are not defined yet. Add those behaviors with focused tests before relying on Linkforge for public traffic.
