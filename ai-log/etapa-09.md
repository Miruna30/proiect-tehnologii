# Stage 9: AI log

## Tools
- Claude (claude.ai)

## Conversations
- <share link>

## Key requests

### 1. The Express server
- Asked: replace json-server with an Express 5 API in `backend/`, following the stage 9 guide, on the `/interventii` resource.
- Got: `app.js` (cors, `express.json()`, `/health`, the router, a 404 route and the error handler with four parameters) separated from `server.js` (only `listen`), and `routes/interventii.js` with the five routes on an in-memory array; `gasesteIndex` answers 400 for a bad id and 404 for a missing one. `GET /interventii?masina=...` filters by car, for the history on the detail page.
- Changed or rejected: <...>

### 2. Validation on the server
- Asked: the same rules as the form, but on the server, since anyone can call the API with curl.
- Got: `valideazaInterventie(body, { partial })` returns the errors and a `date` object with only the known fields (whitelist): required title (max 100), type from the fixed list, required car (max 60), a real calendar date `YYYY-MM-DD`, integer km between 0 and 2,000,000, cost between 0 and 1,000,000 (0 when missing), `efectuata` true/false. `PATCH` checks only the fields it receives.
- Changed or rejected: <...>

### 3. The frontend
- Asked: what changes in React.
- Got: only `request()` in `api.js`, which now shows the `{ error }` message sent by the server; `db.json`, the `api` script and the `json-server` package were removed.
- Changed or rejected: <...>

## What I learned / what did not work
- The order in `app.js` matters: middleware, routes, the 404 route, then the error handler.
- A CORS error cannot be fixed from React: the server must allow the page's origin.
- <add your own notes>
