# Verification Report — Keystone Estates Property Management SaaS

| Field | Detail |
|---|---|
| Project | Keystone Estates — Property Management SaaS (`spm-saas-property-management`) |
| Verified | 11 November 2026 |
| Verified by | SPManchester — Software Development |
| Backend runtime | Node.js v24.22.1, built-in modules only (`node:http`, `node:sqlite`, `node:crypto`) — zero npm installs |
| Method | Saved suite `tests/live-test.js`: fresh database → server spawned on port 4395 → 50 checks exercised over real HTTP (output below, session tokens never recorded). Re-run any time with `node tests/live-test.js`. |

## Syntax check
`node --check` was run on all **24 JavaScript files** (22 backend, `web/app.js`, `tests/live-test.js`) — **all passed**. (`npm run check` in `backend/` covers the core modules.)

## Screenshots
`python3 preview/make_screenshots.py` rendered **15 PNGs (1440×900)**, one per view, into `screenshots/`. Dashboard, Viewings Diary, Sign in and Reports were visually spot-checked; two defects found in the Dashboard renderer (clipped pipeline/inbox card rows) and in screenshot figures that disagreed with the live Reports output (sales total, Stockport average, per-agent workload) were corrected and re-rendered, so every figure printed on a screenshot matches the API's live aggregates on the seeded branch.

## Live test run (real output)

```text
$ node tests/live-test.js
PASS  server starts on a fresh database
PASS  health reports 14 active listings  — {"service":"keystone-property-management-api","status":"healthy","activeListings":14,"time":"2026-11-11T15:50:44.095Z"}
PASS  dashboard is served at /
PASS  dashboard script is served at /app.js
PASS  unauthenticated listings call → 401  — UNAUTHORISED
PASS  wrong password → 401 INVALID_CREDENTIALS
PASS  manager login returns role manager  — Eleanor Hart
PASS  agent login returns role agent
PASS  negotiator login returns role negotiator
PASS  all listings = 14  — count=14
PASS  filter buy + Didsbury = 2  — £875,000, £425,000
PASS  filter rent ≤ £1,300 pcm = 3  — £1,250 pcm, £1,100 pcm, £950 pcm
PASS  filter buy + 4+ beds = 3  — 5 bed, 4 bed, 4 bed
PASS  filter type Flat = 4
PASS  filter tenure Leasehold = 4
PASS  filter keyword 'station' = 4  — Edwardian Semi near Heaton Moor Road | Townhouse with Roof Terrace | Modern Three-Bed Semi with Garage | Two-Bed Apartment by the Station
PASS  buy sorted price_asc starts £235,000 → £295,000 → £310,000  — £235,000, £295,000, £310,000
PASS  filter status available = 12  — count=12
PASS  areas endpoint covers 8 areas  — Bramhall:1, Cheadle:1, Chorlton:2, Didsbury:3, Heaton Moor:2, Marple:1, Romiley:1, Stockport:3
PASS  listing 1 detail: £425,000, agent Charlotte Reeves, landlord attached  — Victorian Terrace with Loft Conversion
      test viewing date (next Monday): 2026-11-16
PASS  Charlotte 09:30 free before booking
PASS  viewing booked → 201 with KEY- reference  — KEY-D8AC63 | Victorian Terrace with Loft Conversion
PASS  same agent double-booked (different property) → 409 SLOT_TAKEN  — {"code":"SLOT_TAKEN","message":"That agent already has a viewing at that time. Please choose another slot or agent."}
PASS  09:30 shows taken after booking
PASS  same slot with a different agent books fine → 201  — KEY-F73D83
PASS  cancel returns status cancelled  — KEY-D8AC63
PASS  cancelled slot is free again
PASS  freed slot re-books under a new KEY- reference  — KEY-AFB031
PASS  viewing against an under-offer home → 422  — This property is under offer and is not open for viewings.
PASS  valuation created → 201 KEY- reference, status requested  — KEY-E0EB6C
PASS  valuation progressed requested → booked
PASS  valuation progressed booked → completed with £365,000 estimate
PASS  backward move completed → booked refused → 409 INVALID_TRANSITION
PASS  valuation progressed completed → instructed
PASS  seeded alert 'Didsbury family homes' matches = 1  — Victorian Terrace with Loft Conversion
PASS  seeded alert 'Bramhall 4-bed family homes' matches = 1
PASS  seeded alert 'Stockport rentals under £1,000' matches = 1
PASS  seeded alert 'Investor terraces under £300k' matches = 2  — Stone Cottage with Inglenook Fireplace | Townhouse with Roof Terrace
PASS  cross-check: direct search for the Didsbury alert criteria = 1 (counts agree)
PASS  new alert created with live matches = 1  — matches=1
PASS  dashboard: 14 listings, 3 unread messages, 5 active alerts  — {"activeListings":14,"availableListings":12,"underOffer":1,"letAgreed":1,"viewingsToday":0,"upcomingViewings":6,"openValuations":3,"activeApplicants":8,"activeTenancies":1,"unreadMessages":3,"activeAlerts":5,"alertMatches":6}
PASS  reports: active rent roll £1,350 pcm (one active tenancy)  — £1,350 pcm
PASS  reports: valuation conversion counts the new instruction  — {"valued":3,"instructed":2,"ratePercent":67}
PASS  negotiator creating a listing → 403 FORBIDDEN
PASS  negotiator editing branch settings → 403
PASS  manager editing branch settings → 200
PASS  agent creating a listing → 201  — Verification Listing — Garden Flat
PASS  listing count is now 15 after the agent listing  — count=15
PASS  logout succeeds
PASS  token after logout → 401

50 passed, 0 failed
```

## What the run proves, requirement by requirement

- **Listing filters (exact subsets):** the seven published Property App subsets reproduce exactly on the SaaS (2 / 3 / 3 / 4 / 4 / 4, plus status available = 12 and the price-ascending order) — branch and app count the same book the same way.
- **Viewing lifecycle:** booked with reference **KEY-D8AC63** → the same agent double-booked at that slot on a *different* property returns **409 SLOT_TAKEN** → a different agent can hold the same clock slot → cancel returns `cancelled` and the slot reads free → the freed slot re-books as **KEY-AFB031**. Under-offer homes refuse viewings with 422.
- **Valuation pipeline:** created as **KEY-E0EB6C** (`requested`), progressed to `booked`, then `completed` with a £365,000 estimate; a backward move is refused with **409 INVALID_TRANSITION**; then `instructed` — and Reports immediately reflects it (2 instructed of 3 valued, 67%).
- **Alert match counts (live):** the four seeded alerts report 1 / 1 / 1 / 2 matches with the correct properties named, and the Didsbury alert's count is cross-checked against a direct listing search with identical criteria (both 1). A newly created alert is born with its live count (1).
- **Roles:** the negotiator role is refused listing creation and settings writes with **403**, while the agent creates a listing (branch total 14 → 15) and the manager writes settings — role enforcement is server-side.
- **Sessions:** unauthenticated calls and wrong passwords return 401; logout deletes the session and the old token then returns 401.
