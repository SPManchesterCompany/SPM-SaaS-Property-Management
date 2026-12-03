"use strict";
// Branch viewing diary routes (staff). The team books viewings on behalf
// of applicants. Conflict rule: one live viewing per conducting agent per
// date+slot — checked in the API and backed by a partial unique index
// (cancelled rows excluded), so a cancelled slot is genuinely re-bookable.
// References use the KEY- prefix shared with the Property App.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { isDate, isTime, idParam } = require("../middleware/validate");
const { SLOT_TIMES } = require("../seed-data");
const { keyReference } = require("../utils/tokens");

function shape(db, v) {
  const p = db.prepare("SELECT id, title, area, postcode, listing_type, price_pence FROM properties WHERE id = ?").get(v.property_id);
  const a = v.applicant_id ? db.prepare("SELECT id, full_name, email, phone, applicant_type FROM applicants WHERE id = ?").get(v.applicant_id) : null;
  const s = db.prepare("SELECT id, full_name, title, role FROM staff WHERE id = ?").get(v.agent_id);
  const gbp = (n) => "£" + Math.round(n / 100).toLocaleString("en-GB");
  return {
    id: v.id, reference: v.reference, status: v.status,
    date: v.viewing_date, time: v.start_time, notes: v.notes, feedback: v.feedback, createdAt: v.created_at,
    property: p ? { id: p.id, title: p.title, area: p.area, postcode: p.postcode, listingType: p.listing_type, priceGbp: p.listing_type === "rent" ? gbp(p.price_pence) + " pcm" : gbp(p.price_pence) } : null,
    applicant: a ? { id: a.id, fullName: a.full_name, email: a.email, phone: a.phone, type: a.applicant_type } : null,
    agent: s ? { id: s.id, fullName: s.full_name, title: s.title, role: s.role } : null,
  };
}
function availability(req, res) {
  const q = req.query;
  const agentId = idParam(q.agentId);
  if (!agentId) return fail(res, 422, "VALIDATION", "agentId is required.");
  if (!isDate(q.date)) return fail(res, 422, "VALIDATION", "date must be YYYY-MM-DD.");
  const day = new Date(q.date + "T00:00:00Z").getUTCDay();
  if (day === 0) return ok(res, { date: q.date, agentId, slots: [], closed: true, closedReason: "The branch is closed on Sundays." });
  const db = getDb();
  const taken = new Set(db.prepare(
    "SELECT start_time FROM viewings WHERE agent_id = ? AND viewing_date = ? AND status != 'cancelled'"
  ).all(agentId, q.date).map((r) => r.start_time));
  const today = new Date().toISOString().slice(0, 10);
  const nowTime = new Date().toISOString().slice(11, 16);
  const slots = SLOT_TIMES.map((time) => ({
    time,
    available: !taken.has(time) && !(q.date === today && time <= nowTime) && q.date >= today,
  }));
  return ok(res, { date: q.date, agentId, slots, closed: false });
}
async function create(req, res) {
  const body = await readBody(req);
  const propertyId = idParam(body.propertyId);
  const applicantId = idParam(body.applicantId);
  if (!propertyId) return fail(res, 422, "VALIDATION", "propertyId is required.");
  if (!applicantId) return fail(res, 422, "VALIDATION", "applicantId is required — viewings are booked for a registered applicant.");
  if (!isDate(body.date)) return fail(res, 422, "VALIDATION", "date must be YYYY-MM-DD.");
  if (!isTime(body.time) || !SLOT_TIMES.includes(body.time)) return fail(res, 422, "VALIDATION", "time must be one of the viewing slot times.");
  if (body.date < new Date().toISOString().slice(0, 10)) return fail(res, 422, "VALIDATION", "Viewings cannot be booked in the past.");
  const db = getDb();
  const property = db.prepare("SELECT * FROM properties WHERE id = ? AND active = 1").get(propertyId);
  if (!property) return fail(res, 404, "NOT_FOUND", "Listing not found.");
  if (property.status !== "available") return fail(res, 422, "VALIDATION", "This property is " + property.status.replace(/_/g, " ") + " and is not open for viewings.");
  if (!db.prepare("SELECT id FROM applicants WHERE id = ?").get(applicantId)) return fail(res, 404, "NOT_FOUND", "Applicant not found.");
  const agentId = idParam(body.agentId) || property.agent_id;
  if (!db.prepare("SELECT id FROM staff WHERE id = ? AND active = 1").get(agentId)) return fail(res, 422, "VALIDATION", "agentId must be a branch staff member.");
  const clash = db.prepare("SELECT id FROM viewings WHERE agent_id = ? AND viewing_date = ? AND start_time = ? AND status != 'cancelled'").get(agentId, body.date, body.time);
  if (clash) return fail(res, 409, "SLOT_TAKEN", "That agent already has a viewing at that time. Please choose another slot or agent.");
  const reference = keyReference();
  try {
    const info = db.prepare("INSERT INTO viewings (reference, property_id, applicant_id, agent_id, viewing_date, start_time, notes) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(reference, propertyId, applicantId, agentId, body.date, body.time, String(body.notes || ""));
    const row = db.prepare("SELECT * FROM viewings WHERE id = ?").get(info.lastInsertRowid);
    return ok(res, { viewing: shape(db, row) }, 201);
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) return fail(res, 409, "SLOT_TAKEN", "That agent already has a viewing at that time. Please choose another slot or agent.");
    throw e;
  }
}
function list(req, res) {
  const q = req.query;
  const where = []; const args = [];
  if (q.date) { where.push("viewing_date = ?"); args.push(q.date); }
  if (q.from) { where.push("viewing_date >= ?"); args.push(q.from); }
  if (q.to) { where.push("viewing_date <= ?"); args.push(q.to); }
  const agentId = idParam(q.agentId); if (agentId) { where.push("agent_id = ?"); args.push(agentId); }
  const propertyId = idParam(q.propertyId); if (propertyId) { where.push("property_id = ?"); args.push(propertyId); }
  const applicantId = idParam(q.applicantId); if (applicantId) { where.push("applicant_id = ?"); args.push(applicantId); }
  if (q.status) { where.push("status = ?"); args.push(q.status); }
  const db = getDb();
  const rows = db.prepare("SELECT * FROM viewings" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY viewing_date ASC, start_time ASC").all(...args);
  return ok(res, { viewings: rows.map((r) => shape(db, r)), count: rows.length });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Viewing not found.");
  return ok(res, { viewing: shape(db, row) });
}
function cancel(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Viewing not found.");
  if (row.status === "cancelled") return fail(res, 409, "ALREADY_CANCELLED", "This viewing is already cancelled.");
  db.prepare("UPDATE viewings SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(id);
  const updated = db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  return ok(res, { viewing: shape(db, updated) });
}
async function reschedule(req, res, params) {
  const body = await readBody(req);
  if (!isDate(body.date)) return fail(res, 422, "VALIDATION", "date must be YYYY-MM-DD.");
  if (!isTime(body.time) || !SLOT_TIMES.includes(body.time)) return fail(res, 422, "VALIDATION", "time must be one of the viewing slot times.");
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Viewing not found.");
  if (row.status === "cancelled") return fail(res, 409, "ALREADY_CANCELLED", "A cancelled viewing cannot be rescheduled. Please book a new viewing.");
  const clash = db.prepare("SELECT id FROM viewings WHERE agent_id = ? AND viewing_date = ? AND start_time = ? AND status != 'cancelled' AND id != ?").get(row.agent_id, body.date, body.time, id);
  if (clash) return fail(res, 409, "SLOT_TAKEN", "That agent already has a viewing at that time. Please choose another slot.");
  db.prepare("UPDATE viewings SET viewing_date = ?, start_time = ?, updated_at = datetime('now') WHERE id = ?").run(body.date, body.time, id);
  const updated = db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  return ok(res, { viewing: shape(db, updated) });
}
async function complete(req, res, params) {
  const body = await readBody(req);
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Viewing not found.");
  if (row.status === "cancelled") return fail(res, 409, "ALREADY_CANCELLED", "A cancelled viewing cannot be completed.");
  db.prepare("UPDATE viewings SET status = 'completed', feedback = ?, updated_at = datetime('now') WHERE id = ?").run(String(body.feedback || row.feedback), id);
  const updated = db.prepare("SELECT * FROM viewings WHERE id = ?").get(id);
  return ok(res, { viewing: shape(db, updated) });
}
module.exports = [
  ["GET", "/api/v1/availability", requireAuth, availability],
  ["POST", "/api/v1/viewings", requireAuth, create],
  ["GET", "/api/v1/viewings", requireAuth, list],
  ["GET", "/api/v1/viewings/:id", requireAuth, detail],
  ["PATCH", "/api/v1/viewings/:id/cancel", requireAuth, cancel],
  ["PATCH", "/api/v1/viewings/:id/reschedule", requireAuth, reschedule],
  ["PATCH", "/api/v1/viewings/:id/complete", requireAuth, complete],
];
module.exports.shape = shape;
