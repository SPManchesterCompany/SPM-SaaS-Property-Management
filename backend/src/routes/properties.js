"use strict";
// Listing management routes (staff). Search uses exactly the same
// composable filter set as the Keystone Estates Property App, so branch
// counts and app counts always agree. Create/update are role-gated:
// managers and agents manage listings; negotiators work them.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");

function gbp(pence) { return "£" + Math.round(pence / 100).toLocaleString("en-GB"); }
function shape(db, p) {
  const agent = db.prepare("SELECT id, full_name, title, role FROM staff WHERE id = ?").get(p.agent_id);
  const landlord = p.landlord_id ? db.prepare("SELECT id, full_name, client_type FROM landlords WHERE id = ?").get(p.landlord_id) : null;
  const images = db.prepare("SELECT label, colour FROM property_images WHERE property_id = ? ORDER BY sort_order").all(p.id);
  const viewingCount = db.prepare("SELECT COUNT(*) AS n FROM viewings WHERE property_id = ? AND status != 'cancelled'").get(p.id).n;
  return {
    id: p.id, title: p.title, area: p.area, postcode: p.postcode,
    listingType: p.listing_type, propertyType: p.property_type,
    pricePence: p.price_pence,
    priceGbp: p.listing_type === "rent" ? gbp(p.price_pence) + " pcm" : gbp(p.price_pence),
    priceShort: gbp(p.price_pence),
    bedrooms: p.bedrooms, bathrooms: p.bathrooms, tenure: p.tenure,
    description: p.description,
    features: p.features ? p.features.split("|") : [],
    epcRating: p.epc_rating, councilTaxBand: p.council_tax_band,
    status: p.status, featured: Boolean(p.featured), colour: p.colour,
    listedOn: p.listed_on, viewingCount, images,
    agent: agent ? { id: agent.id, fullName: agent.full_name, title: agent.title, role: agent.role } : null,
    landlord: landlord ? { id: landlord.id, fullName: landlord.full_name, clientType: landlord.client_type } : null,
  };
}
function search(req, res) {
  const q = req.query;
  const where = ["active = 1"]; const args = [];
  if (q.listingType === "buy" || q.listingType === "rent") { where.push("listing_type = ?"); args.push(q.listingType); }
  if (q.area) { where.push("area = ?"); args.push(q.area); }
  if (q.propertyType) { where.push("property_type = ?"); args.push(q.propertyType); }
  if (q.tenure) { where.push("tenure = ?"); args.push(q.tenure); }
  const minPrice = Number(q.minPrice); if (Number.isFinite(minPrice) && minPrice > 0) { where.push("price_pence >= ?"); args.push(minPrice * 100); }
  const maxPrice = Number(q.maxPrice); if (Number.isFinite(maxPrice) && maxPrice > 0) { where.push("price_pence <= ?"); args.push(maxPrice * 100); }
  const minBeds = Number(q.minBedrooms); if (Number.isFinite(minBeds) && minBeds > 0) { where.push("bedrooms >= ?"); args.push(minBeds); }
  if (q.keyword) { where.push("(title LIKE ? OR area LIKE ? OR description LIKE ? OR property_type LIKE ?)"); const k = "%" + q.keyword + "%"; args.push(k, k, k, k); }
  if (q.status) { where.push("status = ?"); args.push(q.status); }
  const agentId = idParam(q.agentId); if (agentId) { where.push("agent_id = ?"); args.push(agentId); }
  let order = "featured DESC, price_pence DESC";
  if (q.sort === "price_asc") order = "price_pence ASC";
  if (q.sort === "price_desc") order = "price_pence DESC";
  if (q.sort === "beds_desc") order = "bedrooms DESC, price_pence DESC";
  const db = getDb();
  const rows = db.prepare("SELECT * FROM properties WHERE " + where.join(" AND ") + " ORDER BY " + order).all(...args);
  return ok(res, { properties: rows.map((r) => shape(db, r)), count: rows.length });
}
function areas(req, res) {
  const rows = getDb().prepare("SELECT area, COUNT(*) AS n, MIN(price_pence) AS minPrice FROM properties WHERE active = 1 GROUP BY area ORDER BY area").all();
  return ok(res, { areas: rows.map((r) => ({ name: r.area, listings: r.n, fromGbp: gbp(r.minPrice) })) });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM properties WHERE id = ? AND active = 1").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Listing not found.");
  return ok(res, { property: shape(db, row) });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["title", "area", "postcode", "listingType", "propertyType"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  if (body.listingType !== "buy" && body.listingType !== "rent") return fail(res, 422, "VALIDATION", "listingType must be buy or rent.");
  const price = Number(body.pricePence ?? (Number(body.priceGbp) * 100));
  if (!Number.isFinite(price) || price <= 0) return fail(res, 422, "VALIDATION", "A positive price is required (pricePence or priceGbp).");
  const beds = Number(body.bedrooms); if (!Number.isInteger(beds) || beds < 0 || beds > 12) return fail(res, 422, "VALIDATION", "bedrooms must be a whole number between 0 and 12.");
  const db = getDb();
  const agentId = idParam(body.agentId) || req.user.id;
  if (!db.prepare("SELECT id FROM staff WHERE id = ? AND active = 1").get(agentId)) return fail(res, 422, "VALIDATION", "agentId must be a branch staff member.");
  const landlordId = body.landlordId ? idParam(body.landlordId) : null;
  const info = db.prepare("INSERT INTO properties (title, area, postcode, listing_type, property_type, price_pence, bedrooms, bathrooms, tenure, description, features, epc_rating, council_tax_band, status, featured, colour, agent_id, landlord_id, listed_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?, ?, ?)")
    .run(String(body.title).trim(), String(body.area).trim(), String(body.postcode).trim().toUpperCase(), body.listingType, String(body.propertyType).trim(), Math.round(price), beds, Number(body.bathrooms) || 1, String(body.tenure || "Freehold"), String(body.description || ""), String(body.features || ""), String(body.epcRating || "C"), String(body.councilTaxBand || "C"), body.featured ? 1 : 0, String(body.colour || "#1E5B3F"), agentId, landlordId, new Date().toISOString().slice(0, 10));
  const pid = Number(info.lastInsertRowid);
  const img = db.prepare("INSERT INTO property_images (property_id, label, colour, sort_order) VALUES (?, ?, ?, ?)");
  ["Front elevation", "Living space", "Kitchen", "Garden"].forEach((label, j) => img.run(pid, label, String(body.colour || "#1E5B3F"), j));
  const row = db.prepare("SELECT * FROM properties WHERE id = ?").get(pid);
  return ok(res, { property: shape(db, row) }, 201);
}
async function update(req, res, params) {
  const body = await readBody(req);
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM properties WHERE id = ? AND active = 1").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Listing not found.");
  const STATUSES = ["available", "under_offer", "sold_stc", "let_agreed"];
  if (body.status !== undefined && !STATUSES.includes(body.status)) return fail(res, 422, "VALIDATION", "status must be one of: " + STATUSES.join(", ") + ".");
  const price = body.pricePence !== undefined ? Number(body.pricePence) : (body.priceGbp !== undefined ? Number(body.priceGbp) * 100 : row.price_pence);
  if (!Number.isFinite(price) || price <= 0) return fail(res, 422, "VALIDATION", "Price must be positive.");
  db.prepare("UPDATE properties SET price_pence = ?, status = ?, featured = ? WHERE id = ?")
    .run(Math.round(price), body.status ?? row.status, body.featured !== undefined ? (body.featured ? 1 : 0) : row.featured, id);
  const updated = db.prepare("SELECT * FROM properties WHERE id = ?").get(id);
  return ok(res, { property: shape(db, updated) });
}
module.exports = [
  ["GET", "/api/v1/properties", requireAuth, search],
  ["GET", "/api/v1/properties/:id", requireAuth, detail],
  ["POST", "/api/v1/properties", requireAuth, requireRole("manager", "agent"), create],
  ["PATCH", "/api/v1/properties/:id", requireAuth, requireRole("manager", "agent"), update],
  ["GET", "/api/v1/areas", requireAuth, areas],
];
module.exports.shape = shape;
module.exports.gbp = gbp;
