"use strict";
// Valuation pipeline routes (staff). Requests arrive from the Property
// App funnel and from branch intake; the team progresses each one
// requested → booked → completed → instructed (or cancelled).
// Forward-only progression is enforced server-side.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");
const { keyReference } = require("../utils/tokens");
const { VALUATION_FLOW } = require("../seed-data");

function gbp(pence) { return pence > 0 ? "£" + Math.round(pence / 100).toLocaleString("en-GB") : "—"; }
function shape(db, v) {
  const s = v.assigned_staff_id ? db.prepare("SELECT id, full_name, title FROM staff WHERE id = ?").get(v.assigned_staff_id) : null;
  return {
    id: v.id, reference: v.reference, sellerName: v.seller_name, sellerEmail: v.seller_email, sellerPhone: v.seller_phone,
    address: v.address, postcode: v.postcode, propertyType: v.property_type, bedrooms: v.bedrooms,
    timeline: v.timeline, status: v.status, preferredDate: v.preferred_date,
    estimatedValuePence: v.estimated_value_pence, estimatedValueGbp: gbp(v.estimated_value_pence),
    notes: v.notes, createdAt: v.created_at,
    assignedTo: s ? { id: s.id, fullName: s.full_name, title: s.title } : null,
  };
}
function list(req, res) {
  const q = req.query;
  const where = []; const args = [];
  if (q.status) { where.push("status = ?"); args.push(q.status); }
  const staffId = idParam(q.assignedStaffId); if (staffId) { where.push("assigned_staff_id = ?"); args.push(staffId); }
  const db = getDb();
  const rows = db.prepare("SELECT * FROM valuations" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY id DESC").all(...args);
  return ok(res, { valuations: rows.map((r) => shape(db, r)), count: rows.length });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM valuations WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Valuation not found.");
  return ok(res, { valuation: shape(db, row) });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["address", "postcode", "propertyType", "timeline"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  const beds = Number(body.bedrooms);
  if (!Number.isInteger(beds) || beds < 0 || beds > 12) return fail(res, 422, "VALIDATION", "bedrooms must be a whole number between 0 and 12.");
  const db = getDb();
  const assignee = idParam(body.assignedStaffId) || null;
  if (assignee && !db.prepare("SELECT id FROM staff WHERE id = ? AND active = 1").get(assignee)) return fail(res, 422, "VALIDATION", "assignedStaffId must be a branch staff member.");
  const reference = keyReference();
  const info = db.prepare("INSERT INTO valuations (reference, seller_name, seller_email, seller_phone, address, postcode, property_type, bedrooms, timeline, preferred_date, assigned_staff_id, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(reference, String(body.sellerName || ""), String(body.sellerEmail || ""), String(body.sellerPhone || ""), String(body.address).trim(), String(body.postcode).trim().toUpperCase(), String(body.propertyType), beds, String(body.timeline), String(body.preferredDate || ""), assignee, String(body.notes || ""));
  const row = db.prepare("SELECT * FROM valuations WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { valuation: shape(db, row) }, 201);
}
async function progress(req, res, params) {
  const body = await readBody(req);
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM valuations WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Valuation not found.");
  if (body.status !== undefined) {
    if (body.status === "cancelled") {
      if (row.status === "instructed") return fail(res, 409, "INVALID_TRANSITION", "An instructed valuation cannot be cancelled.");
    } else {
      const cur = VALUATION_FLOW.indexOf(row.status);
      const nxt = VALUATION_FLOW.indexOf(body.status);
      if (nxt === -1) return fail(res, 422, "VALIDATION", "status must be one of: " + VALUATION_FLOW.join(", ") + ", cancelled.");
      if (nxt <= cur) return fail(res, 409, "INVALID_TRANSITION", "Valuations move forward only (" + VALUATION_FLOW.join(" → ") + "). Current status is " + row.status + ".");
    }
  }
  const estimate = body.estimatedValueGbp !== undefined ? Math.round(Number(body.estimatedValueGbp) * 100) : (body.estimatedValuePence !== undefined ? Number(body.estimatedValuePence) : row.estimated_value_pence);
  if (!Number.isFinite(estimate) || estimate < 0) return fail(res, 422, "VALIDATION", "Estimated value must be zero or positive.");
  const assignee = body.assignedStaffId !== undefined ? (idParam(body.assignedStaffId) || null) : row.assigned_staff_id;
  db.prepare("UPDATE valuations SET status = ?, estimated_value_pence = ?, assigned_staff_id = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
    .run(body.status ?? row.status, estimate, assignee, body.notes !== undefined ? String(body.notes) : row.notes, id);
  const updated = db.prepare("SELECT * FROM valuations WHERE id = ?").get(id);
  return ok(res, { valuation: shape(db, updated) });
}
module.exports = [
  ["GET", "/api/v1/valuations", requireAuth, list],
  ["GET", "/api/v1/valuations/:id", requireAuth, detail],
  ["POST", "/api/v1/valuations", requireAuth, create],
  ["PATCH", "/api/v1/valuations/:id", requireAuth, progress],
];
module.exports.shape = shape;
