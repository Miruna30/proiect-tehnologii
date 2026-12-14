# AutoJurnal

A service log for your cars: it keeps the full history of every intervention
(maintenance, repairs, diagnostics, inspections) and also the ones that are
still planned, so you know what was done, what comes next and how much it cost.

## Idea

Most people keep their car's service history on paper receipts, if at all.
AutoJurnal turns it into one list of **interventions**. Each intervention is
either **planned** (scheduled for a future date) or **done** (part of the
history). On top of the plain history, the app is meant to grow into:

- a planner for upcoming work (oil change, timing belt, periodic inspection);
- cost tracking per car and per year;
- several cars per user (a family "garage");
- reminders for periodic deadlines (inspection, oil change every N km).

## Data model

An item of the list is an **intervention** (`interventie`).

| Field       | Type         | Notes                                                       |
| ----------- | ------------ | ----------------------------------------------------------- |
| `titlu`     | text         | required, max 100 chars, e.g. "Schimb ulei și filtre"       |
| `efectuata` | boolean      | toggled from the list, default false: Programată / Efectuată |
| `tip`       | fixed values | `revizie`, `reparatie`, `diagnoza`, `inspectie`             |
| `masina`    | text         | required, the car, e.g. "VW Golf 7 · B 77 MRP"              |
| `data`      | date         | required, the date it was done or is scheduled              |
| `km`        | number       | odometer reading, 0 – 2,000,000                             |
| `cost`      | number       | price in lei, 0 or more                                     |
| `categorie` | relation     | Motor, Frânare, Suspensie, Electrică, Caroserie (week 10)   |
| user        | relation     | the owner of the car (from week 11)                         |

Fixed values shown in the UI:

| Value       | Label      |
| ----------- | ---------- |
| `revizie`   | Revizie    |
| `reparatie` | Reparație  |
| `diagnoza`  | Diagnoză   |
| `inspectie` | Inspecție  |

Sample data used across all stages:

1. Schimb ulei și filtre, planned, revizie (VW Golf 7, 05.12.2026, 152,000 km, 650 lei)
2. Înlocuire plăcuțe frână față, done, reparatie (VW Golf 7, 14.10.2026, 149,800 km, 420 lei)
3. Inspecție tehnică periodică (ITP), planned, inspectie (Dacia Logan, 20.01.2027, 98,000 km, 180 lei)

## Stage 2: data logic

Plain JavaScript, no DOM. `interventii.js` holds the array and the functions
that read and change it: list titles, count planned items, search by title or
car, total cost of done work, add with validation, toggle and delete. Every
function returns a new list and never changes the one it receives. Results are
printed in the browser console (F12).

## Stage 3: Vite and React project

The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw. The static
mockup from stages 1 and 2 is kept in `mockup/`.

## Stage 4: components

The list is rendered from the data, through two components:

- `InterventieList` receives the whole array and renders one card per item
  (or a message when the list is empty)
- `InterventieCard` receives a single intervention through props and displays
  it: title, type badge, car, date, odometer, cost and state

## Stage 5: local state and events

The list lives in React state. Marking an intervention as done and deleting it
work from the page, and the header (counter and money spent on done work)
follows automatically, because both are derived values. A button in the header
switches between light and dark mode; the choice is remembered in
`localStorage`. List changes are lost on refresh, which is what stage 6 and
stage 10 fix.

## Stage 6: data from a mock API

The interventions are served by json-server from `frontend/db.json`
(resource `interventii`). The app fetches them on load and shows a loading
state and an error state. All requests live in `src/api.js`; the API address
comes from the `VITE_API_URL` variable (see `.env.example`).

## Stage 7: form and validation

Interventions can be added from the page. The form is controlled and validated
(`src/validare.js`: required title, max 100 chars, a type from the list,
required car, valid date, odometer between 0 and 2,000,000, cost not
negative), and every change (add, toggle, delete) goes to the API before it
shows up in the list, so everything survives a refresh. Extras:

- the list can be filtered by state (all / planned / done), by car and by title;
- the car field suggests the cars already in the list;
- the header shows the money spent on done work and the next planned date.

`tw.json` and the `data-testid` attributes are used by the automatic check.

## Stage 8: routing and detail page

Four pages behind React Router, inside one common layout (header with
navigation, footer):

- `/` the list and the add form;
- `/interventii/:id` the detail page of one intervention, loaded from the API
  by its id; besides the fields of the card it shows how long until (or since)
  the intervention and the full history of the same car, with the money spent
  on it; the history items link to their own detail pages;
