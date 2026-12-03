# Backend — Keystone Estates Property Management API

Node.js REST API + dashboard host for the Property Management SaaS, built with **built-in modules only** (`node:http`, `node:sqlite`, `node:crypto`). No `npm install` is needed or possible — there are no dependencies.

## Run

```bash
node src/seed.js     # optional — the server also seeds itself on first start
node src/server.js   # http://localhost:4000  (dashboard at /, API under /api/v1)
curl http://localhost:4000/health
```

## Seeded staff logins (password for all: `Keystone2026!`)

| Role | Name | Email |
|---|---|---|
| manager | Eleanor Hart | `eleanor.hart@keystoneestates.example.co.uk` |
| agent | Charlotte Reeves | `charlotte.reeves@keystoneestates.example.co.uk` |
| agent | Marcus Doyle | `marcus.doyle@keystoneestates.example.co.uk` |
| negotiator | Priya Sharma | `priya.sharma@keystoneestates.example.co.uk` |
| agent | Tom Ellery | `tom.ellery@keystoneestates.example.co.uk` |

## Layout

- `src/server.js` — HTTP entry point (PORT/HOST env)
- `src/app.js` — router, route registration, `/health`, static hosting of `web/`
- `src/db.js` — SQLite setup + schema (mirrors `database/schema.sql`)
- `src/seed.js` / `src/seed-data.js` — idempotent seed (fills empty tables only)
- `src/routes/` — auth, dashboard, properties, staff, viewings, applicants, valuations, alerts, landlords, messages, reports, settings (40 endpoints incl. health)
- `src/middleware/` — `auth.js` (Bearer sessions + `requireRole`), `validate.js`, `errors.js`
- `src/utils/` — `respond.js` (JSON envelope, body parsing), `tokens.js` (scrypt hashing, session tokens, `KEY-` references)

Environment: `PORT`, `HOST`, `DB_PATH`, `TOKEN_TTL_HOURS` (default 72) — see `.env.example`.

Checks: `npm run check` runs `node --check` over the core modules; the full live suite is in `../tests/live-test.js`.
