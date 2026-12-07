# Stage 11: AI log

## Tools
- Claude (claude.ai)

## Conversations
- <share link>

## Key requests

### 1. Accounts on the server
- Asked: register, login and protected routes, following the stage 11 guide.
- Got: `routes/auth.js` (`/auth/register`, `/auth/login`, `/auth/me`): the password is saved only as a bcrypt hash (cost 10), the hash never goes back to the client (`userPublic`), a wrong password and an unknown email get the same 401 message, a used email gives 409. `middleware/auth.js` (`requireAuth`) reads `Authorization: Bearer <token>`, verifies it with `JWT_SECRET` and sets `req.user`. `server.js` refuses to start without a secret of at least 32 characters.
- Changed or rejected: <...>

### 2. The ownership rule
- Asked: every user sees only their own interventions.
- Got: `DEMO_USER_ID` replaced by `req.user.id` in every query of `routes/interventii.js` (list, read by id, insert, update, delete); a `user_id` sent by the client is ignored by the validation whitelist. Another user's intervention answers 404, not 403, so its existence is not confirmed. `schema.sql` has two demo users (Mihai and Elena, password `parola123`), each with their own cars.
- Changed or rejected: <...>

### 3. Login in React
- Asked: the auth context, private routes and the two pages.
- Got: `AuthContext` (user, login, register, logout, and a check of the saved token with `/auth/me` on start), `ProtectedRoute` (redirects to `/login` and remembers the requested page), `LoginPage` and `RegisterPage` with the `login-*` attributes, the token kept in `localStorage` and sent by `request()` on every call, automatic logout on a 401. The header shows the user's name and "Ieșire" (`data-testid="logout"`), or "Autentificare" and "Cont nou" for visitors. The home page and the services page stay public.
- Changed or rejected: <...>

## What I learned / what did not work
- A JWT is signed, not encrypted: anyone can read its content, nobody can change it without the secret.
- The token in `localStorage` can be read by any script running in the page; real apps prefer `httpOnly` cookies.
- <add your own notes>
