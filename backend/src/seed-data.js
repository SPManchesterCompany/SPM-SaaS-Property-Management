"use strict";
// Seed content for Keystone Estates — Property Management SaaS.
// The branch, listings and people are the same branch the Keystone Estates
// Property App serves, so the two products tell one consistent story:
// the app faces home-seekers; this SaaS is where the branch team works.
// Prices are stored in pence: asking price for sales, monthly rent (pcm)
// for lettings. All seeded staff share the password Keystone2026! so the
// branch roles can be tried from the sign-in screen (see README).

// [fullName, email, phone, title, role, patch]
const STAFF = [
  ["Eleanor Hart", "eleanor.hart@keystoneestates.example.co.uk", "0161 496 0140", "Branch Manager", "manager", "Whole branch"],
  ["Charlotte Reeves", "charlotte.reeves@keystoneestates.example.co.uk", "0161 496 0141", "Senior Sales Agent", "agent", "Didsbury & Chorlton"],
  ["Marcus Doyle", "marcus.doyle@keystoneestates.example.co.uk", "0161 496 0142", "Lettings Manager", "agent", "Stockport & Heaton Moor"],
  ["Priya Sharma", "priya.sharma@keystoneestates.example.co.uk", "0161 496 0143", "Sales Negotiator", "negotiator", "Cheadle & Bramhall"],
  ["Tom Ellery", "tom.ellery@keystoneestates.example.co.uk", "0161 496 0144", "Valuations Consultant", "agent", "Marple & Romiley"],
];
const STAFF_PASSWORD = "Keystone2026!";

// [fullName, email, phone, address, clientType, notes]
const LANDLORDS = [
  ["Harold Pemberton", "harold.pemberton@example.co.uk", "07700 900201", "14 Wilmslow Road, Didsbury, Manchester M20 6RF", "vendor", "Selling the Victorian terrace and the five-bed period home; instructs Keystone on both."],
  ["Northgate Lets Ltd", "portfolio@northgatelets.example.co.uk", "0161 496 0201", "Unit 4, Riverside Business Park, Stockport SK1 2AB", "landlord", "Portfolio landlord: four lettings with Keystone. Prefers email updates on Fridays."],
  ["Sandra Whitaker", "sandra.whitaker@example.co.uk", "07700 900202", "9 Beech Road, Chorlton, Manchester M21 9EL", "both", "Letting the Chorlton flat; selling the Heaton Moor semi through her daughter's instruction."],
  ["David & Karen Moss", "moss.family@example.co.uk", "07700 900203", "22 Bramhall Lane, Bramhall, Stockport SK7 1AF", "vendor", "Vendors of the Bramhall executive home. Keen for a pre-Christmas move."],
  ["Elm Park Investments", "hello@elmparkinvestments.example.co.uk", "0161 496 0202", "Suite 9, Cheadle Place, Cheadle SK8 1PH", "landlord", "Owns the Cheadle bungalow (sale) and two managed rentals. Yield-focused, fast approvals."],
  ["Margaret Ellison", "margaret.ellison@example.co.uk", "07700 900204", "3 Marple Bridge, Marple, Stockport SK6 5HH", "vendor", "Downsizing from the Marple stone cottage; also registered as a buyer for a Cheadle bungalow."],
  ["Rajiv Kapoor", "rajiv.kapoor@example.co.uk", "07700 900205", "51 Heaton Moor Road, Heaton Moor, Stockport SK4 4NZ", "both", "Owns the modern Heaton Moor semi (let) and the Romiley period semi (sale)."],
];