- `/despre` about the app;
- any other address shows the app's 404 page.

Component styles moved to CSS Modules (`*.module.css` next to each
component); `src/index.css` keeps only the color variables and the shared
classes. Fixed values and their labels live in `src/constants.js`.

## Redesign: home page, side menu and services

- `/` is now a home page: a full-screen blurred photo with the app name on
  top and, further down, an "About us" section (`#despre`);
- a menu button with three lines (top left) opens a side menu with
  "Despre noi", "Serviciile noastre" and "Intervenții";
- `/servicii` lists the kinds of interventions (service, repair, diagnosis,
  inspection) with the usual jobs and a few details about each;
- the list and the add form moved, unchanged, to `/interventii`; the detail
  page stays at `/interventii/:id`.

## Stage 9: own backend

json-server is gone. The API is an Express server in `backend/`, with REST
routes for all five operations on `/interventii`, server side validation
(`src/validation.js`, the same rules as the form), error messages in the form
`{ "error": "..." }`, a 404 route, central error handling and CORS. Data is
still kept in memory and resets on restart.

## Stage 10: MariaDB and full CRUD

MariaDB runs in Docker. Data lives in three tables (`users`, `categorii`,
`interventii`), with foreign keys, an ENUM for the type and a BOOLEAN for the
state. Every query is parameterized, and a LEFT JOIN brings the category name
(Motor, Frânare, Suspensie, Electrică, Caroserie) with every intervention.
Editing and deleting are done on the detail page, with the same form used to
add.

## Stage 11: authentication

Register and login with hashed passwords (bcrypt) and JWT. The `/interventii`
routes are protected by a middleware that checks the token; every
intervention belongs to a user, and the user id always comes from the token,
never from the request body. Another user's intervention answers 404 on read,
update and delete. In React, an auth context keeps the current user, private
routes send visitors to `/login`, and the header shows the user's name and the
"Ieșire" button.

Demo accounts (password `parola123` for both), each with their own cars:

- `mihai@autojurnal.local`: VW Golf and Dacia Logan
- `elena@autojurnal.local`: Toyota Yaris

## Stage 12: Docker Compose

The whole app runs with one command: nginx serves the built frontend,
Node runs the API, MariaDB keeps the data.

    cp .env.example .env
    docker compose up --build

App: http://localhost:8080 · API: http://localhost:3001

The frontend image is built in two steps (Node builds the files, nginx serves
them, so the final image has no Node); nginx sends `index.html` for every
unknown address, so refreshing `/interventii/1` works. The backend starts only
after the database is healthy, retries the connection, and runs as a non-root
user. Missing secrets stop `docker compose` with a clear message.

## How to run

### With Docker (how the project is submitted)

Requires only Docker Desktop.

    cp .env.example .env          # then change the passwords and JWT_SECRET
    docker compose up --build     # first run takes a few minutes

Open http://localhost:8080 and log in with a demo account.

| Command | What it does |
| --- | --- |
| `docker compose up --build` | builds the images and starts everything |
| `docker compose up -d` | starts in the background, without rebuilding |
| `docker compose ps` | shows the state of the three services |
| `docker compose logs -f backend` | follows what the backend prints |
| `docker compose down` | stops everything, keeps the data |
| `docker compose down -v` | stops and deletes the data, so `schema.sql` runs again |

### For development (instant reload)

Requires Node.js 20.19 or newer and Docker Desktop. Only the database runs in
Docker, with its port published for the local backend.

    cp .env.example .env
    docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db

    cd backend && cp .env.example .env        # same DB values as the root .env
    # in backend/.env set JWT_SECRET to the output of:
    # node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
    npm install && npm run dev                # terminal 1, port 3001

    cd frontend && npm install && npm run dev # terminal 2, port 5173

Stop the Docker backend first (`docker compose stop backend frontend`), since
both use port 3001.

Quick API checks:

    TOKEN=$(curl -s -X POST localhost:3001/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"mihai@autojurnal.local","parola":"parola123"}' \
      | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
    curl -s -w ' -> %{http_code}\n' localhost:3001/interventii                                  # 401
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/interventii   # Mihai's list
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/interventii/7 # Elena's: 404
    curl -s -w ' -> %{http_code}\n' localhost:3001/categorii

## Roadmap (next stages)

- **Later ideas:** reminders for periodic deadlines (inspection, insurance,
  oil change every 15,000 km), cost per year chart.

## AI usage

