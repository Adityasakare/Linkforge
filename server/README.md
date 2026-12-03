# Linkforge backend

This is a small Express URL-shortener API. Link data is stored in memory and is lost when the process stops; it is intended for local development and demos.

## Run locally

```bash
npm install
npm start
```

The server listens on `http://localhost:3000` by default. Set `PORT` to change the port and `BASE_URL` to control URLs returned in `shortUrl`.

## Endpoints

- `GET /api/health` returns `{ "status": "ok" }`.
- `POST /api/shorten` accepts `{ "url": "https://example.com", "alias": "docs" }`. The alias is optional, unique, and limited to 3–32 letters, numbers, `_`, or `-` characters. Successful responses use HTTP 201.
- `GET /api/links` returns up to the 100 most recently created links, newest first.
- `GET /:shortCode` redirects to the stored URL and increments its click count. Unknown codes return HTTP 404.

Example:

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H 'content-type: application/json' \
  -d '{"url":"https://example.com","alias":"example"}'
```