// [title, area, postcode, listingType, propertyType, pricePence, beds, baths, tenure,
//  description, features (| separated), epc, councilTax, status, featured, colour,
//  staffIndex (0-based into STAFF), landlordIndex (0-based into LANDLORDS), listedOn]
const PROPERTIES = [
  ["Victorian Terrace with Loft Conversion", "Didsbury", "M20 6RN", "buy", "Terrace", 42500000, 3, 2, "Freehold", "A handsome bay-fronted Victorian terrace on a quiet Didsbury street, extended into the loft to give a superb principal suite. Open-plan kitchen-diner, south-facing garden and the Burton Road cafés at the end of the road.", "Loft conversion|South-facing garden|Open-plan kitchen|Period features|Cellar", "C", "D", "available", 1, "#1E5B3F", 1, 0, "2026-10-28"],
  ["Two-Bed Apartment by the Station", "Didsbury", "M20 2LW", "rent", "Flat", 125000, 2, 1, "Leasehold", "Bright second-floor apartment two minutes from East Didsbury station — ideal for a professional couple commuting into the city. Open-plan living, allocated parking and a residents' gym in the building.", "Furnished|Allocated parking|Residents gym|Station 2 mins|Available now", "B", "B", "available", 0, "#7A5C1E", 2, 1, "2026-11-02"],
  ["Detached Family Home with Garden Room", "Chorlton", "M21 8QT", "buy", "Detached", 52500000, 4, 3, "Freehold", "A substantial four-bedroom detached home in the heart of Chorlton with a garden room studio, double driveway and a mature 90ft garden. Walk to Chorlton Green, the tram and the independent shops of Beech Road.", "Garden room|90ft garden|Double driveway|Utility room|Log burner", "C", "E", "available", 1, "#274156", 1, 2, "2026-10-21"],
  ["Cosy One-Bed Flat near the Green", "Chorlton", "M21 9FE", "rent", "Flat", 110000, 1, 1, "Leasehold", "A cosy one-bedroom flat moments from Chorlton Green, finished in warm neutral tones with a modern fitted kitchen. Perfect first rental for a professional who wants village life with a tram into town.", "Part-furnished|Modern kitchen|Tram 5 mins|Quiet cul-de-sac", "C", "A", "available", 0, "#5B3A6E", 2, 2, "2026-11-04"],
  ["Edwardian Semi near Heaton Moor Road", "Heaton Moor", "SK4 4NX", "buy", "Semi-Detached", 38500000, 3, 2, "Freehold", "Classic Edwardian semi on a tree-lined Heaton Moor street: high ceilings, original fireplaces, a recently refitted bathroom and a landscaped rear garden. Heaton Moor station is a short stroll away.", "Period features|Landscaped garden|Refitted bathroom|Station nearby|Driveway", "D", "D", "available", 1, "#8A3324", 2, 2, "2026-10-30"],
  ["Modern Three-Bed Semi with Garage", "Heaton Moor", "SK4 3LD", "rent", "Semi-Detached", 165000, 3, 2, "Freehold", "A smart modern semi offered for rent in Heaton Moor — three good bedrooms, a garage, driveway parking and an enclosed garden. Well placed for Heaton Moor and East Didsbury stations.", "Garage|Enclosed garden|Driveway|Two bathrooms|Pets considered", "B", "C", "available", 0, "#33526B", 2, 6, "2026-11-05"],
  ["Detached Bungalow on a Quiet Close", "Cheadle", "SK8 2JA", "buy", "Bungalow", 34000000, 3, 2, "Freehold", "A well-kept detached bungalow on a quiet Cheadle close, with all-on-one-level living, a conservatory and a low-maintenance garden. Ideal for downsizers who still want three bedrooms for family visits.", "All one level|Conservatory|Low-maintenance garden|Garage|Quiet close", "C", "D", "available", 0, "#4A6741", 3, 4, "2026-10-26"],
  ["Stone Cottage with Inglenook Fireplace", "Marple", "SK6 6PE", "buy", "Terrace", 29500000, 2, 1, "Freehold", "A character stone cottage in Marple Bridge with an inglenook fireplace, exposed beams and views towards the Peak District hills. The canal towpath and village pubs are on the doorstep.", "Inglenook fireplace|Exposed beams|Canal walks|Village location|Stone built", "E", "C", "under_offer", 0, "#6E4B2A", 4, 5, "2026-09-30"],
  ["Four-Bed Executive Home near Schools", "Bramhall", "SK7 1HT", "buy", "Detached", 67500000, 4, 3, "Freehold", "An executive four-bedroom detached home in Bramhall, moments from sought-after schools: cinema room, landscaped gardens, integral double garage and a kitchen built for entertaining.", "Cinema room|Double garage|Landscaped gardens|En-suite x2|Catchment schools", "B", "F", "available", 1, "#123524", 3, 3, "2026-10-19"],
  ["Townhouse with Roof Terrace", "Stockport", "SK1 1EW", "buy", "Terrace", 23500000, 3, 2, "Freehold", "A contemporary three-storey townhouse in Stockport's regenerated town centre with a private roof terrace, open-plan top-floor living and two parking spaces. Ten minutes' walk to the station for the 7-minute train to Piccadilly.", "Roof terrace|Two parking spaces|Town centre|Modern build|Three floors", "B", "C", "available", 0, "#3E5641", 2, 1, "2026-11-01"],
  ["Spacious Two-Bed Rental near the Park", "Stockport", "SK3 8AB", "rent", "Flat", 95000, 2, 1, "Leasehold", "A spacious two-bedroom apartment for rent overlooking Edgeley Park's green side streets. Large lounge, fitted wardrobes in both bedrooms and parking included in the rent.", "Parking included|Fitted wardrobes|Large lounge|Close to park", "C", "B", "available", 0, "#71563A", 2, 1, "2026-11-06"],
  ["Period Semi with Studio Annexe", "Romiley", "SK6 4DZ", "buy", "Semi-Detached", 31000000, 3, 2, "Freehold", "A period semi in Romiley with a detached studio annexe in the garden — perfect as a home office, gym or creative space. Original features throughout and a generous plot backing onto fields.", "Studio annexe|Backs onto fields|Period features|Large plot|Home office", "D", "D", "available", 0, "#44546A", 4, 6, "2026-10-24"],
  ["New-Build Apartment with Balcony", "Stockport", "SK1 3DL", "rent", "Flat", 135000, 2, 2, "Leasehold", "A new-build two-bedroom apartment for rent in Stockport town centre with a sunny balcony, two bathrooms and a concierge. Furnished to a high standard and available for an immediate move-in.", "Furnished|Balcony|Concierge|Two bathrooms|Immediate move-in", "A", "B", "let_agreed", 0, "#2F4858", 2, 1, "2026-10-12"],
  ["Five-Bed Period Home on Tree-Lined Avenue", "Didsbury", "M20 7NY", "buy", "Detached", 87500000, 5, 4, "Freehold", "Our flagship listing: a five-bedroom period detached home on one of Didsbury's most coveted avenues. Grand reception rooms, a bespoke kitchen, cellar conversion and a landscaped garden designed for summer evenings.", "Cellar conversion|Bespoke kitchen|Landscaped garden|Five bedrooms|Prime avenue", "C", "G", "available", 1, "#123524", 1, 0, "2026-10-15"],
];

