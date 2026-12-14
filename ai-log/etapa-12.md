# Stage 12: AI log

## Tools
- Claude (claude.ai)

## Conversations
- <share link>

## Key requests

### 1. Images for the backend and the frontend
- Asked: Dockerfiles for both projects, following the stage 12 guide.
- Got: `backend/Dockerfile` (node:22-alpine, `package*.json` copied first so the `npm ci --omit=dev` layer stays cached, runs as `node`, not root) and `frontend/Dockerfile` in two steps (Node runs `npm ci` and `npm run build`, then only `dist/` is copied into nginx:1.27-alpine). `VITE_API_URL` is a build argument, because Vite writes it into the files at build time. Both projects got a `.dockerignore`.
- Changed or rejected: <...>

### 2. nginx and React Router
- Asked: why refreshing a detail page gives 404 in nginx.
- Got: `frontend/nginx.conf` with `try_files $uri $uri/ /index.html`, so `/interventii/1` gets `index.html` and React Router draws the page; `/assets/` are cached for a year, since their names contain a hash.
- Changed or rejected: <...>

### 3. The three services in compose
- Asked: start everything with `docker compose up --build`.
- Got: `backend` (with `DB_HOST: db`, `CORS_ORIGIN` on port 8080, `JWT_SECRET` required with `${JWT_SECRET:?...}`, starts after `db` is healthy) and `frontend` (built with `VITE_API_URL=http://localhost:3001`, the address seen by the browser, not `http://backend:3001`). The database port is no longer published; `docker-compose.dev.yml` publishes it only for development with `npm run dev`. `server.js` retries the database connection 10 times, 3 seconds apart. `.env.example` got `JWT_SECRET`, `FRONTEND_PORT` and `BACKEND_PORT`, with values that start the app as they are.
- Changed or rejected: <...>

## What I learned / what did not work
- Inside the compose network the database is `db`, not `localhost`; the browser, on the other hand, only knows `localhost`.
- `npm ci` needs `package-lock.json` in sync with `package.json`, so the lock files must be on GitHub.
- <add your own notes>
