"use strict";
// Landlord & vendor client routes (staff). The detail view joins the
// client's listings and tenancies so one call answers "what do we hold
// for this client?".
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam, required, isEmail } = require("../middleware/validate");

function gbp(pence) { return "£" + Math.round(pence / 100).toLocaleString("en-GB"); }
function shape(db, l, full = false) {
  const listings = db.prepare("SELECT COUNT(*) AS n FROM properties WHERE landlord_id = ? AND active = 1").get(l.id).n;
  const base = { id: l.id, fullName: l.full_name, email: l.email, phone: l.phone, address: l.address, clientType: l.client_type, notes: l.notes, listings };
  if (!full) return base;
  const props = db.prepare("SELECT id, title, area, listing_type, price_pence, status FROM properties WHERE landlord_id = ? AND active = 1 ORDER BY price_pence DESC").all(l.id)
    .map((p) => ({ id: p.id, title: p.title, area: p.area, listingType: p.listing_type, priceGbp: p.listing_type === "rent" ? gbp(p.price_pence) + " pcm" : gbp(p.price_pence), status: p.status }));
  const tenancies = db.prepare("SELECT t.*, p.title AS ptitle FROM tenancies t JOIN properties p ON p.id = t.property_id JOIN applicants a ON a.id = t.tenant_id WHERE p.landlord_id = ? ORDER BY t.start_date DESC").all(l.id)
    .map((t) => ({ id: t.id, propertyTitle: t.ptitle, monthlyRentGbp: gbp(t.monthly_rent_pence) + " pcm", startDate: t.start_date, endDate: t.end_date, status: t.status }));
  return { ...base, properties: props, tenancies };
}
function list(req, res) {
  const q = req.query;
  const db = getDb();
  const rows = q.type
    ? db.prepare("SELECT * FROM landlords WHERE client_type = ? ORDER BY full_name").all(q.type)
    : db.prepare("SELECT * FROM landlords ORDER BY full_name").all();
  return ok(res, { landlords: rows.map((r) => shape(db, r)), count: rows.length });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM landlords WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Client not found.");
  return ok(res, { landlord: shape(db, row, true) });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["fullName"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "fullName is required.");
  if (body.email && !isEmail(body.email)) return fail(res, 422, "VALIDATION", "Please enter a valid email address.");
  const type = ["landlord", "vendor", "both"].includes(body.clientType) ? body.clientType : "landlord";
  const db = getDb();
  const info = db.prepare("INSERT INTO landlords (full_name, email, phone, address, client_type, notes) VALUES (?, ?, ?, ?, ?, ?)")
    .run(String(body.fullName).trim(), String(body.email || ""), String(body.phone || ""), String(body.address || ""), type, String(body.notes || ""));
  const row = db.prepare("SELECT * FROM landlords WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { landlord: shape(db, row) }, 201);
}
module.exports = [
  ["GET", "/api/v1/landlords", requireAuth, list],
  ["GET", "/api/v1/landlords/:id", requireAuth, detail],
  ["POST", "/api/v1/landlords", requireAuth, create],
];
module.exports.shape = shape;
