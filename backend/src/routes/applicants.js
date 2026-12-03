"use strict";
// Applicant & tenant register routes (staff). One record per buyer,
// tenant or seller the branch is working with; the detail view joins
// their viewings, alerts and any tenancy.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam, required, isEmail } = require("../middleware/validate");
const viewingShape = require("./viewings").shape;

function gbp(pence) { return "£" + Math.round(pence / 100).toLocaleString("en-GB"); }
function shape(db, a, full = false) {
  const base = {
    id: a.id, fullName: a.full_name, email: a.email, phone: a.phone,
    type: a.applicant_type, status: a.status,
    maxBudgetPence: a.max_budget_pence,
    maxBudgetGbp: a.applicant_type === "tenant" ? gbp(a.max_budget_pence) + " pcm" : gbp(a.max_budget_pence),
    minBedrooms: a.min_bedrooms, preferredAreas: a.preferred_areas,
    notes: a.notes, registeredOn: a.registered_on,
    viewingCount: db.prepare("SELECT COUNT(*) AS n FROM viewings WHERE applicant_id = ? AND status != 'cancelled'").get(a.id).n,
    alertCount: db.prepare("SELECT COUNT(*) AS n FROM alerts WHERE applicant_id = ? AND active = 1").get(a.id).n,
  };
  if (!full) return base;
  const viewings = db.prepare("SELECT * FROM viewings WHERE applicant_id = ? ORDER BY viewing_date DESC, start_time DESC").all(a.id).map((v) => viewingShape(db, v));
  const alerts = db.prepare("SELECT * FROM alerts WHERE applicant_id = ? ORDER BY id DESC").all(a.id)
    .map((al) => ({ id: al.id, name: al.name, listingType: al.listing_type, area: al.area, maxPrice: al.max_price, minBedrooms: al.min_bedrooms, propertyType: al.property_type }));
  const tenancies = db.prepare("SELECT t.*, p.title AS ptitle, p.area AS parea FROM tenancies t JOIN properties p ON p.id = t.property_id WHERE t.tenant_id = ? ORDER BY t.start_date DESC").all(a.id)
    .map((t) => ({ id: t.id, property: { id: t.property_id, title: t.ptitle, area: t.parea }, monthlyRentGbp: gbp(t.monthly_rent_pence) + " pcm", startDate: t.start_date, endDate: t.end_date, status: t.status }));
  return { ...base, viewings, alerts, tenancies };
}
function list(req, res) {
  const q = req.query;
  const where = []; const args = [];
  if (q.type) { where.push("applicant_type = ?"); args.push(q.type); }
  if (q.status) { where.push("status = ?"); args.push(q.status); }
  if (q.keyword) { where.push("(full_name LIKE ? OR email LIKE ? OR preferred_areas LIKE ?)"); const k = "%" + q.keyword + "%"; args.push(k, k, k); }
  const db = getDb();
  const rows = db.prepare("SELECT * FROM applicants" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY full_name").all(...args);
  return ok(res, { applicants: rows.map((r) => shape(db, r)), count: rows.length });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM applicants WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Applicant not found.");
  return ok(res, { applicant: shape(db, row, true) });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["fullName"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "fullName is required.");
  if (body.email && !isEmail(body.email)) return fail(res, 422, "VALIDATION", "Please enter a valid email address.");
  const type = ["buyer", "tenant", "seller"].includes(body.type) ? body.type : "buyer";
  const budget = Number(body.maxBudgetGbp) > 0 ? Math.round(Number(body.maxBudgetGbp) * 100) : (Number(body.maxBudgetPence) || 0);
  const db = getDb();
  const info = db.prepare("INSERT INTO applicants (full_name, email, phone, applicant_type, max_budget_pence, min_bedrooms, preferred_areas, notes, registered_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(String(body.fullName).trim(), String(body.email || ""), String(body.phone || ""), type, budget, Number(body.minBedrooms) || 0, String(body.preferredAreas || ""), String(body.notes || ""), new Date().toISOString().slice(0, 10));
  const row = db.prepare("SELECT * FROM applicants WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { applicant: shape(db, row) }, 201);
}
async function update(req, res, params) {
  const body = await readBody(req);
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM applicants WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Applicant not found.");
  const STATUSES = ["active", "viewing", "offer", "let_agreed", "archived"];
  if (body.status !== undefined && !STATUSES.includes(body.status)) return fail(res, 422, "VALIDATION", "status must be one of: " + STATUSES.join(", ") + ".");
  db.prepare("UPDATE applicants SET status = ?, notes = ? WHERE id = ?")
    .run(body.status ?? row.status, body.notes !== undefined ? String(body.notes) : row.notes, id);
  const updated = db.prepare("SELECT * FROM applicants WHERE id = ?").get(id);
  return ok(res, { applicant: shape(db, updated, true) });
}
module.exports = [
  ["GET", "/api/v1/applicants", requireAuth, list],
  ["GET", "/api/v1/applicants/:id", requireAuth, detail],
  ["POST", "/api/v1/applicants", requireAuth, create],
  ["PATCH", "/api/v1/applicants/:id", requireAuth, update],
];
module.exports.shape = shape;