// [fullName, email, phone, type, status, maxBudgetPence, minBeds, preferredAreas, notes, registeredOn]
const APPLICANTS = [
  ["Sofia Bennett", "sofia.bennett@example.co.uk", "07700 900812", "buyer", "viewing", 45000000, 3, "Didsbury, Chorlton", "First-time buyer with a decision in principle. Loves the Didsbury terrace; alert set for anything similar under £450k.", "2026-10-18"],
  ["James Whitfield", "james.whitfield@example.co.uk", "07700 900813", "tenant", "active", 130000, 1, "Chorlton, Didsbury", "Relocating for a city-centre role in January. Professional, non-smoker, can provide employer reference.", "2026-10-22"],
  ["Omar Ahmed", "omar.ahmed@example.co.uk", "07700 900814", "buyer", "active", 70000000, 4, "Bramhall, Cheadle", "Upsizing with his family; selling a Cheadle semi through another agent. Prioritises catchment schools.", "2026-10-25"],
  ["Margaret Ellison", "margaret.ellison@example.co.uk", "07700 900204", "buyer", "active", 36000000, 2, "Cheadle, Marple", "Downsizer and vendor of the Marple cottage. Wants single-level living; the Cheadle bungalow is her first choice.", "2026-10-08"],
  ["Daniel Osei", "daniel.osei@example.co.uk", "07700 900815", "tenant", "let_agreed", 140000, 2, "Stockport", "Tenant of the new-build Stockport apartment from 1 October. Deposit and first month paid; referencing complete.", "2026-09-19"],
  ["Lucy Hartley", "lucy.hartley@example.co.uk", "07700 900816", "tenant", "viewing", 100000, 2, "Stockport, Heaton Moor", "Viewing the Edgeley Park rental this week. Budget is firm at £1,000 pcm including parking.", "2026-11-03"],
  ["Priya Nair", "priya.nair@example.co.uk", "07700 900817", "tenant", "active", 150000, 3, "Heaton Moor, Cheadle", "Previous tenant of the Heaton Moor semi (tenancy ended September). Excellent payment record; looking again for spring.", "2026-09-28"],
  ["George Thompson", "george.thompson@example.co.uk", "07700 900818", "buyer", "active", 30000000, 2, "Stockport, Romiley, Marple", "Cash investor looking for terraces under £300k with yield potential. Alert set; wants first refusal on new instructions.", "2026-11-01"],
];

