"use strict";
// Staff authentication and account routes. Staff accounts are created by
// seeding (or by a manager in a live deployment); there is no public
// registration — this is branch software, not a consumer app.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { verifyPassword, newToken } = require("../utils/tokens");
const { requireAuth } = require("../middleware/auth");
const { required } = require("../middleware/validate");

const TTL_HOURS = Number(process.env.TOKEN_TTL_HOURS || 72);
function publicUser(u) {
  return { id: u.id, fullName: u.full_name, email: u.email, phone: u.phone, title: u.title, role: u.role };
}
function startSession(db, staffId) {
  const token = newToken();
  db.prepare("INSERT INTO sessions (token, staff_id, expires_at) VALUES (?, ?, datetime('now', ?))")
    .run(token, staffId, "+" + TTL_HOURS + " hours");
  return token;
}
async function login(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["email", "password"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Email and password are required.");
  const db = getDb();
  const user = db.prepare("SELECT * FROM staff WHERE email = ? AND active = 1").get(String(body.email).toLowerCase());
  if (!user || !verifyPassword(String(body.password), user.password_hash))
    return fail(res, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  return ok(res, { token: startSession(db, user.id), user: publicUser(user) });
}
function me(req, res) { return ok(res, { user: publicUser(req.user) }); }
async function updateProfile(req, res) {
  const body = await readBody(req);
  const db = getDb();
  db.prepare("UPDATE staff SET full_name = ?, phone = ? WHERE id = ?")
    .run(String(body.fullName || req.user.full_name), String(body.phone ?? req.user.phone), req.user.id);
  const user = db.prepare("SELECT * FROM staff WHERE id = ?").get(req.user.id);
  return ok(res, { user: publicUser(user) });
}
function logout(req, res) {
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(req.token);
  return ok(res, { signedOut: true });
}
module.exports = [
  ["POST", "/api/v1/auth/login", login],
  ["GET", "/api/v1/auth/me", requireAuth, me],
  ["PUT", "/api/v1/auth/profile", requireAuth, updateProfile],
  ["POST", "/api/v1/auth/logout", requireAuth, logout],
];
