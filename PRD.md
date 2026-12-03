# Product Requirements Document — Keystone Estates Property Management SaaS

| Field | Detail |
|---|---|
| Product | Keystone Estates — Property Management SaaS |
| Client business | Keystone Estates — estate & letting agent, Stockport & South Manchester |
| Built by | SPManchester — Software Development |
| Version | 1.0 · 11 November 2026 |
| Companion docs | [TRD.md](TRD.md) (how it is built) · [README.md](README.md) · [VERIFICATION.md](VERIFICATION.md) |
| Companion product | Keystone Estates — Property App (SPManchester Mobile App Development #5): the consumer app and this SaaS share the branch, the 14 listings, the viewing slot grid and the `KEY-` reference scheme |

## 1. The market problem

An independent estate & letting branch runs on disconnected tools: listings live on the portals and a spreadsheet, the viewing diary is a paper book or a shared calendar with no conflict protection, applicants' requirements sit in email threads, valuations are chased from memory, and the "alerts list" is a notebook. The consequences are concrete and expensive: a negotiator double-books a viewing day, a valuation request goes cold because nobody owned the follow-up, a new instruction never reaches the registered buyers who asked for exactly that home, and the branch manager cannot answer "how is the funnel?" without a morning of digging.

Commercial CRM suites solve this at enterprise prices and enterprise complexity. A single-branch agent needs the branch workflows themselves — book, diary, register, pipeline, alerts, clients, inbox, reports — in one place, priced and shaped for one branch.

## 2. Product vision

**One branch workspace where the book, the diary, the register and the valuation pipeline are the same data — so nothing is double-booked, no valuation slips backwards or goes unowned, and every saved search recounts its matches against today's listings automatically.**

## 3. Target users (personas)

| Persona | Role in the branch | What they need from the SaaS |
|---|---|---|
| **Branch manager (Eleanor)** | Owns the branch P&L and compliance | A live dashboard and honest reports; control of branch settings; sight of every pipeline stage without asking |
| **Senior sales agent (Charlotte)** | Runs Didsbury & Chorlton sales | Her listings, her diary with no clashes, viewing feedback captured the same day |
| **Lettings manager (Marcus)** | Runs Stockport & Heaton Moor lettings | Tenant register, tenancies and rent roll; landlord updates without spreadsheet exports |
| **Sales negotiator (Priya)** | Books and conducts viewings | A diary that refuses double-bookings, applicant records with requirements to hand, fast rebooking when plans change |
| **Valuations consultant (Tom)** | Wins instructions | A valuation pipeline that shows exactly what is requested, booked, completed and instructed — and cannot silently regress |

## 4. Goals & KPIs

| KPI | Target (first 6 months live) | Measured by |
|---|---|---|
| Double-booked viewings | 0 | Guaranteed by API check + DB constraint |
| Valuation follow-up | 100% of requests assigned and progressed within 2 working days | `valuations` stage + assignee |
| Valuation → instruction conversion | ≥ 40% of completed valuations | Reports funnel (seeded baseline: 50%) |
| Alert freshness | 100% of alert views show counts computed that day | Counts are computed per read, never stored |
| Diary utilisation | ≥ 70% of Saturday slots filled | Viewings ÷ slot grid |
| New instruction → matched applicants | Every listing checked against active alerts within 1 day | Alerts & Matches view |
| Reporting effort | Branch figures available in < 1 minute, no exports | Reports view is live aggregates |

Portfolio KPI for SPManchester: the complete package (dashboard, API, database, PRD/TRD, 15 screenshots) is listed in the SPManchester portfolio and used in at least one pitch to an estate or letting agent, alongside the Property App as a two-product story.

## 5. Functional requirements

Priority: **Must** = ships in v1.0 · **Should** = expected in a live client build · **Could** = roadmap (§7).

### FR-01 — Staff accounts, sessions & roles (Must)
Branch staff sign in with email + password; passwords are scrypt-hashed; sessions are opaque expiring tokens. Three roles — manager, agent, negotiator — are enforced server-side: listing create/update requires manager or agent; branch-settings writes require manager; all other work is open to any signed-in staff member.
*Acceptance (verified live): all three roles sign in; a negotiator creating a listing receives 403 FORBIDDEN; a negotiator editing branch settings receives 403; the manager succeeds; signing out ends the session (old token → 401).*

### FR-02 — Branch dashboard (Must)
One aggregate call returns headline counts (listings by state, upcoming viewings, open valuations, applicants, tenancies, unread messages, total live alert matches), the next viewings, the valuation pipeline and unread inbox items.
*Acceptance (verified live): on the seeded branch the dashboard reports 14 listings, 12 available, 3 unread messages and alert totals that agree with the Alerts view.*

### FR-03 — Listing search with composable filters (Must)
Search the branch book with the Property App's filter set (listing type, area, price range, minimum bedrooms, property type, tenure, keyword, sorting) plus branch-only status and agent filters; filters compose by AND and run in SQL.
*Acceptance (verified live): buy + Didsbury = 2; rent ≤ £1,300 pcm = 3; buy + 4+ beds = 3; type Flat = 4; tenure Leasehold = 4; keyword "station" = 4; status available = 12; price-ascending sort begins £235,000 → £295,000 → £310,000 — identical to the app's published counts.*

### FR-04 — Listing detail & management (Must)
Full listing record: price hero, beds/baths/EPC/council tax, features, gallery labels, selling agent, vendor/landlord, listing date and its viewing history. Managers and agents can change price, status and featured flag.
*Acceptance (verified live): listing 1 returns £425,000 with agent Charlotte Reeves and its vendor attached, and 4 gallery entries.*

### FR-05 — New listing intake (Must)
A manager or agent takes on an instruction (title, area, postcode, sale/let, type, price, beds, agent, vendor/landlord, particulars, features) and it is immediately searchable in the branch and consistent with the app's data model.
*Acceptance (verified live): an agent creates a £2,000 pcm Bramhall rental → 201, and the branch total moves 14 → 15.*

### FR-06 — Viewings diary & live availability (Must)
A per-agent day diary plus an availability grid from the branch slot grid (10 slots/day, closed Sundays), excluding taken slots and past times today.
*Acceptance (verified live): before booking, Charlotte's 09:30 on the test Monday is free; after booking it shows taken; Sundays return closed with a reason.*

### FR-07 — Viewing booking with agent-slot conflict protection (Must)
Staff book viewings for a registered applicant against an available listing, choosing the conducting agent (defaulting to the listing's agent). Each booking returns a `KEY-` reference.
*Acceptance (verified live): booking returned KEY-D8AC63; a second booking for the same agent/date/slot — on a different property — returned 409 SLOT_TAKEN; the same slot with a different agent booked successfully; an under-offer home refused with 422.*

### FR-08 — Cancel, reschedule & feedback (Must)
Cancel frees the agent's slot immediately; reschedule re-checks conflicts; completing a viewing records applicant feedback on the record.
*Acceptance (verified live): after cancelling KEY-D8AC63 the 09:30 slot showed free and was re-booked under a new reference, KEY-AFB031; double-cancel returns 409.*

### FR-09 — Applicant & tenant register (Must)
One register for buyers, tenants and sellers: contact details, budget (asking budget or pcm), minimum bedrooms, preferred areas, status pipeline and notes; filterable by type, status and keyword; new applicants can be registered from the branch.
*Acceptance: the seeded register holds 8 people (4 buyers, 4 tenants) whose budgets and areas match their alerts and viewings.*

### FR-10 — Applicant record (Must)
A single record joins the person's requirements, status control, their viewings, their saved-search alerts and any tenancy, and lets staff book a viewing for them in place.
*Acceptance: Sofia Bennett's record shows both seeded viewings, her Didsbury alert and a working booking form.*

### FR-11 — Valuation pipeline (Must)
Valuation requests (from the app funnel or branch intake) carry seller details, address, type, bedrooms, timeline, assignee and an optional estimate. Progression is forward-only through requested → booked → completed → instructed, with cancellation guarded.
*Acceptance (verified live): a created request (KEY-E0EB6C) progressed requested → booked → completed with a £365,000 estimate → instructed; a backward move to booked returned 409 INVALID_TRANSITION.*

### FR-12 — Alerts with live match counts (Must)
Saved searches belong to applicants and use the listing filter set. Listing alerts computes each alert's matches — count and the matching listings — live against current listings on every read. Alerts can be created and deleted from the branch.
*Acceptance (verified live): Didsbury family homes = 1 match (the £425,000 terrace); Bramhall 4-bed = 1; Stockport rentals under £1,000 = 1; investor terraces under £300k = 2; a cross-check search with the Didsbury criteria returns the same count, 1.*

### FR-13 — Landlords & vendors (Must)
Every client the branch holds homes for, with client type (landlord/vendor/both), contact details, notes, their listings and their tenancies in one view; new clients can be added.
*Acceptance: the seeded book shows 7 clients; Northgate Lets Ltd's record joins its 4 listings and the tenancies on them.*

### FR-14 — Branch inbox (Must)
Inbound enquiries, outbound replies and phone notes in one feed with direction, channel, linked applicant/landlord, unread count in the navigation, mark-as-read and message logging.
*Acceptance: the seeded inbox holds 6 messages, 3 unread, matching the dashboard figure.*

### FR-15 — Live reports (Must)
Branch aggregates computed per read: stock by status, area (with average price) and type (with totals), diary throughput by status, valuation funnel with valued→instructed conversion, active rent roll from live tenancies, and per-staff workload (listings, viewings, open valuations).
*Acceptance (verified live): active rent roll is £1,350 pcm (the one active tenancy); after the verification valuation instructs, conversion reports 2 instructed of 3 valued (67%).*

### FR-16 — Branch settings & profile (Must)
Branch name, address, phone, email, opening hours and the redress/client-money note are editable by the manager role only; every staff member can update their own profile and sign out (ending the session immediately).
*Acceptance (verified live): manager PUT succeeds and persists; negotiator PUT returns 403; after logout the old token returns 401.*

### FR-17 — Premium branch presentation (Must)
Deep green + brass identity shared with the Property App, expressed as a desktop design system: dark sidebar navigation with an unread badge, price typography, status pills that never rely on colour alone, and an availability grid that strikes through taken slots.
*Acceptance: all 15 rendered view screenshots use the system consistently (see `preview/` + `screenshots/`).*

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Dashboard and reports are single aggregate calls; search responds in < 300 ms locally |
| Availability | Stateless API apart from SQLite; restarts re-seed safely (seed only fills empty tables) |
| Security | Scrypt hashing with per-user salts; opaque expiring session tokens; role checks server-side on every gated route; parameterised SQL throughout |
| Privacy | Applicant and client contact data is branch-only; nothing is exposed without a staff session (all data routes return 401 unauthenticated) |
| Money | Integer pence in the database; GBP formatting at the API edge; rents always labelled pcm |
| Compliance notes (live build) | Listings must carry full NTSELAT material information Parts A–C; the branch's redress scheme (TPO/PRS) and client-money protection membership are surfaced in branch settings and client paperwork |

## 7. Roadmap

| Phase | Scope |
|---|---|
| **v1.0 (this build)** | Staff roles, dashboard, listings + intake, diary with 409 protection, applicant/tenant register + records, valuation pipeline, live-match alerts, landlords, inbox, live reports, settings — 15 views, 40 endpoints, 12 tables |
| **v1.1** | Portal feed publishing (Rightmove BLM / Zoopla) from the listings module; email/SMS sending for viewing confirmations and valuation follow-ups from the inbox |
| **v1.2** | Offer management and sales progression (chain tracking, milestone dates); tenancy progression (referencing, move-in checklist, rent schedule) |
| **v2.0** | Multi-branch: branch switcher, cross-branch reports, head-office roles; landlord statements and contractor maintenance workflow |

## 8. Out of scope for v1.0

Client-facing portals (the Property App covers seekers; a landlord portal is v2.0), accounting and client-money ledgers, e-signatures, automated valuation figures (valuations remain consultant visits with evidence packs — deliberately), and payroll/rota management.

## 9. Success criteria for this portfolio build

- Every functional requirement above is implemented in the running backend and the dashboard views that call it.
- The core journeys (sign in per role → filter the book → book → 409 → cancel → rebook → valuation forward-only pipeline → live alert counts → role gates) pass the saved live suite — 50 checks, recorded in [VERIFICATION.md](VERIFICATION.md).
- One screenshot per view (15 at 1440×900), a GitHub-ready README, and this PRD + TRD ship in the package.
