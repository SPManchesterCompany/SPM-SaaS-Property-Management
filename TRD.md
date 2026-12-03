# Technical Requirements Document — Keystone Estates Property Management SaaS

| Field | Detail |
|---|---|
| Product | Keystone Estates — Property Management SaaS |
| Built by | SPManchester — Software Development |
| Version | 1.0 · 11 November 2026 |
| Stack | Web dashboard SPA (vanilla HTML/CSS/JS) · Node.js built-in modules only · SQLite via `node:sqlite` |
| Companion docs | [PRD.md](PRD.md) · [README.md](README.md) · [VERIFICATION.md](VERIFICATION.md) |

## 1. Architecture — zero level (context)

The product is three parts plus documentation. A branch staff member uses the **web dashboard** in a desktop browser; the dashboard calls the **backend API** over HTTP/JSON; the API reads and writes a single **SQLite database file** and also serves the dashboard itself, so the whole system deploys as one Node.js process. There are no other runtime services, no queues and no third-party APIs.

```
[ Branch staff: manager / agent / negotiator ]
          │  desktop browser
          ▼
[ Web dashboard (web/) ] ── HTTP JSON, Bearer token ──▶ [ Node.js API (backend/) ]
                                                                      │ node:sqlite
                                                                      ▼
                                                            [ SQLite file (backend/data/) ]
```

Consistency with the companion Property App is by data, not by shared code: same branch, same 14 listings, same slot grid (`SLOT_TIMES`), same filter semantics and the same `KEY-` reference scheme, so a viewing booked in either product reads identically on branch paperwork.

Trust boundaries: the browser is untrusted (all validation and all role checks repeat server-side); the API is the only writer to the database; passwords and tokens never leave the API except the session token returned once at sign-in.

## 2. Architecture — level 1 (containers)

| Container | Technology | Responsibility |
|---|---|---|
| `web/` | Vanilla HTML/CSS/JS, hash routing, `fetch` | 15 views, sidebar navigation, session state, forms for every workflow |
| `backend/` | Node.js ≥ 22.5, `node:http` only for transport | Routing, auth + role guards, validation, business rules (filters, availability, conflicts, valuation flow, live alert matching, aggregates), dashboard static hosting, seeding |
| `database/` | SQLite (via `node:sqlite` `DatabaseSync`) | 12 tables; canonical `schema.sql` + reviewable `seed.sql` mirror the runtime DDL/seed |
| `tests/` | Node.js script using global `fetch` + `child_process` | Live verification: spawns the server on a fresh DB and runs 50 checks |
| `preview/` | Static HTML + Python/PIL renderer | Screenshot production for the portfolio package (15 × 1440×900 PNGs) |

## 3. Architecture — level 2 (backend components)

`backend/src/` is layered, mirroring the other products in this portfolio series:

- **`server.js`** — creates the HTTP server (`PORT`/`HOST` env, default 4000), graceful SIGTERM/SIGINT shutdown.
- **`app.js`** — a tiny explicit router plus static hosting. Route modules export `[method, pattern, ...handlers]` arrays; patterns support `:param` segments; middleware (`requireAuth`, and the `requireRole(...)` guard factory) runs via `next()`. `createApp()` opens the DB and seeds before serving. `/health` and `/api/v1/health` are handled here, as are `GET /`, `/styles.css` and `/app.js` from `web/`.
- **`db.js`** — opens/creates the SQLite file (`DB_PATH` env override), sets WAL + foreign keys, applies the schema with `CREATE TABLE IF NOT EXISTS` (idempotent migrations).
- **`seed.js` / `seed-data.js`** — content loader and content. Seeding only fills empty tables, so restarts are safe. Seeds 5 staff, 7 landlord/vendor clients, 14 properties with 56 images, 8 applicants, 3 tenancies, 8 viewings (fixed `KEY-SEEDxx` references), 5 valuations (`KEY-VALxx`), 4 alerts, 6 messages and the branch settings row.
- **`routes/`** — one module per resource (§5). Routes shape database rows into API DTOs (camelCase, GBP formatting, nested agent/applicant/property objects) so the dashboard never sees snake_case or pence.
- **`middleware/`** — `auth.js` (Bearer token → `req.user` with role; `requireRole` factory), `validate.js` (email/date/time/required/id helpers), `errors.js` (`ApiError` + central handler; unknown errors become a safe 500).
- **`utils/`** — `respond.js` (JSON envelope `{ok, data}` / `{ok:false, error:{code, message}}`, CORS headers, 1 MB body cap, JSON body parsing), `tokens.js` (scrypt hashing, session tokens, `KEY-` reference generator).

