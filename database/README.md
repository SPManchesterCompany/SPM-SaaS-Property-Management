# Database — Keystone Estates Property Management

SQLite database accessed through Node's built-in `node:sqlite` (`DatabaseSync`). The file is created automatically at `backend/data/keystone-property-management.sqlite` (override with `DB_PATH`).

- **`schema.sql`** — canonical DDL for all 12 tables plus indexes. `backend/src/db.js` mirrors it so the server is self-contained.
- **`seed.sql`** — a reviewable dump of the seeded content (branch staff with password hashes omitted — hashes are generated at seed time from the documented password `Keystone2026!`; listings, landlords, applicants, tenancies, viewings, valuations, alerts, messages, branch settings). The executable seed is `backend/src/seed.js` + `seed-data.js`, which only fills empty tables so restarts are safe.

## Tables (12)

`staff` (branch team with roles manager/agent/negotiator) · `sessions` (expiring bearer tokens) · `landlords` (landlords & vendors) · `properties` (the branch book) · `property_images` · `applicants` (buyers, tenants, sellers) · `tenancies` · `viewings` (KEY- references, partial unique index prevents agent double-booking) · `valuations` (KEY- references, forward-only pipeline) · `alerts` (saved searches; matches computed live, never stored) · `messages` (branch inbox) · `branch_settings` (single-row branch identity)

Money is always integer pence. Viewing and valuation references share the `KEY-` prefix with the Keystone Estates Property App so branch paperwork matches across products.