// [propertyIndex (1-based), tenantIndex (1-based), rentPence, startDate, endDate, status]
const TENANCIES = [
  [13, 5, 135000, "2026-10-01", "2027-09-30", "active"],
  [6, 7, 165000, "2025-10-01", "2026-09-30", "ended"],
  [2, 2, 125000, "2026-08-15", "2026-11-14", "ending"],
];

// [propertyIndex (1-based), applicantIndex (1-based), staffIndex (0-based), date, time, status, notes, feedback]
const VIEWINGS = [
  [1, 1, 1, "2026-11-12", "10:15", "confirmed", "Second viewing — bringing parents for a second opinion.", ""],
  [9, 3, 3, "2026-11-12", "11:00", "confirmed", "Family viewing; allow 45 minutes for the garden and cinema room.", ""],
  [11, 6, 2, "2026-11-12", "13:00", "confirmed", "Lucy's first viewing of the Edgeley Park rental.", ""],
  [3, 1, 1, "2026-11-13", "09:30", "confirmed", "Sofia also wants to compare the Chorlton detached before offering.", ""],
  [7, 4, 3, "2026-11-13", "14:30", "confirmed", "Margaret's priority viewing — bungalow, ground-floor tour first.", ""],
  [5, 8, 2, "2026-11-10", "11:45", "completed", "Investor viewing with Marcus covering rental comparables.", "Keen but at £370k; watching for a price move."],
  [14, 3, 1, "2026-11-09", "10:15", "completed", "Omar viewed the flagship Didsbury home as a stretch option.", "Loved it, but Bramhall schools keep Bramhall first choice."],
  [10, 8, 2, "2026-11-08", "15:15", "cancelled", "Cancelled by the applicant — train disruption from London.", ""],
];

// [seller, email, phone, address, postcode, type, beds, timeline, status, preferredDate, estimatePence, staffIndex, notes]
const VALUATIONS = [
  ["Margaret Ellison", "margaret.ellison@example.co.uk", "07700 900204", "3 Marple Bridge", "SK6 5HH", "Terrace", 2, "ASAP", "instructed", "2026-10-02", 29500000, 4, "Instructed Keystone after the visit; listed as the Marple stone cottage."],
  ["David & Karen Moss", "moss.family@example.co.uk", "07700 900203", "22 Bramhall Lane, Bramhall", "SK7 1AF", "Detached", 4, "1-3 months", "completed", "2026-10-14", 67500000, 4, "Valued with comparable-sales pack; instructed and listed in Bramhall."],
  ["Helen Cartwright", "helen.cartwright@example.co.uk", "07700 900301", "18 Palatine Road, Didsbury", "M20 3JJ", "Semi-Detached", 3, "3-6 months", "booked", "2026-11-14", 0, 4, "Visit booked with Tom; vendor comparing two agents — bring the Didsbury sales evidence."],
  ["Andrew Foster", "andrew.foster@example.co.uk", "07700 900302", "7 Compstall Road, Romiley", "SK6 4DB", "Bungalow", 2, "Just researching", "requested", "", 0, 4, "Online request; called once, prefers a morning visit next week."],
  ["The Hussain Family", "hussain.family@example.co.uk", "07700 900303", "104 Heaton Moor Road, Heaton Moor", "SK4 4NZ", "Detached", 4, "ASAP", "requested", "2026-11-17", 0, 4, "Probate sale; two executors to meet. Handle sensitively, allow extra time."],
];

