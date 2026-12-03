"use strict";
// Branch settings routes (staff). Reading is open to the whole team;
// writing is manager-only — branch identity appears on client-facing
// paperwork, so it is a controlled change.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");

function shape(r) {
  return { branchName: r.branch_name, address: r.address, phone: r.phone, email: r.email, openingHours: r.opening_hours, note: r.note };
}
function get(req, res) {
  const row = getDb().prepare("SELECT * FROM branch_settings WHERE id = 1").get();
  if (!row) return fail(res, 404, "NOT_FOUND", "Branch settings not initialised.");
  return ok(res, { settings: shape(row) });
}
async function put(req, res) {
  const body = await readBody(req);
  const db = getDb();
  const row = db.prepare("SELECT * FROM branch_settings WHERE id = 1").get();
  db.prepare("UPDATE branch_settings SET branch_name = ?, address = ?, phone = ?, email = ?, opening_hours = ?, note = ? WHERE id = 1")
    .run(String(body.branchName ?? row.branch_name), String(body.address ?? row.address), String(body.phone ?? row.phone), String(body.email ?? row.email), String(body.openingHours ?? row.opening_hours), String(body.note ?? row.note));
  const updated = db.prepare("SELECT * FROM branch_settings WHERE id = 1").get();
  return ok(res, { settings: shape(updated) });
}
module.exports = [
  ["GET", "/api/v1/settings", requireAuth, get],
  ["PUT", "/api/v1/settings", requireAuth, requireRole("manager"), put],
];