| Tool   | Used for                                                                 |
| ------ | ------------------------------------------------------------------------ |
| Claude | developing the theme, generating the code of each stage, explanations   |

Details per stage: see the ai-log/ folder.

## Status

- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose
- [ ] Stage 13: final presentation

## Checklists

Each requirement links to the exact lines of the commit in which it was done.

### Stage 1 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S1-R1 | README: description, fields, sample data, how to run | [README.md](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/README.md) | read |
| S1-R2 | AI usage section | [README.md#L54-L60](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/README.md#L54-L60) | read |
| S1-R3 | AI log for stage 1 | [ai-log/etapa-01.md](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/ai-log/etapa-01.md) | read |
| S1-R4 | header, form (text + select), 3 cards with own data | [index.html#L10-L79](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/index.html#L10-L79) | open the page |
| S1-R5 | finished card looks different | [style.css#L197-L205](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/style.css#L197-L205) | look at the card |
| S1-R6 | 2 columns on desktop, 1 under 700px | [style.css#L246-L250](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/style.css#L246-L250) | resize < 700px |
| S1-R7 | visible focus, readable dark theme | [style.css#L222-L229](https://github.com/Miruna30/proiect-tehnologii/blob/d5172a191d706c9afb8774198939e310ba5df367/style.css#L222-L229) |  Tab; dark mode |
| S1-R8 | commit "Stage 1" pushed | [d5172a1](https://github.com/Miruna30/proiect-tehnologii/commit/d5172a191d706c9afb8774198939e310ba5df367) | commit history |


### Stage 2 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S2-R1 | JS file linked, logs on page load | [index.html#L83](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/index.html#L83) | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | [interventii.js#L5-L36](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/interventii.js#L5-L36) | read |
| S2-R3 | list, count, search, add, toggle, delete | [interventii.js#L43-L121](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/interventii.js#L43-L121) | console output |
| S2-R4 | add rejects empty name and invalid tag | [interventii.js#L79-L91](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/interventii.js#L79-L91) | last 4 console lines |
| S2-R5 | original array unchanged after add | [interventii.js#L146](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/interventii.js#L146) | console line |
| S2-R6 | README Stage 2 section + AI log | [README.md#L50-L56](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/README.md#L50-L56), [ai-log/etapa-02.md](https://github.com/Miruna30/proiect-tehnologii/blob/bf81e6a765a6d8fe22e0cadb53315340a3b6f445/ai-log/etapa-02.md) | read |
| S2-R7 | commit "Stage 2" pushed | [bf81e6a](https://github.com/Miruna30/proiect-tehnologii/commit/bf81e6a765a6d8fe22e0cadb53315340a3b6f445) | commit history |


### Stage 3 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S3-R1 | npm run dev starts without errors | [frontend/package.json](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/frontend/package.json) | npm install, npm run dev |
| S3-R2 | app name and counter computed from data | [App.jsx#L37-L47](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/frontend/src/App.jsx#L37-L47) | edit data, save |
| S3-R3 | data from README, not from the example | [App.jsx#L2-L33](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/frontend/src/App.jsx#L2-L33) | compare with README |
| S3-R4 | stage 1 styles reused | [frontend/src/App.css](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/frontend/src/App.css) | look at the page |
| S3-R5 | node_modules ignored, build passes | [.gitignore#L10-L11](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/frontend/.gitignore#L10-L11) | npm run build |
| S3-R6 | README Stage 3 section + AI log | [README.md#L58-L62](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/README.md#L58-L62), [ai-log/etapa-03.md](https://github.com/Miruna30/proiect-tehnologii/blob/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e/ai-log/etapa-03.md) | read |
| S3-R7 | commit "Stage 3" pushed | [7ee587c](https://github.com/Miruna30/proiect-tehnologii/commit/7ee587c8dd0170a1eec6993c0e1ad20e8fb4d66e) | commit history |


### Stage 4 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S4-R1 | 2+ components in src/components/ | [frontend/src/components/](https://github.com/Miruna30/proiect-tehnologii/tree/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/frontend/src/components) | open folder |
| S4-R2 | card receives data through props | [InterventieCard.jsx#L12-L30](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/frontend/src/components/InterventieCard.jsx#L12-L30) | read |
| S4-R3 | map + key={id}, no console warnings | [InterventieList.jsx#L12-L14](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/frontend/src/components/InterventieList.jsx#L12-L14) | F12, Console |
| S4-R4 | message for empty list | [InterventieList.jsx#L6-L8](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/frontend/src/components/InterventieList.jsx#L6-L8) | set array to [] |
| S4-R5 | state changes the card look | [InterventieCard.jsx#L14](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/frontend/src/components/InterventieCard.jsx#L14) | toggle a done flag |
| S4-R6 | README Stage 4 section + AI log | [README.md#L64-L71](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/README.md#L64-L71), [ai-log/etapa-04.md](https://github.com/Miruna30/proiect-tehnologii/blob/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6/ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed | [f161ac1](https://github.com/Miruna30/proiect-tehnologii/commit/f161ac1e8022aa4eeb882b2c6354ee955ccbaba6) | commit history |


### Stage 5 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S5-R1 | list kept in useState, in App | [App.jsx#L47](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L47) | read |
| S5-R2 | toggling changes state and card look | [App.jsx#L51-L55](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L51-L55), [InterventieCard.jsx#L18-L21](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/components/InterventieCard.jsx#L18-L21) | click a checkbox |
| S5-R3 | delete removes the item | [App.jsx#L57-L59](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L57-L59), [InterventieCard.jsx#L38-L44](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/components/InterventieCard.jsx#L38-L44) | click Șterge |
| S5-R4 | header counter derived, not in state | [App.jsx#L73-L77](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L73-L77) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx#L51-L57](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L51-L57) | read |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx#L62-L71](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.jsx#L62-L71), [App.css#L231-L262](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/frontend/src/App.css#L231-L262) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | [README.md#L73-L80](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/README.md#L73-L80), [ai-log/etapa-05.md](https://github.com/Miruna30/proiect-tehnologii/blob/e162ae608e7277fb402fc569373e7af5fac68d7f/ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed | [e162ae6](https://github.com/Miruna30/proiect-tehnologii/commit/e162ae608e7277fb402fc569373e7af5fac68d7f) | commit history |


### Stage 6 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S6-R1 | npm run api starts, route shows JSON | [package.json#L11](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/package.json#L11), [frontend/db.json](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/db.json) | open localhost:3001/interventii |
| S6-R2 | data no longer in React code | [App.jsx#L15](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/src/App.jsx#L15) | read |
| S6-R3 | loading message while waiting | [App.jsx#L93](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/src/App.jsx#L93) | --delay 4000 |
| S6-R4 | error message when API is down | [App.jsx#L94-L98](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/src/App.jsx#L94-L98) | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | [api.js#L2-L10](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/src/api.js#L2-L10), [frontend/.env.example](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/frontend/.env.example) | search for fetch |
| S6-R6 | README Stage 6 section + AI log | [README.md#L82-L87](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/README.md#L82-L87), [ai-log/etapa-06.md](https://github.com/Miruna30/proiect-tehnologii/blob/736278a6917b690866ef96d3715b4399cceddd71/ai-log/etapa-06.md) | read |
| S6-R7 | commit "Stage 6" pushed | [736278a](https://github.com/Miruna30/proiect-tehnologii/commit/736278a6917b690866ef96d3715b4399cceddd71) | commit history |


### Stage 7 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S7-R1 | controlled form: value + onChange on every field | [InterventieForm.jsx#L63-L152](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/components/InterventieForm.jsx#L63-L152) | read |
| S7-R2 | empty title shows an error, nothing is sent | [InterventieForm.jsx#L39-L42](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/components/InterventieForm.jsx#L39-L42), [validare.js#L16-L31](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/validare.js#L16-L31) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | [App.jsx#L54-L57](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/App.jsx#L54-L57), [api.js#L21-L23](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/api.js#L21-L23) | add, refresh |
| S7-R4 | toggle and delete survive refresh | [App.jsx#L59-L76](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/App.jsx#L59-L76) | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | [InterventieForm.jsx#L46-L58](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/components/InterventieForm.jsx#L46-L58) | --delay 3000; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes from table 7.3 | [tw.json](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/tw.json), [InterventieCard.jsx#L15-L18](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/frontend/src/components/InterventieCard.jsx#L15-L18) | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | [README.md#L89-L101](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/README.md#L89-L101), [ai-log/etapa-07.md](https://github.com/Miruna30/proiect-tehnologii/blob/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6/ai-log/etapa-07.md) | read |
| S7-R8 | commit "Stage 7" pushed | [d6ecce8](https://github.com/Miruna30/proiect-tehnologii/commit/d6ecce81af7ba7d1945ee5bd0c37df04f59b63e6) | commit history |


### Stage 8 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S8-R1 | header navigation changes page without reload | [App.jsx#L12-L19](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/App.jsx#L12-L19), [Layout.jsx#L41-L48](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/components/Layout.jsx#L41-L48) | click links, watch Network |
| S8-R2 | click on an item opens its detail page | [InterventieCard.jsx#L24-L30](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/components/InterventieCard.jsx#L24-L30), [InterventieDetaliuPage.jsx](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/InterventieDetaliuPage.jsx) | click a title |
| S8-R3 | refresh on the detail URL works; missing id shows an error | [InterventieDetaliuPage.jsx#L19-L48](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/InterventieDetaliuPage.jsx#L19-L48), [InterventieDetaliuPage.jsx#L58-L67](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/InterventieDetaliuPage.jsx#L58-L67) | refresh /interventii/1, open /interventii/999 |
| S8-R4 | unknown URL shows the app 404 page | [App.jsx#L17](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/App.jsx#L17), [NotFoundPage.jsx](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/NotFoundPage.jsx) | open /ceva |
| S8-R5 | each component has its .module.css; index.css only shared styles | [frontend/src/components](https://github.com/Miruna30/proiect-tehnologii/tree/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/components), [frontend/src/pages](https://github.com/Miruna30/proiect-tehnologii/tree/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages), [index.css](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/index.css) | read |
| S8-R6 | data-testid attributes from tables 7.3 and 8.2; detail route /interventii/:id | [Layout.jsx#L41](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/components/Layout.jsx#L41), [InterventieCard.jsx#L27](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/components/InterventieCard.jsx#L27), [InterventieDetaliuPage.jsx#L78](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/InterventieDetaliuPage.jsx#L78), [InterventieDetaliuPage.jsx#L85](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/InterventieDetaliuPage.jsx#L85), [NotFoundPage.jsx#L7](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/pages/NotFoundPage.jsx#L7), [App.jsx#L15](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/frontend/src/App.jsx#L15) | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | [README.md#L103-L118](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/README.md#L103-L118), [ai-log/etapa-08.md](https://github.com/Miruna30/proiect-tehnologii/blob/419ef50dfa72298eaee61e6bf44e472a43b8a4ad/ai-log/etapa-08.md) | read |
| S8-R8 | commit "Stage 8" pushed | [419ef50](https://github.com/Miruna30/proiect-tehnologii/commit/419ef50dfa72298eaee61e6bf44e472a43b8a4ad) | commit history |

### Stage 9 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | [package.json#L7-L10](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/package.json#L7-L10), [server.js](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/src/server.js) | run it, open /health |
| S9-R2 | all five routes answer with the right codes | [interventii.js#L32-L76](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/src/routes/interventii.js#L32-L76) | curl commands from README |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js#L19-L88](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/src/validation.js#L19-L88), [interventii.js#L46-L54](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/src/routes/interventii.js#L46-L54) | POST with empty title |
| S9-R4 | React app works with json-server removed | [frontend/package.json](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/frontend/package.json), [api.js#L10-L14](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/frontend/src/api.js#L10-L14) | stop everything but backend |
| S9-R5 | no CORS errors in the browser console | [app.js#L9](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/backend/src/app.js#L9) | open console |
| S9-R6 | README Stage 9 section + AI log | [README.md#L131-L137](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/README.md#L131-L137), [ai-log/etapa-09.md](https://github.com/Miruna30/proiect-tehnologii/blob/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da/ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | [a41b6cd](https://github.com/Miruna30/proiect-tehnologii/commit/a41b6cdf4fb24268a15c5f59c8cad844b9cd54da) | commit history |

### Stage 10 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S10-R1 | three tables with primary and foreign keys | [schema.sql#L18-L48](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/database/schema.sql#L18-L48) | read |
| S10-R2 | data survives server and container restart | [docker-compose.yml#L17-L21](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/docker-compose.yml#L17-L21), [server.js#L8-L14](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/backend/src/server.js#L8-L14) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | [interventii.js#L11-L16](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/backend/src/routes/interventii.js#L11-L16), [InterventieCard.jsx#L34-L36](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/frontend/src/components/InterventieCard.jsx#L34-L36) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | [InterventieDetaliuPage.jsx#L66-L83](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/frontend/src/pages/InterventieDetaliuPage.jsx#L66-L83), [InterventieForm.jsx#L31-L51](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/frontend/src/components/InterventieForm.jsx#L31-L51) | try each |
| S10-R5 | no SQL built from client values | [routes/interventii.js](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/backend/src/routes/interventii.js) (all values as ?), [interventii.js#L98-L106](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/backend/src/routes/interventii.js#L98-L106) | search for ${ in queries |
| S10-R6 | .env not on GitHub, app user is not root | [.gitignore#L5](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/.gitignore#L5), [backend/.env.example](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/backend/.env.example), [.env.example](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/.env.example) | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | [docker-compose.yml](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/docker-compose.yml) | run both |
| S10-R8 | README Stage 10 section + AI log | [README.md#L139-L146](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/README.md#L139-L146), [ai-log/etapa-10.md](https://github.com/Miruna30/proiect-tehnologii/blob/e357b9e621b136842b9bea32ee9a52f59dee2a0f/ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed | [e357b9e](https://github.com/Miruna30/proiect-tehnologii/commit/e357b9e621b136842b9bea32ee9a52f59dee2a0f) | commit history |

### Stage 11 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | [auth.js#L27-L59](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/routes/auth.js#L27-L59), [schema.sql#L55-L59](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/database/schema.sql#L55-L59) | SELECT parola_hash FROM users |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | [auth.js#L61-L78](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/routes/auth.js#L61-L78) | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | [app.js#L24](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/app.js#L24), [middleware/auth.js](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/middleware/auth.js), [server.js#L8-L11](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/server.js#L8-L11) | curl without header |
| S11-R4 | two users see different lists | [interventii.js#L46-L56](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/routes/interventii.js#L46-L56) (req.user.id) | log in as Mihai, then Elena |
| S11-R5 | another user's item gives 404 on read, update and delete | [interventii.js#L32-L44](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/routes/interventii.js#L32-L44) (loadInterventie) | curl with Mihai's token on Elena's id |
| S11-R6 | user_id comes only from req.user.id | [routes/interventii.js](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/routes/interventii.js), [auth.js#L13](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/backend/src/middleware/auth.js#L13) | search for DEMO_USER_ID, req.body.user_id |
| S11-R7 | refresh keeps the session, logout closes it | [AuthContext.jsx#L13-L27](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/frontend/src/auth/AuthContext.jsx#L13-L27), [Layout.jsx#L125](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/frontend/src/components/Layout.jsx#L125) | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | [README.md#L148-L161](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/README.md#L148-L161), [ai-log/etapa-11.md](https://github.com/Miruna30/proiect-tehnologii/blob/0341d05b1ae4c47d437afa258b0d2acb57dd8439/ai-log/etapa-11.md) | read |
| S11-R9 | commit "Stage 11" pushed | [0341d05](https://github.com/Miruna30/proiect-tehnologii/commit/0341d05b1ae4c47d437afa258b0d2acb57dd8439) | commit history |

### Stage 12 checklist

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S12-R1 | on a clean clone, compose up --build starts all three services | [docker-compose.yml](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/docker-compose.yml), [backend/Dockerfile](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/backend/Dockerfile), [frontend/Dockerfile](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/frontend/Dockerfile), [server.js#L14-L29](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/backend/src/server.js#L14-L29) | clone, cp .env.example .env, up |
| S12-R2 | app opens on 8080 and login works | [docker-compose.yml#L35](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/docker-compose.yml#L35), [docker-compose.yml#L54](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/docker-compose.yml#L54) | open localhost:8080 |
| S12-R3 | refresh on a detail page is not a 404 | [nginx.conf#L10-L12](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/frontend/nginx.conf#L10-L12) | refresh /interventii/1 |
| S12-R4 | data survives compose down + up | [docker-compose.yml#L18](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/docker-compose.yml#L18), [docker-compose.yml#L62-L63](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/docker-compose.yml#L62-L63) | down, up, check |
| S12-R5 | .env.example in the repo, .env not | [.env.example](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/.env.example), [.gitignore#L5](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/.gitignore#L5) | repo file list |
| S12-R6 | package-lock.json committed for both projects | [backend/package-lock.json](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/backend/package-lock.json), [frontend/package-lock.json](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/frontend/package-lock.json) | repo file list |
| S12-R7 | README Stage 12 section + AI log | [README.md#L163-L177](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/README.md#L163-L177), [ai-log/etapa-12.md](https://github.com/Miruna30/proiect-tehnologii/blob/7d6a04f23b2c445428e783c69178b71d4988714b/ai-log/etapa-12.md) | read |
| S12-R8 | commit "Stage 12" pushed | [7d6a04f](https://github.com/Miruna30/proiect-tehnologii/commit/7d6a04f23b2c445428e783c69178b71d4988714b) | commit history |