Request lifecycle: `server → app (static? health? route match) → requireAuth → requireRole (where gated) → handler (validate → query → shape) → respond`. Any thrown `ApiError` or unexpected error is funnelled to `handleError`.

## 4. Architecture — level 2 (web components)

- **`index.html`** — the shell: sidebar (brand, nav mount, signed-in user, sign-out) + `<main>` view mount + toast. Deliberately thin; all views render from `app.js`.
- **`styles.css`** — the design system: deep green `#123524`, green-2 `#1E5B3F`, brass `#C5A253`, cream `#F7F3EC`, card/table/pill/stat/form/slot components and the split sign-in layout. Status meaning is always text + colour, never colour alone.
- **`app.js`** — one file, structured as: session state + `api()` fetch wrapper (base `/api/v1`, bearer injection, envelope unwrapping, typed errors with status/code) → shared helpers (`esc`, `pill`, toasts) → one render function per view (15) → a hash router. Every view calls the API; there is no bundled or hard-coded business data in the dashboard. The router restores the session via `GET /auth/me` on load and returns to Sign in on any 401.
- **View ↔ endpoint wiring** is listed in §8.

## 5. API contract — every endpoint (40)

Base: `/api/v1`. Envelope: success `{ok:true, data:{…}}`; failure `{ok:false, error:{code, message}}`. Auth: **A** = bearer token required (all data routes), **A+role** = token plus the named roles.

| # | Method & path | Auth | Success | Errors of note |
|---|---|---|---|---|
| 1 | `GET /health` (also `/api/v1/health`) | Public | `{service, status, activeListings, time}` | — |
| 2 | `POST /auth/login` | Public | `{token, user{id, fullName, email, phone, title, role}}` | 401 `INVALID_CREDENTIALS`, 422 |
| 3 | `GET /auth/me` | A | `{user}` | 401 |
| 4 | `PUT /auth/profile` | A | `{user}` | 401 |
| 5 | `POST /auth/logout` | A | `{signedOut:true}` (session row deleted) | 401 |
| 6 | `GET /dashboard` | A | `{stats{…12 counts}, todaysViewings[], upcomingViewings[≤5], valuationPipeline[], unreadMessages[≤4]}` | 401 |
| 7 | `GET /properties` | A | `{properties[], count}` — filters: `listingType, area, minPrice, maxPrice` (£ units), `minBedrooms, propertyType, tenure, keyword, status, agentId, sort` (`price_asc`/`price_desc`/`beds_desc`) | 401 |
| 8 | `GET /properties/:id` | A | `{property}` (agent, landlord, images, viewingCount nested) | 404 |
| 9 | `POST /properties` | A + manager/agent | 201 `{property}` | 403 `FORBIDDEN` (negotiator), 422 |
| 10 | `PATCH /properties/:id` `{priceGbp?/pricePence?, status?, featured?}` | A + manager/agent | `{property}` | 403, 404, 422 |
| 11 | `GET /areas` | A | `{areas[{name, listings, fromGbp}]}` | 401 |
| 12 | `GET /staff` | A | `{staff[], count}` each with live `activeListings`, `upcomingViewings` | 401 |
| 13 | `GET /staff/:id` | A | `{member}` | 404 |
| 14 | `GET /availability?agentId&date` | A | `{date, agentId, slots[{time, available}], closed, closedReason?}` | 422 bad agent/date |
| 15 | `POST /viewings` `{propertyId, applicantId, agentId?, date, time, notes?}` | A | 201 `{viewing}` with `KEY-` reference | 404 property/applicant, 422 past/non-slot/unavailable-status, **409 `SLOT_TAKEN`** |
| 16 | `GET /viewings` | A | `{viewings[], count}` — filters: `date, from, to, agentId, propertyId, applicantId, status` | 401 |
| 17 | `GET /viewings/:id` | A | `{viewing}` (property, applicant, agent nested) | 404 |
| 18 | `PATCH /viewings/:id/cancel` | A | `{viewing}` status cancelled | 404, 409 `ALREADY_CANCELLED` |
| 19 | `PATCH /viewings/:id/reschedule` `{date, time}` | A | `{viewing}` | 404, 409 `SLOT_TAKEN` / `ALREADY_CANCELLED` |
| 20 | `PATCH /viewings/:id/complete` `{feedback?}` | A | `{viewing}` status completed | 404, 409 `ALREADY_CANCELLED` |
| 21 | `GET /applicants` | A | `{applicants[], count}` — filters: `type, status, keyword`; each with `viewingCount`, `alertCount` | 401 |
| 22 | `GET /applicants/:id` | A | `{applicant}` + `viewings[]`, `alerts[]`, `tenancies[]` | 404 |
| 23 | `POST /applicants` | A | 201 `{applicant}` | 422 |
| 24 | `PATCH /applicants/:id` `{status?, notes?}` | A | `{applicant}` (full record) | 404, 422 |
| 25 | `GET /valuations` | A | `{valuations[], count}` — filters: `status, assignedStaffId` | 401 |
| 26 | `GET /valuations/:id` | A | `{valuation}` | 404 |
| 27 | `POST /valuations` `{address, postcode, propertyType, bedrooms, timeline, sellerName?, …, assignedStaffId?}` | A | 201 `{valuation}` with `KEY-` reference | 422 |
| 28 | `PATCH /valuations/:id` `{status?, estimatedValueGbp?, assignedStaffId?, notes?}` | A | `{valuation}` | 404, 422, **409 `INVALID_TRANSITION`** (backward move) |
| 29 | `GET /alerts` | A | `{alerts[], count}` each with live `matches` + `matchingProperties[]`; optional `?applicantId` | 401 |
| 30 | `POST /alerts` `{name, applicantId?, listingType?, area?, minPrice?, maxPrice?, minBedrooms?, propertyType?}` | A | 201 `{alert}` with live matches | 404 applicant, 422 |
| 31 | `DELETE /alerts/:id` | A | `{deleted:true}` | 404 |
| 32 | `GET /landlords` | A | `{landlords[], count}` — optional `?type`; each with live `listings` count | 401 |
| 33 | `GET /landlords/:id` | A | `{landlord}` + `properties[]`, `tenancies[]` | 404 |
| 34 | `POST /landlords` | A | 201 `{landlord}` | 422 |
| 35 | `GET /messages` | A | `{messages[≤100], count, unreadCount}` — filters: `direction, unread=1` | 401 |
| 36 | `POST /messages` | A | 201 `{message}` | 422 |
| 37 | `PATCH /messages/:id/read` | A | `{updated:true}` | 404 |
| 38 | `GET /reports/summary` | A | `{listingsByStatus, listingsByArea, listingsByType, viewingsByStatus, valuationFunnel, valuationConversion, activeRentRollGbp, workload[]}` | 401 |
| 39 | `GET /settings` | A | `{settings}` | 401 |
| 40 | `PUT /settings` | A + manager | `{settings}` | 403 (non-manager) |

