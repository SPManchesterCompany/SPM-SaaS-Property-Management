"use strict";
// Reports route (staff): branch performance aggregates computed live —
// stock by status and area, diary throughput, valuation conversion and
// per-negotiator workload. No cached figures anywhere.
const { getDb } = require("../db");
const { ok } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");

function gbp(pence) { return "£" + Math.round(pence / 100).toLocaleString("en-GB"); }
function summary(req, res) {
  const db = getDb();
  const byStatus = db.prepare("SELECT status, COUNT(*) AS n FROM properties WHERE active = 1 GROUP BY status ORDER BY n DESC").all();
  const byArea = db.prepare("SELECT area, COUNT(*) AS n, AVG(price_pence) AS avgPrice FROM properties WHERE active = 1 GROUP BY area ORDER BY n DESC, area").all()
    .map((r) => ({ area: r.area, listings: r.n, averagePriceGbp: gbp(Math.round(r.avgPrice)) }));
  const byType = db.prepare("SELECT listing_type AS type, COUNT(*) AS n, SUM(price_pence) AS total FROM properties WHERE active = 1 GROUP BY listing_type").all()
    .map((r) => ({ type: r.type, listings: r.n, totalValueGbp: gbp(r.total) }));
  const viewingsByStatus = db.prepare("SELECT status, COUNT(*) AS n FROM viewings GROUP BY status").all();
  const valuationFunnel = db.prepare("SELECT status, COUNT(*) AS n FROM valuations GROUP BY status").all();
  const instructed = db.prepare("SELECT COUNT(*) AS n FROM valuations WHERE status = 'instructed'").get().n;
  const valued = db.prepare("SELECT COUNT(*) AS n FROM valuations WHERE status IN ('completed','instructed')").get().n;
  const workload = db.prepare("SELECT s.full_name AS name, s.role AS role, (SELECT COUNT(*) FROM properties p WHERE p.agent_id = s.id AND p.active = 1) AS listings, (SELECT COUNT(*) FROM viewings v WHERE v.agent_id = s.id AND v.status != 'cancelled') AS viewings, (SELECT COUNT(*) FROM valuations va WHERE va.assigned_staff_id = s.id AND va.status IN ('requested','booked')) AS openValuations FROM staff s WHERE s.active = 1 ORDER BY s.id").all();
  const rentRoll = db.prepare("SELECT COALESCE(SUM(monthly_rent_pence),0) AS total FROM tenancies WHERE status = 'active'").get().total;
  return ok(res, {
    listingsByStatus: byStatus, listingsByArea: byArea, listingsByType: byType,
    viewingsByStatus, valuationFunnel,
    valuationConversion: valued > 0 ? { valued, instructed, ratePercent: Math.round((instructed / valued) * 100) } : { valued: 0, instructed: 0, ratePercent: 0 },
    activeRentRollGbp: gbp(rentRoll) + " pcm",
    workload,
  });
}
module.exports = [
  ["GET", "/api/v1/reports/summary", requireAuth, summary],
];
