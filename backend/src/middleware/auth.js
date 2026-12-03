"use strict";
// Bearer-token authentication for branch staff. Tokens are opaque random
// values stored in the sessions table with an expiry; the staff role
// (manager / agent / negotiator) is loaded with the session and enforced
// by requireRole on the routes that need it.
const { getDb } = require("../db");
const { fail } = require("../utils/respond");
function requireAuth(req, res, next) {
  const header = req.headers["authorization"] || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return fail(res, 401, "UNAUTHORISED", "Sign in is required for this action.");
  const row = getDb().prepare(
    "SELECT s2.id, s2.full_name, s2.email, s2.phone, s2.role, s2.title FROM sessions s JOIN staff s2 ON s2.id = s.staff_id WHERE s.token = ? AND s.expires_at > datetime('now') AND s2.active = 1"
  ).get(token);
  if (!row) return fail(res, 401, "SESSION_EXPIRED", "Your session has expired. Please sign in again.");
  req.user = row; req.token = token;
  return next();
}
function requireRole(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user) return fail(res, 401, "UNAUTHORISED", "Sign in is required for this action.");
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, "FORBIDDEN", "Your role (" + req.user.role + ") cannot do this. Ask a " + roles.join(" or ") + ".");
    }
    return next();
  };
}
module.exports = { requireAuth, requireRole };
