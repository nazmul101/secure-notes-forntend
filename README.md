# Secure Notes — Frontend

Next.js (App Router, JavaScript) frontend for the Secure Notes API. Plain functional UI — no styling investment; talks to the backend only via `fetch`, never touches MongoDB directly.

## Local setup

```bash
cp .env.local.example .env.local   # point NEXT_PUBLIC_API_URL at the backend
npm install
npm run dev                         # http://localhost:3000
```

The backend must be running first (see `../secure-notes-backend/README.md`).

## Pages

| Path | Purpose |
|---|---|
| `/` | landing page with links |
| `/register` | create an account |
| `/login` | log in, stores JWT + user in `localStorage` |
| `/notes` | your own notes — paginated list, create, edit, delete (requires login) |
| `/posts` | public paginated posts; create requires login |
| `/admin` | admin only — user management, all notes, interest grouping, a selected user's posts |

Auth is enforced client-side by redirecting to `/login` when no token is present (`lib/useRequireAuth.js`) — the real enforcement is server-side, in the backend.

## How auth works here

- `lib/auth.js` — reads/writes the JWT and logged-in user to `localStorage`.
- `lib/api.js` — a `fetch` wrapper that attaches `Authorization: Bearer <token>` automatically and throws on non-2xx responses.
- `lib/useRequireAuth.js` — a hook used by protected pages; redirects to `/login` if there's no token, or to `/notes` if a required role doesn't match.

This is fine for this interview demo. For production, prefer an httpOnly cookie over `localStorage` to reduce XSS token-theft risk.

## Deploying to Vercel

1. Push this folder to its own GitHub repository.
2. Vercel → New Project → import the repo.
3. Framework preset: Next.js (auto-detected).
4. Add environment variable `NEXT_PUBLIC_API_URL` pointing at the deployed backend (e.g. the Render URL).
5. Deploy. Update the backend's `CLIENT_URL` env var to this Vercel URL afterward so CORS allows it.
