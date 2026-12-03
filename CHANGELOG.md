# Changelog

All notable changes to **Keystone Estates Property Management SaaS** will be documented in this file.

This project adheres to [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Maintained by [SPManchester Private Limited](https://www.spmanchester.com)**  
> Author: Sayed Mudassar Akbar

---

## [1.0.0] — 2026-11-11

### 🎉 Initial Release

#### Added — Auth & Roles
- Staff authentication with `email + password`; passwords hashed with scrypt and per-user random salts via `node:crypto`
- Opaque expiring bearer session tokens stored in SQLite; configurable TTL (default 72 hours)
- Three role levels: `manager`, `agent`, `negotiator` — enforced server-side on every gated route
- `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile`, `POST /auth/logout`
- 5 seeded staff accounts (1 manager, 3 agents, 1 negotiator)

#### Added — Dashboard
- Single aggregate `GET /dashboard` call: headline counts (listings by status, upcoming viewings, open valuations, applicants, tenancies, unread messages, total live alert matches), next viewings, valuation pipeline and unread inbox items

#### Added — Listings & Filters
- 14 seeded listings (9 for sale, 5 to let) shared with the Keystone Estates Property App
- Composable filter set: listing type, area, price range, minimum bedrooms, property type, tenure, keyword, sort **plus** branch-only status and agent filters; all compose by AND in SQL
- Full listing detail: price hero, beds/baths/EPC/council tax, features, gallery labels, selling agent, vendor/landlord, listing date, viewing history
- Price/status/featured updates (manager or agent role only)
- New listing intake (`POST /properties`) — immediately searchable in branch search

#### Added — Viewings Diary
- Per-agent day diary with live availability grid (10 slots/day, closed Sundays)
- `GET /availability` excludes taken slots and past times on the current day
- `POST /viewings` — booking returns a `KEY-` reference; validates against registered applicant and listed property
- Double-booking protection: API availability check **plus** partial unique index on `(agent_id, viewing_date, start_time)` for non-cancelled rows; clash returns `409 SLOT_TAKEN`
- Cancel, reschedule, complete with feedback — cancel frees the agent's slot immediately
- Full viewing detail joining applicant, property, agent and status history

#### Added — Applicant & Tenant Register
- Unified register for buyers, tenants and sellers: contact details, budget (asking or pcm), minimum bedrooms, preferred areas, status pipeline, notes
- Filterable by type, status and keyword
- Applicant record view joining requirements, viewings, saved-search alerts and tenancy
- 8 seeded applicants (4 buyers, 4 tenants)

#### Added — Valuation Pipeline
- Forward-only progression: `requested → booked → completed → instructed`; backward moves return `409 INVALID_TRANSITION`; cancellation guarded separately
- Valuation carries seller details, address, type, bedrooms, timeline, assignee and optional estimate
- Estimates stored as integer pence; formatted to GBP at the API edge

#### Added — Alerts with Live Match Counts
- Saved searches per applicant using the full listing filter set
- Match count + matching listings computed **live** against current listings on every read (never stored)
- Create and delete alerts from the branch

#### Added — Landlords & Vendors
- Client register with type (`landlord / vendor / both`), contact details, notes
- Client record joins their listings and tenancies
- 7 seeded clients including Northgate Lets Ltd (4 listings, active tenancies)

#### Added — Branch Inbox
- Inbound enquiries, outbound replies and phone notes with direction, channel, linked applicant/landlord
- Unread count surfaced in sidebar navigation
- Mark-as-read and message logging
- 6 seeded messages (3 unread)

#### Added — Live Reports
- Stock by status, area (with average price) and type (with totals)
- Diary throughput by status
- Valuation funnel: valued → instructed conversion
- Active rent roll from live tenancies
- Per-staff workload (listings, viewings, open valuations)
- All aggregated per read — never stale

#### Added — Branch Settings
- Branch name, address, phone, email, opening hours, redress/client-money note
- Write access restricted to manager role; negotiator write returns `403 FORBIDDEN`
- Per-user profile update (`PUT /auth/profile`) open to any staff member

#### Added — Design System
- Single CSS stylesheet: deep green `#123524`, brass `#C5A253`, warm cream `#F7F3EC`
- Dark sidebar navigation with unread badge
- Price typography, status pills (never colour-only), availability grid with struck-through taken slots

#### Added — Infrastructure
- Node.js 22.5+ built-in modules only: `node:http`, `node:sqlite`, `node:crypto` — zero runtime dependencies
- SQLite database, 12 tables; schema + seed included; server auto-seeds on first start
- Parameterised SQL throughout; no string-interpolated queries
- 50-check live test suite (`tests/live-test.js`); exit 0 = all passed
- 15 view screenshots at 1440×900
- Full PRD and TRD documentation

---

## Upcoming

### [1.1.0] — Planned

- Portal feed publishing (Rightmove BLM / Zoopla) from the listings module
- Email/SMS confirmations for viewing bookings and valuation follow-ups from the inbox
- Rate limiting on the login endpoint

### [1.2.0] — Planned

- Offer management and sales progression (chain tracking, milestone dates)
- Tenancy progression (referencing, move-in checklist, rent schedule)

### [2.0.0] — Roadmap

- Multi-branch support: branch switcher, cross-branch reports, head-office roles
- Landlord statements and contractor maintenance workflow

---

*Built and maintained by [SPManchester Private Limited](https://www.spmanchester.com) — [info@spmanchester.com](mailto:info@spmanchester.com)*
