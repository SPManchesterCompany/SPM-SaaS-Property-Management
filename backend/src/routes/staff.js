"use strict";
// Branch team routes (staff). Powers the diary's agent filter, the
// listing form's agent picker and the Reports workload table.
const { getDb } = require("../db");
const { ok, fail } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam } = require("../middleware/validate");

function shape(db, s) {
  const listings = db.prepare("SELECT COUNT(*) AS n FROM properties WHERE agent_id = ? AND active = 1").get(s.id).n;
  const viewings = db.prepare("SELECT COUNT(*) AS n FROM viewings WHERE agent_id = ? AND status = 'confirmed' AND viewing_date >= date('now')").get(s.id).n;
  return { id: s.id, fullName: s.full_name, email: s.email, phone: s.phone, title: s.title, role: s.role, patch: s.patch, activeListings: listings, upcomingViewings: viewings };
}
function list(req, res) {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM staff WHERE active = 1 ORDER BY id").all();
  return ok(res, { staff: rows.map((r) => shape(db, r)), count: rows.length });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM staff WHERE id = ? AND active = 1").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Staff member not found.");
  return ok(res, { member: shape(db, row) });
}
module.exports = [
  ["GET", "/api/v1/staff", requireAuth, list],
  ["GET", "/api/v1/staff/:id", requireAuth, detail],
];
module.exports.shape = shape;
