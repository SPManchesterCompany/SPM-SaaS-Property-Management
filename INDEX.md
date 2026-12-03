# 03 — Software Development: 10 SaaS Products

**Series status: ✅ Complete — all 10 products built, live-verified, zipped and uploaded to Google Drive ("SPManchester Portfolio Projects / 03 - Software Development").**

Service #3 in SPManchester's portfolio programme (after 01 Web Development and 02 Mobile App Development). Each product is the business-side SaaS companion to the same business's website and mobile app — the portfolio story is website → app → SaaS for one business. Every product is a complete product built by SPManchester: working web dashboard frontend + zero-dependency Node.js backend (node:http / node:sqlite / node:crypto only) + SQLite database, every view wired to the API, a screenshot of every view, detailed PRD + TRD, rich GitHub-ready README, PROJECT-DETAILS with a LinkedIn draft, and a VERIFICATION.md with real live-test output. Series plan: SERIES-PLAN.md.

| # | Product | Folder / ZIP | Views = Screenshots | Endpoints | Tables | Live tests |
|---|---------|--------------|--------------------|-----------|--------|------------|
| 1 | Northgate Dental — Practice Management SaaS | spm-saas-dental-practice-management | 19 = 19 | 52 | 19 | 26/26 |
| 2 | Saffron & Sage — Restaurant OS | spm-saas-restaurant-os | 15 = 15 | 53 | 15 | 29/29 |
| 3 | IronWorks Gym — Member & Class Management | spm-saas-gym-management | 15 = 15 | 45 | 14 | 30/30 |
| 4 | RapidFlow — Trades Job Management SaaS | spm-saas-trades-job-management | 15 = 15 | 36 | 14 | 30/30 |
| 5 | Keystone Estates — Property Management SaaS | spm-saas-property-management | 15 = 15 | 40 | 12 | 50/50 |
| 6 | ShopLocal — Retail Admin SaaS | spm-saas-retail-admin | 14 = 14 | 30 | 12 | 37/37 |
| 7 | EduTrack — School Management SaaS | spm-saas-school-management | 14 = 14 | 43 | 13 | 32/32 |
| 8 | GroomBook — Salon Management SaaS | spm-saas-salon-management | 14 = 14 | 38 | 14 | 27/27 |
| 9 | LogiTrack — Courier Dispatch SaaS | spm-saas-courier-dispatch | 15 = 15 | 38 | 12 | 30/30 |
| 10 | EventBook — Event Organiser SaaS | spm-saas-event-organiser | 14 = 14 | 36 | 12 | 31/31 |

## Product summaries

1. **Northgate Dental — Practice Management** — live diary with two-layer slot protection (API check + partial unique index), patient records with structured medical history, billing from the fixed fee list, six-month recalls, care-plan join/switch/cancel, waiting-list backfill, role-based access (manager/reception/clinician).
2. **Saffron & Sage — Restaurant OS** — live order board + kitchen display, table bookings (double-book 409, closed Mondays, parties of 9+ to the events team), menu/stock control, loyalty points, end-of-day takings reconciled to completed orders.
3. **IronWorks — Gym Management** — class programme with capacity protection (409 CLASS_FULL), waitlist auto-promotion on cancellation, memberships with plan switching, trainer schedules with clash protection, member progress totals.
4. **RapidFlow — Trades Job Management** — instant server-side quotes reproducing the published pricing formula to the pound, job board and engineer dispatch with qualification checks (422) and slot protection (409), emergency callouts, invoicing with VAT.
5. **Keystone — Property Management** — listings with exact filtered search, viewings diary with per-agent slot protection, applicants/tenants, valuations with a guarded lifecycle, saved-search alerts with live match counts.
6. **ShopLocal — Retail Admin** — catalogue with live stock and an audit trail, order fulfilment and click-and-collect queue, server-validated promotions, sales reports reconciled against completed orders.
7. **EduTrack — School Management** — notices with urgent flags, attendance registers, absence reporting (duplicate 409), events with RSVP capacity, and parent access strictly scoped to a family's own children (cross-parent requests return 404).
8. **GroomBook — Salon Management** — stylist diary with true time-range overlap protection in both directions, one-tap rebooking, loyalty rewards that redeem exactly once, daily takings.
9. **LogiTrack — Courier Dispatch** — dispatch board, server-side priced bookings, collection-slot capacity (409 SLOT_FULL), driver assignment, status timeline, delivery gated on proof of delivery (422 POD_REQUIRED), public tracking by reference.
10. **EventBook — Event Organiser** — events and venues, tiered tickets with server-enforced capacity (409 INSUFFICIENT_CAPACITY / SOLD_OUT), QR-style ticket codes, door check-in (duplicate scan 409), payouts equal to confirmed revenue.

GitHub: packages are git-ready; proposed repo names/descriptions/topics are in PUBLISH-QUEUE.md for Ali's own upload. Each product's PROJECT-DETAILS.md holds its LinkedIn draft with a [GitHub link] placeholder to fill once its repo is live.
