# Stage 10: AI log

## Tools
- Claude (claude.ai)

## Conversations
- <share link>

## Key requests

### 1. The database
- Asked: move the interventions into MariaDB in Docker, following the stage 10 guide.
- Got: `docker-compose.yml` (MariaDB 11.4, a dedicated `autojurnal` user, a volume for the data, `schema.sql` run on the first start, a healthcheck), the root `.env.example`, and `database/schema.sql` with `users`, `categorii` (Motor, Frânare, Suspensie, Electrică, Caroserie) and `interventii`: `tip` is an ENUM with the same four values as the frontend, `efectuata` a BOOLEAN, `data` a DATE, `cost` a DECIMAL, and two foreign keys (`ON DELETE CASCADE` for the user, `ON DELETE SET NULL` for the category).
- Changed or rejected: <...>

### 2. The routes on the database
- Asked: rewrite the routes with a connection pool and parameterized queries.
- Got: `db.js` (pool, with `dateStrings: ["DATE"]` so a date stays "2026-12-05" and does not move by a day because of the time zone), `server.js` that checks the connection before listening, `SELECT_INTERVENTIE` with the LEFT JOIN reused everywhere, `mapInterventie` (0/1 to true/false, DECIMAL text to number), every query with `AND user_id = ?`, `PATCH` columns taken only from the validated keys, a foreign key error turned into 400, and the `/categorii` route.
- Changed or rejected: <...>

### 3. Edit and delete in the interface
- Asked: one form for add and edit.
- Got: `InterventieForm` with `initial`, `onSubmit`, `submitLabel`, `resetDupaSalvare`, `arataStatus`, a category select (`form-categorie_id`) and the "Efectuată" checkbox (`form-efectuata`); the detail page has a view mode and an edit mode, with `detail-edit` and `detail-delete`; the category shows on the card and on the detail page; `tw.json` got `categorie_id` and `categories`.
- Changed or rejected: <...>

## What I learned / what did not work
- With `?` placeholders a title like `x'); DROP TABLE interventii; --` is saved as plain text.
- `schema.sql` runs only on an empty volume: after changing it, `docker compose down -v`.
- <add your own notes>