// [applicantIndex (1-based), name, listingType, area, minPrice (£), maxPrice (£), minBeds, propertyType]
const ALERTS = [
  [1, "Didsbury family homes", "buy", "Didsbury", 0, 450000, 3, ""],
  [3, "Bramhall 4-bed family homes", "buy", "Bramhall", 0, 700000, 4, ""],
  [6, "Stockport rentals under £1,000", "rent", "Stockport", 0, 1000, 0, ""],
  [8, "Investor terraces under £300k", "buy", "", 0, 300000, 0, "Terrace"],
];

// [direction, channel, fromName, toName, applicantIdx|null, landlordIdx|null, staffIdx(0-based)|null, subject, body, isRead]
const MESSAGES = [
  ["inbound", "email", "Sofia Bennett", "Charlotte Reeves", 1, null, 1, "Second viewing on Thursday?", "Thank you for Saturday — we loved the terrace. Could we come back on Thursday with my parents before we talk numbers? Sofia", 0],
  ["inbound", "email", "Northgate Lets Ltd", "Marcus Doyle", null, 2, 2, "Rent statement — November", "Please send the November rent statement for the Stockport portfolio when ready, and confirm the new-build tenancy is fully referenced. Thanks, Northgate Lets", 0],
  ["outbound", "email", "Charlotte Reeves", "Harold Pemberton", null, 1, 1, "Viewing feedback — Victorian Terrace", "Dear Harold, Saturday's viewers were very positive about the loft suite. A second viewing is booked for Thursday and we will report straight afterwards. Best, Charlotte", 1],
  ["inbound", "phone note", "Helen Cartwright", "Tom Ellery", null, null, 4, "Valuation visit — Friday", "Called to confirm Friday's valuation visit and asked Tom to bring recent Didsbury semi sales. Gate code in the file notes.", 1],
  ["inbound", "email", "Lucy Hartley", "Marcus Doyle", 6, null, 2, "Edgeley Park rental — parking", "Hi Marcus, is the parking space allocated or first-come? It decides it for us. Viewing Thursday either way. Lucy", 0],
  ["outbound", "email", "Eleanor Hart", "All landlords", null, null, 0, "Branch update — autumn market", "A short market update from the branch: viewing numbers are up 18% on last autumn and well-priced family homes are agreeing within three weeks.", 1],
];

const SLOT_TIMES = ["09:30", "10:15", "11:00", "11:45", "13:00", "13:45", "14:30", "15:15", "16:00", "16:45"];
const AREAS = ["Bramhall", "Cheadle", "Chorlton", "Didsbury", "Heaton Moor", "Marple", "Romiley", "Stockport"];
const BRANCH = {
  branch_name: "Keystone Estates — Cheadle Branch",
  address: "48 Stockport Road, Cheadle, Stockport SK8 2AA",
  phone: "0161 496 0140",
  email: "hello@keystoneestates.example.co.uk",
  opening_hours: "Mon 09:00–17:30 · Tue 09:00–17:30 · Wed 09:00–17:30 · Thu 09:00–19:00 · Fri 09:00–17:30 · Sat 09:00–16:00 · Sun Closed (viewings by appointment)",
  note: "Keystone Estates is a member of The Property Ombudsman redress scheme and holds client money protection.",
};
// Valuation pipeline order used by PATCH /valuations/:id.
const VALUATION_FLOW = ["requested", "booked", "completed", "instructed"];

module.exports = { STAFF, STAFF_PASSWORD, LANDLORDS, PROPERTIES, APPLICANTS, TENANCIES, VIEWINGS, VALUATIONS, ALERTS, MESSAGES, SLOT_TIMES, AREAS, BRANCH, VALUATION_FLOW };
