# Project Details — Keystone Estates Property Management SaaS

| Field | Detail |
|---|---|
| Project | Keystone Estates — Property Management SaaS (`spm-saas-property-management`) |
| Service line | SPManchester — Software Development (SaaS #5 of 10) |
| Business | Keystone Estates — estate & letting agent, Stockport & South Manchester |
| Delivered | 11 November 2026 |
| GitHub | [GitHub link] — repository to be created from this package (placeholder) |
| Status | Complete product, live-verified (see VERIFICATION.md) |

## What was built

The branch system behind the Keystone Estates Property App: a desktop dashboard SaaS with **15 views**, its own zero-dependency Node.js REST API (**40 endpoints**) and an SQLite database (**12 tables**), seeded with the same branch the app serves — 5 staff, 14 listings, 8 applicants, 7 landlord/vendor clients, a working diary, valuation pipeline and inbox.

Staff sign in with **role-based accounts** (manager / agent / negotiator — enforced on the server, not just in the UI) and run the branch from one workspace. The **viewings diary** books applicants into per-agent slots with `KEY-` references and makes double-booking impossible — the API checks and a partial unique database index both enforce it, returning `409 SLOT_TAKEN`, and cancelling frees the slot for immediate re-booking (proven end-to-end). **Listings** use exactly the app's composable filters plus branch status/agent filters, so the branch and the app always count the same book the same way. **Valuations** move through a forward-only pipeline (requested → booked → completed → instructed; backward moves return `409`). **Saved-search alerts** belong to applicants and their match counts — and matching listings — are computed live on every read. **Reports** (stock, diary throughput, valuation conversion, rent roll, workload) are live aggregates, never cached figures.

## Why it matters (the pitch)

The Property App wins the agent its audience; this SaaS is what makes the branch able to keep the promise. Together they are the two-product story SPManchester can pitch to any independent agent: your customers get a branded app; your team gets a system where a viewing cannot be double-booked, a valuation cannot quietly go backwards or unowned, and the manager's funnel question answers itself. It is also the honest shape of most small-business software: one focused system per business, built on a boring, dependable stack — Node.js built-ins and SQLite, zero dependencies to patch — that a small team can actually run.

## Highlights

- **40 endpoints, zero npm dependencies** — the backend runs anywhere Node 22.5+ runs, using only `node:http`, `node:sqlite`, `node:crypto`, and it serves the dashboard itself: one process is the whole product.
- **Verified live, not just written** — a saved 50-check suite (`tests/live-test.js`) runs against a fresh database: exact filter subsets, booking `KEY-D8AC63`, double-book **409**, cancel → slot freed → re-booked as `KEY-AFB031`, valuation `KEY-E0EB6C` progressed to instructed with a backward move refused (**409**), alert match counts 1/1/1/2 cross-checked against direct search, role gates (negotiator **403** ×2), and session lifecycle.
- **Roles with teeth** — negotiators can work the diary and the register but cannot create listings or touch branch settings; the API, not the menu, enforces it.
- **Two products, one branch** — same listings, areas (Didsbury, Bramhall, Cheadle…), prices, slot grid and `KEY-` references as the Property App, so the portfolio tells one continuous story from consumer app to branch system.
- **Nothing cached, nothing stale** — alert matches, dashboard counts, staff workload, rent roll and conversion rates are all computed at read time.
- **15 views, 15 screenshots** — one rendered 1440×900 PNG per view via the PIL renderer in `preview/`, with figures that match the live Reports output.
- **Docs as a deliverable** — PRD (17 functional requirements with acceptance criteria, KPIs, roadmap) and TRD (architecture zero→high, full endpoint contract, data model, complete file inventory, security, test cases).

## Portfolio entry (for spmanchester.com/projects)

**Keystone Estates — Property Management SaaS · Software Development**

A complete branch system for a Stockport & South Manchester estate agent: role-based staff accounts, the listing book with app-identical filters, a viewings diary that cannot double-book an agent, an applicant & tenant register, a forward-only valuation pipeline, saved-search alerts with live match counts, landlords, a branch inbox and live reporting — desktop web dashboard, custom Node.js API and SQLite database, designed and built end-to-end by SPManchester. 15 views, 40 API endpoints, fully working and verified.

## LinkedIn post draft

🏡 New build from SPManchester: the **Keystone Estates Property Management SaaS** — the branch system behind our Keystone Property App 🔑

The app faces home-seekers. This is where the branch team actually works:

✅ Role-based sign-in — manager, agent, negotiator — enforced by the API, not just the menus
✅ The listing book with the same filters as the app, so branch and app counts always agree
✅ A viewings diary that refuses to double-book an agent (we tested the clash: HTTP 409 — and a cancelled slot re-books instantly)
✅ A valuation pipeline that only moves forward: requested → booked → completed → instructed
✅ Applicant alerts whose match counts recount themselves against today's listings on every read
✅ Reports that are live aggregates — stock, diary, conversion, rent roll, workload — never a stale export

Built end-to-end by our team: a desktop dashboard, a custom Node.js API with 40 endpoints and **zero dependencies**, and an SQLite database with 12 tables. 15 views, every one wired to the live backend, and a 50-check verification suite that passes against a fresh database.

If your business runs on spreadsheets, a paper diary and good intentions, this is what one focused system looks like.

Full project, screenshots and source: [GitHub link] · More of our work: spmanchester.com/projects

#SoftwareDevelopment #SaaS #PropTech #Manchester #EstateAgents #SPManchester

## Package contents

`web/` (3 files) · `backend/` (25 files) · `database/` (3 files) · `tests/` (live suite) · `preview/` (screenshot index + renderer) · `screenshots/` (15 PNGs) · README.md · PRD.md · TRD.md · VERIFICATION.md · this file. **54 files in total.**
