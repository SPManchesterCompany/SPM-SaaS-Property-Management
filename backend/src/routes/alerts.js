"use strict";
// Saved-search alert routes (staff view). Each alert belongs to an
// applicant and stores the same filter set as listing search. Match
// counts — and the matching listings themselves — are computed live
// against current listings on every read, so they can never go stale.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");

function matchRows(db, a) {
  const where = ["active = 1", "listing_type = ?"]; const args = [a.listing_type];
  if (a.area) { where.push("area = ?"); args.push(a.area); }
  if (a.property_type) { where.push("property_type = ?"); args.push(a.property_type); }
  if (a.min_price > 0) { where.push("price_pence >= ?"); args.push(a.min_price * 100); }
  if (a.max_price > 0) { where.push("price_pence <= ?"); args.push(a.max_price * 100); }
  if (a.min_bedrooms > 0) { where.push("bedrooms >= ?"); args.push(a.min_bedrooms); }
  return db.prepare("SELECT id, title, area, price_pence FROM properties WHERE " + where.join(" AND ") + " ORDER BY price_pence DESC").all(...args);
}
function shape(db, a) {
  const applicant = a.applicant_id ? db.prepare("SELECT id, full_name FROM applicants WHERE id = ?").get(a.applicant_id) : null;
  const matches = matchRows(db, a);
  const gbp = (n, rent) => "£" + Math.round(n / 100).toLocaleString("en-GB") + (rent ? " pcm" : "");
  return {
    id: a.id, name: a.name, listingType: a.listing_type, area: a.area,
    minPrice: a.min_price, maxPrice: a.max_price, minBedrooms: a.min_bedrooms,
    propertyType: a.property_type, active: Boolean(a.active), createdAt: a.created_at,
    applicant: applicant ? { id: applicant.id, fullName: applicant.full_name } : null,
    matches: matches.length,
    matchingProperties: matches.map((m) => ({ id: m.id, title: m.title, area: m.area, priceGbp: gbp(m.price_pence, a.listing_type === "rent") })),
  };
}
function list(req, res) {
  const db = getDb();
  const applicantId = idParam(req.query.applicantId);
  const rows = applicantId
    ? db.prepare("SELECT * FROM alerts WHERE applicant_id = ? ORDER BY id DESC").all(applicantId)
    : db.prepare("SELECT * FROM alerts ORDER BY id DESC").all();
  return ok(res, { alerts: rows.map((r) => shape(db, r)), count: rows.length });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["name"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Please give the alert a name.");
  const db = getDb();
  const applicantId = idParam(body.applicantId);
  if (applicantId && !db.prepare("SELECT id FROM applicants WHERE id = ?").get(applicantId)) return fail(res, 404, "NOT_FOUND", "Applicant not found.");
  const listingType = body.listingType === "rent" ? "rent" : "buy";
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.round(n) : 0; };
  const info = db.prepare("INSERT INTO alerts (applicant_id, name, listing_type, area, min_price, max_price, min_bedrooms, property_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(applicantId || null, String(body.name).trim(), listingType, String(body.area || ""), num(body.minPrice), num(body.maxPrice), num(body.minBedrooms), String(body.propertyType || ""));
  const row = db.prepare("SELECT * FROM alerts WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { alert: shape(db, row) }, 201);
}
function remove(req, res, params) {
  const id = idParam(params.id);
  const info = getDb().prepare("DELETE FROM alerts WHERE id = ?").run(id || 0);
  if (!info.changes) return fail(res, 404, "NOT_FOUND", "Alert not found.");
  return ok(res, { deleted: true });
}
module.exports = [
  ["GET", "/api/v1/alerts", requireAuth, list],
  ["POST", "/api/v1/alerts", requireAuth, create],
  ["DELETE", "/api/v1/alerts/:id", requireAuth, remove],
];
module.exports.shape = shape;
module.exports.matchRows = matchRows;
