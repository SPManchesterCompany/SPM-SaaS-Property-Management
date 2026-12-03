<div align="center">

<img src="https://img.shields.io/badge/SPManchester-Private%20Limited-123524?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI0M1QTI1MyIgZD0iTTEyIDJMMiAyMGgyMEwxMiAyeiIvPjwvc3ZnPg==&logoColor=C5A253" alt="SPManchester Private Limited"/>

# 🏠 Keystone Estates — Property Management SaaS

### *The Complete Branch Operating System for Modern Estate & Letting Agents*

[![Build](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square&logo=github-actions)](https://github.com/serviceprovidermanchester/spm-saas-property-management)
[![Node](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-C5A253?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)
[![SQLite](https://img.shields.io/badge/database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-123524?style=flat-square)](backend/package.json)
[![API Endpoints](https://img.shields.io/badge/API-40%20endpoints-C5A253?style=flat-square)](TRD.md)
[![Views](https://img.shields.io/badge/views-15-123524?style=flat-square)](#-the-15-views)
[![Stars](https://img.shields.io/github/stars/serviceprovidermanchester/spm-saas-property-management?style=flat-square&logo=github)](https://github.com/serviceprovidermanchester/spm-saas-property-management/stargazers)
[![Forks](https://img.shields.io/github/forks/serviceprovidermanchester/spm-saas-property-management?style=flat-square&logo=github)](https://github.com/serviceprovidermanchester/spm-saas-property-management/network)
[![Website](https://img.shields.io/badge/website-spmanchester.com-123524?style=flat-square&logo=google-chrome&logoColor=white)](https://www.spmanchester.com)

<br/>

> **Built with ❤️ by [SPManchester Private Limited](https://www.spmanchester.com)**  
> *Web Design · Mobile Apps · Software Development · SEO · AI Solutions — Manchester, UK*

<br/>

**The complete branch operating system for Keystone Estates** — an estate & letting agent covering Stockport & South Manchester. Where the consumer property app faces home-seekers, this SaaS is where the branch team works every day: booking viewings, managing applicants, running the valuation pipeline, and reviewing live reports — all from one desktop dashboard backed by a production-grade REST API.

[🚀 Quick Start](#-quick-start) · [📸 Screenshots](#-screenshots--every-view-at-1440900) · [🔌 API Reference](#-api-reference-40-endpoints) · [📂 Structure](#-repository-structure) · [🗺 Roadmap](#-roadmap) · [🤝 Contributing](CONTRIBUTING.md)

</div>

---

## 🎯 The Problem It Solves

An independent estate & letting branch runs on disconnected tools — listings on portals and spreadsheets, viewings in a paper diary with no conflict detection, applicant requirements buried in email threads, valuation follow-ups chased from memory. The consequences are concrete and expensive:

| Pain Point | How This System Solves It |
|---|---|
| Double-booked viewings | API availability check **plus** a partial unique DB index on `(agent, date, time)` — `409 SLOT_TAKEN` on clash |
| Valuations going cold | Forward-only pipeline `requested → booked → completed → instructed`; backward moves return `409` |
| Stale alert lists | Match counts computed **live** on every read against today's listings — never stored |
| Reporting blind spot | Live aggregate queries; branch figures in < 1 minute, no exports needed |
| Role confusion | Server-side role guards (`manager / agent / negotiator`) on every gated route |

---

## 📸 Screenshots — Every View at 1440×900

| Sign In | Dashboard | Listings |
|:---:|:---:|:---:|
| ![Sign In](screenshots/01-sign-in.png) | ![Dashboard](screenshots/02-dashboard.png) | ![Listings](screenshots/03-listings.png) |

| Listing Detail | New Listing | Viewings Diary |
|:---:|:---:|:---:|
| ![Listing Detail](screenshots/04-listing-detail.png) | ![New Listing](screenshots/05-new-listing.png) | ![Viewings Diary](screenshots/06-viewings-diary.png) |

| Viewing Detail | Applicants & Tenants | Applicant Record |
|:---:|:---:|:---:|
| ![Viewing Detail](screenshots/07-viewing-detail.png) | ![Applicants & Tenants](screenshots/08-applicants-tenants.png) | ![Applicant Record](screenshots/09-applicant-record.png) |

| Valuations | Alerts & Matches | Landlords |
|:---:|:---:|:---:|
| ![Valuations](screenshots/10-valuations.png) | ![Alerts & Matches](screenshots/11-alerts-matches.png) | ![Landlords](screenshots/12-landlords.png) |

| Messages | Reports | Settings |
|:---:|:---:|:---:|
| ![Messages](screenshots/13-messages.png) | ![Reports](screenshots/14-reports.png) | ![Settings](screenshots/15-settings.png) |

> An HTML index of all 15 views is in [`preview/index.html`](preview/index.html).

---

## ✨ Key Features

- 🔐 **Role-Based Access Control** — `manager / agent / negotiator` roles enforced server-side on every route; scrypt-hashed passwords with per-user salts; opaque expiring bearer session tokens
- 📋 **Branch Book with Composable Filters** — 14 seeded listings (9 for sale, 5 to let) with the full filter set: type, area, price, bedrooms, property type, tenure, keyword, sort **plus** branch-only status and agent filters
- 🏡 **Listing Management** — full detail view with vendor/landlord, selling agent, viewing history; price/status/featured updates (manager/agent only); new listing intake publishing immediately to branch search
- 📅 **Viewings Diary with Double-Booking Protection** — per-agent day diary with live availability grid; API check + partial unique index guarantees no clashes; `KEY-` reference on every booking
- 👥 **Applicant & Tenant Register** — unified register for buyers, tenants and sellers; budgets, bedroom & area requirements, status pipeline, notes; full record joins viewings, alerts and tenancy
- 📈 **Forward-Only Valuation Pipeline** — `requested → booked → completed → instructed`; backward transitions return `409 INVALID_TRANSITION`; estimates in GBP stored as integer pence
- 🔔 **Alerts with Live Match Counts** — saved searches per applicant computed live against current listings on every read; count + matching listings returned
- 🏢 **Landlords & Vendors** — every client with linked listings and tenancies; new clients added from the branch
- 📬 **Branch Inbox** — inbound enquiries, outbound replies, call notes; unread count in sidebar navigation; mark-as-read and message logging
- 📊 **Live Reports (Never Stale)** — stock by status/area/type, diary throughput, valuation funnel & conversion, active rent roll, per-negotiator workload — all aggregated per read
- ⚙️ **Branch Settings** — branch identity, hours, compliance note (manager-only writes); per-user profile and session control
- 🎨 **Premium Design System** — deep green `#123524`, brass `#C5A253`, warm cream `#F7F3EC` desktop identity; status pills never rely on colour alone; availability grid strikes through taken slots

---

## 🧭 The 15 Views

```
Sign In  →  Dashboard  →  Listings  →  Listing Detail  →  New Listing
→  Viewings Diary  →  Viewing Detail  →  Applicants & Tenants  →  Applicant Record
→  Valuations  →  Alerts & Matches  →  Landlords  →  Messages  →  Reports  →  Settings
```

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Client["🖥 Browser (SPA)"]
        UI["web/app.js\nHash Router + 15 Views"]
        CSS["web/styles.css\nDesign System"]
    end

    subgraph API["⚙️ Node.js Backend (Zero Dependencies)"]
        SRV["server.js\nnode:http"]
        ROUTER["app.js\nTiny Router"]
        AUTH["middleware/auth.js\nBearer Token + Role Guards"]
        ROUTES["routes/\n12 Route Modules\n40 Endpoints"]
        DB["db.js\nnode:sqlite\n12 Tables"]
    end

    subgraph Data["🗄 SQLite Database"]
        SCHEMA["schema.sql\n12 Tables"]
        SEED["seed-data.js\n14 Listings · 5 Staff\n8 Applicants · 7 Clients"]
    end

    UI -->|"fetch() REST calls\nBearer token"| SRV
    SRV --> ROUTER
    ROUTER --> AUTH
    AUTH --> ROUTES
    ROUTES --> DB
    DB --> SCHEMA
    DB --> SEED
```

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Web Dashboard** | Vanilla HTML / CSS / JS (SPA) | Zero build step, zero framework — ships as 3 files; every view wired to the API with `fetch` and hash routing |
| **Backend API** | Node.js 22.5+ built-in modules only | `node:http`, `node:sqlite`, `node:crypto` — **zero runtime dependencies**; also statically hosts the dashboard |
| **Database** | SQLite (12 tables) | Embedded, single-file, zero ops; schema + seed included; partial unique index for diary double-booking protection |
| **Auth** | Scrypt + opaque bearer tokens | Per-user salts; server-side role enforcement on every gated route; expiring session tokens |
| **Design System** | Single CSS stylesheet | Deep green `#123524` + brass `#C5A253` + warm cream `#F7F3EC` — the Keystone Estates branch identity |

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version |
|---|---|
| [Node.js](https://nodejs.org) | ≥ 22.5.0 |
| npm | ≥ 10 (comes with Node) |
| OS | macOS / Linux / Windows |

> **No runtime dependencies.** The backend uses only Node.js built-in modules (`node:http`, `node:sqlite`, `node:crypto`). No `npm install` required.

### 1 · Clone

```bash
git clone https://github.com/serviceprovidermanchester/spm-saas-property-management.git
cd spm-saas-property-management
```

### 2 · Configure Environment (optional)

```bash
cp backend/.env.example backend/.env
# Edit backend/.env — all values have sensible defaults:
#   PORT=4000
#   HOST=0.0.0.0
#   TOKEN_TTL_HOURS=72
```

### 3 · Start the Server

```bash
cd backend
node src/server.js
# → Keystone Estates Property Management listening on http://0.0.0.0:4000
```

> The server seeds the database automatically on first start. To seed manually: `node src/seed.js`

### 4 · Open the Dashboard

Navigate to **[http://localhost:4000](http://localhost:4000)** and sign in with any seeded staff account.

### 5 · Health Check

```bash
curl http://localhost:4000/health
# → {"status":"ok","db":"connected","uptime":...}
```

---

## 🔑 Seeded Staff Accounts

All accounts share the password `Keystone2026!`

| Role | Name | Email |
|---|---|---|
| **Manager** | Eleanor Hart | `eleanor.hart@keystoneestates.example.co.uk` |
| **Agent** | Charlotte Reeves | `charlotte.reeves@keystoneestates.example.co.uk` |
| **Agent (Lettings)** | Marcus Doyle | `marcus.doyle@keystoneestates.example.co.uk` |
| **Negotiator** | Priya Sharma | `priya.sharma@keystoneestates.example.co.uk` |
| **Agent (Valuations)** | Tom Ellery | `tom.ellery@keystoneestates.example.co.uk` |

---

## 🔌 API Reference (40 Endpoints)

Base path: `/api/v1` — Bearer token required on all routes except `/health` and `POST /auth/login`.

Full API contract in [TRD.md](TRD.md).

| Area | Method | Endpoint | Auth | Role |
|---|---|---|---|---|
| **Health** | `GET` | `/health` | — | — |
| **Auth** | `POST` | `/api/v1/auth/login` | — | — |
| | `GET` | `/api/v1/auth/me` | ✓ | Any |
| | `PUT` | `/api/v1/auth/profile` | ✓ | Any |
| | `POST` | `/api/v1/auth/logout` | ✓ | Any |
| **Dashboard** | `GET` | `/api/v1/dashboard` | ✓ | Any |
| **Listings** | `GET` | `/api/v1/properties` | ✓ | Any |
| | `GET` | `/api/v1/properties/:id` | ✓ | Any |
| | `POST` | `/api/v1/properties` | ✓ | Manager / Agent |
| | `PATCH` | `/api/v1/properties/:id` | ✓ | Manager / Agent |
| | `GET` | `/api/v1/areas` | ✓ | Any |
| **Team** | `GET` | `/api/v1/staff` | ✓ | Any |
| | `GET` | `/api/v1/staff/:id` | ✓ | Any |
| **Viewings** | `GET` | `/api/v1/availability` | ✓ | Any |
| | `POST` | `/api/v1/viewings` | ✓ | Any |
| | `GET` | `/api/v1/viewings` | ✓ | Any |
| | `GET` | `/api/v1/viewings/:id` | ✓ | Any |
| | `PATCH` | `/api/v1/viewings/:id/cancel` | ✓ | Any |
| | `PATCH` | `/api/v1/viewings/:id/reschedule` | ✓ | Any |
| | `PATCH` | `/api/v1/viewings/:id/complete` | ✓ | Any |
| **Applicants** | `GET` | `/api/v1/applicants` | ✓ | Any |
| | `GET` | `/api/v1/applicants/:id` | ✓ | Any |
| | `POST` | `/api/v1/applicants` | ✓ | Any |
| | `PATCH` | `/api/v1/applicants/:id` | ✓ | Any |
| **Valuations** | `GET` | `/api/v1/valuations` | ✓ | Any |
| | `GET` | `/api/v1/valuations/:id` | ✓ | Any |
| | `POST` | `/api/v1/valuations` | ✓ | Any |
| | `PATCH` | `/api/v1/valuations/:id` | ✓ | Any |
| **Alerts** | `GET` | `/api/v1/alerts` | ✓ | Any |
| | `POST` | `/api/v1/alerts` | ✓ | Any |
| | `DELETE` | `/api/v1/alerts/:id` | ✓ | Any |
| **Landlords** | `GET` | `/api/v1/landlords` | ✓ | Any |
| | `GET` | `/api/v1/landlords/:id` | ✓ | Any |
| | `POST` | `/api/v1/landlords` | ✓ | Any |
| **Messages** | `GET` | `/api/v1/messages` | ✓ | Any |
| | `POST` | `/api/v1/messages` | ✓ | Any |
| | `PATCH` | `/api/v1/messages/:id/read` | ✓ | Any |
| **Reports** | `GET` | `/api/v1/reports/summary` | ✓ | Any |
| **Settings** | `GET` | `/api/v1/settings` | ✓ | Any |
| | `PUT` | `/api/v1/settings` | ✓ | Manager only |

---

## 📂 Repository Structure

```
spm-saas-property-management/
├── README.md                   ← This file
├── LICENSE                     MIT License — SPManchester Private Limited
├── CONTRIBUTING.md             Contribution guidelines & commit conventions
├── SECURITY.md                 Vulnerability reporting policy
├── CODE_OF_CONDUCT.md          Community standards
├── CHANGELOG.md                Version history
├── .gitignore                  Ignored files (node_modules, .env, *.sqlite)
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml      Bug report template
│   │   └── feature_request.yml Feature request template
│   └── PULL_REQUEST_TEMPLATE.md PR checklist
│
├── web/                        Desktop dashboard SPA — 3 files, no build step
│   ├── index.html              App shell (sidebar + view mount point)
│   ├── styles.css              Design system (deep green + brass)
│   └── app.js                  Router + all 15 views, every one API-wired
│
├── backend/                    Node.js REST API — zero runtime dependencies
│   ├── package.json            Project metadata & npm scripts
│   ├── .env.example            Environment variable template
│   └── src/
│       ├── server.js           HTTP entry point (node:http)
│       ├── app.js              Router + static dashboard hosting
│       ├── db.js               SQLite setup + schema (12 tables)
│       ├── seed.js             Seed loader (staff, listings, diary…)
│       ├── seed-data.js        Seed content (14 listings, 5 staff, 8 applicants)
│       ├── routes/             12 route modules → 40 endpoints
│       │   ├── auth.js         Login, profile, logout
│       │   ├── dashboard.js    Aggregate dashboard call
│       │   ├── properties.js   Listings CRUD + search + filters
│       │   ├── staff.js        Team directory
│       │   ├── viewings.js     Diary + booking + conflict guard
│       │   ├── applicants.js   Applicant/tenant register
│       │   ├── valuations.js   Forward-only valuation pipeline
│       │   ├── alerts.js       Saved searches + live match counts
│       │   ├── landlords.js    Landlords & vendors
│       │   ├── messages.js     Branch inbox
│       │   ├── reports.js      Live aggregate reports
│       │   └── settings.js     Branch settings (manager-only writes)
│       ├── middleware/
│       │   ├── auth.js         Bearer token validation + role guards
│       │   ├── errors.js       Centralised error handler
│       │   └── validate.js     Request body validation helpers
│       └── utils/
│           ├── respond.js      JSON response helpers
│           └── tokens.js       Token generation & verification
│
├── database/                   Canonical schema & seed for review
│   ├── schema.sql              12 table definitions
│   ├── seed.sql                Full seed data (staff, listings, diary, clients)
│   └── README.md               Data model design notes
│
├── tests/
│   └── live-test.js            50-check live verification suite
│
├── preview/
│   ├── index.html              HTML index of all 15 view screenshots
│   └── make_screenshots.py     PIL renderer (15 × 1440×900 PNGs)
│
├── screenshots/                One PNG per view (15 total, 1440×900)
│   ├── 01-sign-in.png
│   ├── 02-dashboard.png
│   └── … (03 through 15)
│
├── PRD.md                      Product Requirements Document
├── TRD.md                      Technical Requirements Document (full architecture A–Z)
├── PROJECT-DETAILS.md          Portfolio entry + LinkedIn draft
├── VERIFICATION.md             Live test evidence (50 checks, exit 0)
└── PROGRESS.md                 Build progress log
```

**Totals:** 54 source files · 15 views · 40 API endpoints · 12 database tables · 14 seeded listings · 5 staff accounts · 8 applicants · 7 landlord/vendor clients

---

## 🧪 Testing & Verification

Run the full 50-check live test suite — it spawns a fresh server on a clean database and verifies every critical journey:

```bash
node tests/live-test.js
# Exit 0 = all 50 checks passed
# Full evidence in VERIFICATION.md
```

**What the test suite covers:**

| Journey | Checks |
|---|---|
| Auth & Role Guards | Sign-in per role, 403 on role violations, 401 on expired tokens |
| Listing Filters | 7 composable filter combinations matching the app's counts |
| Double-Booking | Book → 409 clash → cancel → free → rebook under new reference |
| Valuation Pipeline | Full forward progression; 409 on backward move |
| Live Alert Counts | Cross-check search counts match alert match counts |
| Dashboard Aggregates | Headline counts agree with individual view counts |
| Reports | Rent roll, conversion funnel pre/post valuation instruction |

---

## 🗺 Roadmap

| Phase | Scope | Status |
|---|---|---|
| **v1.0 (current)** | Staff roles, dashboard, listings + intake, diary with 409 protection, applicant/tenant register, valuation pipeline, live alerts, landlords, inbox, live reports, settings — 15 views, 40 endpoints, 12 tables | ✅ **Shipped** |
| **v1.1** | Portal feed publishing (Rightmove BLM / Zoopla); email/SMS confirmations for viewings and valuation follow-ups | 🗓 Planned |
| **v1.2** | Offer management and sales progression (chain tracking, milestone dates); tenancy progression (referencing, move-in checklist, rent schedule) | 🗓 Planned |
| **v2.0** | Multi-branch: branch switcher, cross-branch reports, head-office roles; landlord statements and contractor maintenance workflow | 🔭 Roadmap |

---

## 🤝 Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for:

- Commit message conventions (Conventional Commits)
- Branch naming and PR process
- Issue reporting guidelines
- Code style expectations

---

## 📄 Documentation Index

| Document | Purpose |
|---|---|
| [PRD.md](PRD.md) | Product Requirements — market problem, personas, 17 functional requirements, KPIs, roadmap |
| [TRD.md](TRD.md) | Technical Requirements — architecture from zero to high level, every route, the full data model, business rules, file inventory, security, test cases |
| [VERIFICATION.md](VERIFICATION.md) | Live test evidence — the 50-check suite output, proof it runs |
| [PROJECT-DETAILS.md](PROJECT-DETAILS.md) | Portfolio presentation and launch copy |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [SECURITY.md](SECURITY.md) | Vulnerability reporting policy |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community standards |

---

## 📜 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for full details.

Copyright © 2026 **SPManchester Private Limited**. All rights reserved.

---

## 🏢 About SPManchester Private Limited

<div align="center">

**[SPManchester Private Limited](https://www.spmanchester.com)** is a Manchester-based technology company specialising in bespoke software solutions for businesses across the UK and beyond.

| Service | Description |
|---|---|
| 🌐 **Web Design & Development** | Custom, high-performance websites and web applications |
| 📱 **Mobile App Development** | iOS & Android apps built for real business workflows |
| ⚙️ **Software Development** | End-to-end SaaS platforms and enterprise solutions |
| 🔍 **SEO & Digital Marketing** | Data-driven search visibility and growth strategies |
| 🤖 **AI Solutions** | Intelligent automation and AI-powered business tools |

<br/>

🌍 **Website:** [www.spmanchester.com](https://www.spmanchester.com)  
📧 **Email:** [info@spmanchester.com](mailto:info@spmanchester.com)  
💼 **Portfolio:** [spmanchester.com/projects](https://www.spmanchester.com/projects)  
🐙 **GitHub:** [github.com/serviceprovidermanchester](https://github.com/serviceprovidermanchester)  
💼 **LinkedIn:** [linkedin.com/company/spmanchester](https://www.linkedin.com/company/spmanchester)

<br/>

**Author:** Sayed Mudassar Akbar — Founder & Lead Developer, SPManchester Private Limited

<br/>

*If this project helped you, consider giving it a ⭐ — it helps others discover it and supports our open-source work.*

</div>
