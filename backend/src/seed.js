"use strict";
// Seeds branch staff, landlords, listings, applicants, tenancies, viewings,
// valuations, alerts, messages and branch settings. Safe to run repeatedly:
// it only fills empty tables. References for seeded viewings/valuations are
// fixed (KEY-SEEDxx) so screenshots and docs stay stable across reseeds.
// Usage: node src/seed.js
const { getDb } = require("./db");
const { STAFF, STAFF_PASSWORD, LANDLORDS, PROPERTIES, APPLICANTS, TENANCIES, VIEWINGS, VALUATIONS, ALERTS, MESSAGES, BRANCH } = require("./seed-data");
const { hashPassword } = require("./utils/tokens");

function seed(database) {
  const db = database || getDb();
  const count = (t) => db.prepare("SELECT COUNT(*) AS n FROM " + t).get().n;
  if (count("staff") === 0) {
    const stmt = db.prepare("INSERT INTO staff (full_name, email, phone, title, role, patch, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const hash = hashPassword(STAFF_PASSWORD);
    STAFF.forEach((s) => stmt.run(s[0], s[1], s[2], s[3], s[4], s[5], hash));
  }
  if (count("landlords") === 0) {
    const stmt = db.prepare("INSERT INTO landlords (full_name, email, phone, address, client_type, notes) VALUES (?, ?, ?, ?, ?, ?)");
    LANDLORDS.forEach((l) => stmt.run(...l));
  }
  if (count("properties") === 0) {
    const stmt = db.prepare("INSERT INTO properties (title, area, postcode, listing_type, property_type, price_pence, bedrooms, bathrooms, tenure, description, features, epc_rating, council_tax_band, status, featured, colour, agent_id, landlord_id, listed_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    const img = db.prepare("INSERT INTO property_images (property_id, label, colour, sort_order) VALUES (?, ?, ?, ?)");
    PROPERTIES.forEach((p) => {
      const info = stmt.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12], p[13], p[14], p[15], p[16] + 1, p[17] + 1, p[18]);
      const pid = Number(info.lastInsertRowid);
      ["Front elevation", "Living space", "Kitchen", "Garden"].forEach((label, j) => img.run(pid, label, p[15], j));
    });
  }
  if (count("applicants") === 0) {
    const stmt = db.prepare("INSERT INTO applicants (full_name, email, phone, applicant_type, status, max_budget_pence, min_bedrooms, preferred_areas, notes, registered_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    APPLICANTS.forEach((a) => stmt.run(...a));
  }
  if (count("tenancies") === 0) {
    const stmt = db.prepare("INSERT INTO tenancies (property_id, tenant_id, monthly_rent_pence, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?)");
    TENANCIES.forEach((t) => stmt.run(...t));
  }
  if (count("viewings") === 0) {
    const stmt = db.prepare("INSERT INTO viewings (reference, property_id, applicant_id, agent_id, viewing_date, start_time, status, notes, feedback) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    VIEWINGS.forEach((v, i) => stmt.run("KEY-SEED" + String(i + 1).padStart(2, "0"), v[0], v[1], v[2] + 1, v[3], v[4], v[5], v[6], v[7]));
  }
  if (count("valuations") === 0) {
    const stmt = db.prepare("INSERT INTO valuations (reference, seller_name, seller_email, seller_phone, address, postcode, property_type, bedrooms, timeline, status, preferred_date, estimated_value_pence, assigned_staff_id, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    VALUATIONS.forEach((v, i) => stmt.run("KEY-VAL" + String(i + 1).padStart(2, "0"), v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11] + 1, v[12]));
  }
  if (count("alerts") === 0) {
    const stmt = db.prepare("INSERT INTO alerts (applicant_id, name, listing_type, area, min_price, max_price, min_bedrooms, property_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    ALERTS.forEach((a) => stmt.run(...a));
  }
  if (count("messages") === 0) {
    const stmt = db.prepare("INSERT INTO messages (direction, channel, from_name, to_name, applicant_id, landlord_id, staff_id, subject, body, is_read) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    MESSAGES.forEach((m) => stmt.run(m[0], m[1], m[2], m[3], m[4], m[5], m[6] === null ? null : m[6] + 1, m[7], m[8], m[9]));
  }
  if (count("branch_settings") === 0) {
    db.prepare("INSERT INTO branch_settings (id, branch_name, address, phone, email, opening_hours, note) VALUES (1, ?, ?, ?, ?, ?, ?)")
      .run(BRANCH.branch_name, BRANCH.address, BRANCH.phone, BRANCH.email, BRANCH.opening_hours, BRANCH.note);
  }
  return {
    staff: count("staff"), landlords: count("landlords"), properties: count("properties"),
    applicants: count("applicants"), tenancies: count("tenancies"), viewings: count("viewings"),
    valuations: count("valuations"), alerts: count("alerts"), messages: count("messages"),
  };
}
if (require.main === module) {
  const summary = seed();
  console.log("Seed complete:", JSON.stringify(summary));
}
module.exports = { seed };
