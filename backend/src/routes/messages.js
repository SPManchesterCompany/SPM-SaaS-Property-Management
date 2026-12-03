"use strict";
// Branch inbox routes (staff): inbound enquiries from applicants and
// landlords, outbound replies and call notes in one chronological feed.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");

function shape(m) {
  return {
    id: m.id, direction: m.direction, channel: m.channel,
    fromName: m.from_name, toName: m.to_name,
    applicantId: m.applicant_id, landlordId: m.landlord_id, staffId: m.staff_id,
    subject: m.subject, body: m.body, isRead: Boolean(m.is_read), createdAt: m.created_at,
  };
}
function list(req, res) {
  const q = req.query;
  const where = []; const args = [];
  if (q.direction) { where.push("direction = ?"); args.push(q.direction); }
  if (q.unread === "1") where.push("is_read = 0");
  const db = getDb();
  const rows = db.prepare("SELECT * FROM messages" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY id DESC LIMIT 100").all(...args);
  const unread = db.prepare("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0").get().n;
  return ok(res, { messages: rows.map(shape), count: rows.length, unreadCount: unread });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["body"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "A message body is required.");
  const db = getDb();
  const info = db.prepare("INSERT INTO messages (direction, channel, from_name, to_name, applicant_id, landlord_id, staff_id, subject, body, is_read) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)")
    .run(body.direction === "inbound" ? "inbound" : "outbound", String(body.channel || "email"),
      String(body.fromName || req.user.full_name), String(body.toName || ""),
      idParam(body.applicantId) || null, idParam(body.landlordId) || null, req.user.id,
      String(body.subject || ""), String(body.body));
  const row = db.prepare("SELECT * FROM messages WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { message: shape(row) }, 201);
}
function markRead(req, res, params) {
  const id = idParam(params.id);
  const info = getDb().prepare("UPDATE messages SET is_read = 1 WHERE id = ?").run(id || 0);
  if (!info.changes) return fail(res, 404, "NOT_FOUND", "Message not found.");
  return ok(res, { updated: true });
}
module.exports = [
  ["GET", "/api/v1/messages", requireAuth, list],
  ["POST", "/api/v1/messages", requireAuth, create],
  ["PATCH", "/api/v1/messages/:id/read", requireAuth, markRead],
];
