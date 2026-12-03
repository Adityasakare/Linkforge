# Linkforge Test Plan

## Scope

Verify the public URL-shortening contract independently of the eventual storage layer or frontend framework.

## Automated coverage

Run `npm test` for the Node built-in test runner. With `LINKFORGE_APP_MODULE` set, `tests/url-shortener.contract.test.mjs` checks:

- malformed URLs return `400`;
- successful shortening returns the original URL and a safe code;
- custom aliases are accepted;
- duplicate aliases return `409` or `422`;
- short-code requests redirect to the stored destination;
- validation failures expose a JSON `error` for the frontend.

The app adapter starts an exported Express-compatible function on an ephemeral local port. The module must not call `listen()` during import.

## Manual smoke test

1. Start the server and client using their local development commands.
2. Submit a valid HTTPS URL and confirm a short link is shown and can be copied.
3. Submit an invalid URL and confirm an inline error is shown without a page reload.
4. Submit the same custom alias twice and confirm the second request is rejected.
5. Open the generated short link in a fresh browser tab and confirm it redirects.

## Future cases

Add tests for persistence across restarts, expired links, reserved aliases, URL length limits, rate limiting, accessibility, and client/server error states once those requirements are implemented.