## 6. Data model (12 tables)

Canonical DDL: `database/schema.sql` (mirrored in `backend/src/db.js`). Money is integer **pence** (asking price, or monthly rent for lettings).

| Table | Key columns & constraints |
|---|---|
| `staff` | id PK, full_name, email UNIQUE, phone, title, role ∈ manager/agent/negotiator, patch, password_hash (scrypt `salt:hash`), active |
| `sessions` | token PK, staff_id FK→staff CASCADE, expires_at |
| `landlords` | id PK, full_name, email, phone, address, client_type ∈ landlord/vendor/both, notes — landlords **and** vendors in one client table |
| `properties` | id PK, title, area, postcode, listing_type ∈ buy/rent, property_type, price_pence, bedrooms, bathrooms, tenure, description, features (`\|`-separated), epc_rating, council_tax_band, status ∈ available/under_offer/sold_stc/let_agreed, featured, colour, agent_id FK→staff, landlord_id FK→landlords SET NULL, listed_on, active |
| `property_images` | id PK, property_id FK CASCADE, label, colour, sort_order (4 seeded per property) |
| `applicants` | id PK, full_name, email, phone, applicant_type ∈ buyer/tenant/seller, status ∈ active/viewing/offer/let_agreed/archived, max_budget_pence, min_bedrooms, preferred_areas, notes, registered_on |
| `tenancies` | id PK, property_id FK, tenant_id FK→applicants, monthly_rent_pence, start_date, end_date, status ∈ active/ending/ended |
| `viewings` | id PK, reference UNIQUE (`KEY-` + 6 hex), property_id FK, applicant_id FK SET NULL, agent_id FK→staff (the conducting agent), viewing_date, start_time, status ∈ confirmed/cancelled/completed, notes, feedback, plus a **partial UNIQUE index on (agent_id, viewing_date, start_time) WHERE status != 'cancelled'` (see §6 note) |
| `valuations` | id PK, reference UNIQUE (`KEY-`), seller_name/email/phone, address, postcode, property_type, bedrooms, timeline, status ∈ requested/booked/completed/instructed/cancelled, preferred_date, estimated_value_pence, assigned_staff_id FK→staff SET NULL, notes |
| `alerts` | id PK, applicant_id FK CASCADE (nullable for branch-level searches), name, listing_type, area, min_price/max_price (£ units, 0 = unset), min_bedrooms, property_type, active |
| `messages` | id PK, direction ∈ inbound/outbound, channel, from_name, to_name, applicant_id/landlord_id/staff_id FKs SET NULL, subject, body, is_read |
| `branch_settings` | id PK CHECK (id = 1) — single-row branch identity: branch_name, address, phone, email, opening_hours, note |

Indexes: properties search composite, viewings by agent+date and by property, alerts by applicant, messages by read state, tenancies by tenant, plus the partial unique viewing index.

**Constraint note:** the double-booking guard is a *partial* unique index (`WHERE status != 'cancelled'`), not a plain table constraint. A plain constraint would keep a cancelled viewing's slot occupied forever at the database level even though the API reports it free; the partial index makes the database rule identical to the API rule — one live viewing per conducting agent per slot, and a cancelled slot is genuinely re-bookable. This is exercised end-to-end in VERIFICATION.md (booking → 409 → cancel → slot free → re-booked under a new reference).

## 7. Business rules (server-enforced)

1. **Filters compose by AND** and run in SQL; prices compare in pence after £→pence conversion. The search implementation is intentionally identical to the Property App's, so counts agree across products.
2. **Roles gate writes, not reads:** any signed-in staff member can read everything in the branch; creating/updating listings needs manager or agent; branch settings writes need manager. Violations return `403 FORBIDDEN` (verified live for the negotiator role).
3. **Viewing agent is explicit but defaulted:** the booking may name any branch staff member as conductor; when omitted, the listing's selling agent is used. Conflicts are per conducting agent.
4. **Slot grid:** 10 fixed times (`SLOT_TIMES`), no Sundays, no past dates, no past times today.
5. **Status gate:** properties not `available` refuse new viewings with 422.
6. **Cancel frees the slot** (availability and the partial index both exclude cancelled rows); reschedule re-checks conflicts excluding self; double-cancel and rescheduling a cancelled viewing return 409.
7. **Valuation flow is forward-only:** `requested → booked → completed → instructed`; any backward or skipping-back move returns `409 INVALID_TRANSITION`; an instructed valuation cannot be cancelled. Estimates are accepted in pounds at the edge and stored in pence.
8. **Alert matches are computed, never stored** — `GET /alerts`, the dashboard total and the applicant record all count against current listings at read time, so counts cannot go stale (the same rule as the Property App).
9. **Aggregates are computed, never cached:** dashboard stats, reports, staff workload, landlord listing counts and applicant viewing/alert counts are SQL aggregates at read time.
10. **Sessions end on logout:** the session row is deleted; the old token returns 401 (verified live).

## 8. Views ↔ endpoints map (15 views)

| View | Endpoints used |
|---|---|
| Sign in | `POST /auth/login` |
| Dashboard | `GET /dashboard`, `GET /messages?unread=1` (nav badge) |
| Listings | `GET /properties` (full filter set), `GET /areas`, `GET /staff` (filter pickers) |
| Listing Detail | `GET /properties/:id`, `GET /viewings?propertyId=`, `PATCH /properties/:id` |
| New Listing | `GET /staff`, `GET /landlords`, `POST /properties` |
| Viewings Diary | `GET /viewings?from=&to=`, `GET /staff`, `GET /availability` (per agent) |
| Viewing Detail | `GET /viewings/:id`, reschedule, cancel, complete |
| Applicants & Tenants | `GET /applicants` (filters), `POST /applicants` |
| Applicant Record | `GET /applicants/:id`, `PATCH /applicants/:id`, `GET /properties`, `GET /staff`, `POST /viewings` |
| Valuations | `GET /valuations` (+ `?status=`), `POST /valuations`, `PATCH /valuations/:id` (advance) |
| Alerts & Matches | `GET /alerts`, `GET /applicants`, `POST /alerts`, `DELETE /alerts/:id` |
| Landlords | `GET /landlords`, `GET /landlords/:id` (per client), `POST /landlords` |
| Messages | `GET /messages`, `POST /messages`, `PATCH /messages/:id/read` |
| Reports | `GET /reports/summary` |
| Settings | `GET /settings`, `PUT /settings`, `GET /auth/me`, `PUT /auth/profile`, `POST /auth/logout` |

## 9. Build & run

```bash
cd backend && node src/seed.js && node src/server.js   # dashboard + API on PORT (default 4000)
node tests/live-test.js                                 # 50-check live suite (fresh DB, port 4395)
python3 preview/make_screenshots.py                     # regenerates screenshots/
```

Environment: `PORT`, `HOST`, `DB_PATH`, `TOKEN_TTL_HOURS` (default 72) — see `backend/.env.example`. No build step and no npm installs anywhere: the backend has zero dependencies and the dashboard is static files served by the API process.

## 10. Testing

- **Live verification suite (executed, recorded in VERIFICATION.md):** `tests/live-test.js` spawns the server on a fresh database (port 4395) and runs **50 checks, all passing**: health + dashboard hosting, 401 cases, three role logins, exact filter subsets (buy+Didsbury=2, rent ≤£1,300=3, buy 4+bed=3, Flat=4, Leasehold=4, keyword "station"=4, available=12, price-ascending order), areas, listing detail, availability, booking (`KEY-D8AC63`), same-agent double-book → **409**, different-agent same slot → 201, cancel → slot free → re-book (`KEY-AFB031`), under-offer viewing → 422, valuation create (`KEY-E0EB6C`) → booked → completed (£365,000) → backward move **409** → instructed, seeded alert match counts (1/1/1/2) cross-checked against a direct search, dashboard + reports aggregates (rent roll £1,350 pcm; conversion 2 of 3), role gates (negotiator 403 ×2, manager settings 200, agent listing 201 → count 15), logout → token 401.
- **Syntax:** `node --check` on all 24 JavaScript files (backend, web, tests) — passed.
- **Test cases for a dev machine (spec):** TC-01 two concurrent `POST /viewings` for the same agent slot → exactly one 201, one 409; TC-02 expired token → 401 `SESSION_EXPIRED`; TC-03 Sunday availability → `closed=true`; TC-04 alert match count changes after a new matching listing is created via `POST /properties`; TC-05 valuation cancel from `requested` succeeds, from `instructed` → 409; TC-06 seed re-run → counts unchanged; TC-07 dashboard loads with JavaScript disabled → shell explains sign-in requires the app script (progressive note, not a data leak).

## 11. Security

- Passwords: scrypt (Node default cost) with a 16-byte random salt per staff member, stored as `salt:hash`; verification uses `timingSafeEqual`.
- Sessions: 256-bit random opaque tokens, server-side rows with 72-hour expiry, deleted on logout; no JWT, nothing trusted from the client — including the role, which is read from the staff row joined to the session on every request.
- All queries are parameterised (`prepare` + bound values) — no string-built SQL except fixed column/operator fragments in search ordering and the alert match counter, whose values are always bound.
- Body size capped at 1 MB; malformed JSON → 400 `INVALID_JSON`; unknown errors → generic 500 with server-side logging only.
- CORS is open (`*`) for the portfolio build; a production deployment restricts origins, terminates TLS in front of the API and provisions staff accounts through an admin flow rather than seeding.
- No payment or client-money data is held; tenancy rents are records of agreements, not transactions.

## 12. Complete file inventory (54 files)

```
PRD.md
PROJECT-DETAILS.md            (portfolio entry + LinkedIn draft)
README.md
TRD.md                        (this file)
VERIFICATION.md
backend/.env.example
backend/README.md
backend/package.json
backend/src/app.js
backend/src/db.js
backend/src/middleware/auth.js
backend/src/middleware/errors.js
backend/src/middleware/validate.js
backend/src/routes/alerts.js
backend/src/routes/applicants.js
backend/src/routes/auth.js
backend/src/routes/dashboard.js
backend/src/routes/landlords.js
backend/src/routes/messages.js
backend/src/routes/properties.js
backend/src/routes/reports.js
backend/src/routes/settings.js
backend/src/routes/staff.js
backend/src/routes/valuations.js
backend/src/routes/viewings.js
backend/src/seed-data.js
backend/src/seed.js
backend/src/server.js
backend/src/utils/respond.js
backend/src/utils/tokens.js
database/README.md
database/schema.sql
database/seed.sql
preview/index.html
preview/make_screenshots.py
screenshots/01-sign-in.png … 15-settings.png   (15 PNGs, one per view)
tests/live-test.js
web/app.js
web/index.html
web/styles.css
```

Runtime artefacts intentionally excluded: `backend/data/` (SQLite file, recreated by seeding) and `node_modules/` (there are no dependencies to install).
