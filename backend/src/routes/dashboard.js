"use strict";
// Dashboard aggregate route (staff): one call powers the whole home
// view — headline counts, today's diary, the valuation pipeline and
// the newest inbox items. All counts are computed live.
const { getDb } = require("../db");
const { ok } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const viewingShape = require("./viewings").shape;
const { matchRows } = require("./alerts");

function dashboard(req, res) {
  const db = getDb();
  const n = (sql, ...a) => db.prepare(sql).get(...a).n;
  const today = new Date().toISOString().slice(0, 10);
  const alerts = db.prepare("SELECT * FROM alerts WHERE active = 1").all();
  const totalMatches = alerts.reduce((sum, a) => sum + matchRows(db, a).length, 0);
  const todays = db.prepare("SELECT * FROM viewings WHERE viewing_date = ? AND status != 'cancelled' ORDER BY start_time").all(today).map((v) => viewingShape(db, v));
  const upcoming = db.prepare("SELECT * FROM viewings WHERE viewing_date >= ? AND status = 'confirmed' ORDER BY viewing_date, start_time LIMIT 5").all(today).map((v) => viewingShape(db, v));
  const pipeline = db.prepare("SELECT status, COUNT(*) AS n FROM valuations GROUP BY status").all();
  const unread = db.prepare("SELECT * FROM messages WHERE is_read = 0 ORDER BY id DESC LIMIT 4").all()
    .map((m) => ({ id: m.id, fromName: m.from_name, subject: m.subject, createdAt: m.created_at }));
  return ok(res, {
    stats: {
      activeListings: n("SELECT COUNT(*) AS n FROM properties WHERE active = 1"),
      availableListings: n("SELECT COUNT(*) AS n FROM properties WHERE active = 1 AND status = 'available'"),
      underOffer: n("SELECT COUNT(*) AS n FROM properties WHERE active = 1 AND status IN ('under_offer','sold_stc')"),
      letAgreed: n("SELECT COUNT(*) AS n FROM properties WHERE active = 1 AND status = 'let_agreed'"),
      viewingsToday: todays.length,
      upcomingViewings: n("SELECT COUNT(*) AS n FROM viewings WHERE status = 'confirmed' AND viewing_date >= ?", today),
      openValuations: n("SELECT COUNT(*) AS n FROM valuations WHERE status IN ('requested','booked')"),
      activeApplicants: n("SELECT COUNT(*) AS n FROM applicants WHERE status != 'archived'"),
      activeTenancies: n("SELECT COUNT(*) AS n FROM tenancies WHERE status = 'active'"),
      unreadMessages: n("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"),
      activeAlerts: alerts.length,
      alertMatches: totalMatches,
    },
    todaysViewings: todays,
    upcomingViewings: upcoming,
    valuationPipeline: pipeline,
    unreadMessages: unread,
  });
}
module.exports = [
  ["GET", "/api/v1/dashboard", requireAuth, dashboard],
];
