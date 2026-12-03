"use strict";
// Database layer — SQLite through the built-in node:sqlite module.
// One file database, created automatically on first start. The canonical
// schema also lives in ../../database/schema.sql and is mirrored here so
// the server is self-contained. Money is integer pence throughout.
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, "..", "data", "keystone-property-management.sqlite");

let db;
function getDb() {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  migrate(db);
  return db;
}

function migrate(database) {
  database.exec(`
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'negotiator' CHECK (role IN ('manager','agent','negotiator')),
    patch TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS landlords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    client_type TEXT NOT NULL DEFAULT 'landlord' CHECK (client_type IN ('landlord','vendor','both')),
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    area TEXT NOT NULL,
    postcode TEXT NOT NULL,
    listing_type TEXT NOT NULL CHECK (listing_type IN ('buy','rent')),
    property_type TEXT NOT NULL,
    price_pence INTEGER NOT NULL,
    bedrooms INTEGER NOT NULL,
    bathrooms INTEGER NOT NULL DEFAULT 1,
    tenure TEXT NOT NULL DEFAULT 'Freehold',
    description TEXT NOT NULL,
    features TEXT NOT NULL DEFAULT '',
    epc_rating TEXT NOT NULL DEFAULT 'C',
    council_tax_band TEXT NOT NULL DEFAULT 'C',
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','under_offer','sold_stc','let_agreed')),
    featured INTEGER NOT NULL DEFAULT 0,
    colour TEXT NOT NULL DEFAULT '#1E5B3F',
    agent_id INTEGER NOT NULL REFERENCES staff(id),
    landlord_id INTEGER REFERENCES landlords(id) ON DELETE SET NULL,
    listed_on TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS property_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    colour TEXT NOT NULL DEFAULT '#1E5B3F',
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS applicants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    applicant_type TEXT NOT NULL DEFAULT 'buyer' CHECK (applicant_type IN ('buyer','tenant','seller')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','viewing','offer','let_agreed','archived')),
    max_budget_pence INTEGER NOT NULL DEFAULT 0,
    min_bedrooms INTEGER NOT NULL DEFAULT 0,
    preferred_areas TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    registered_on TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS tenancies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL REFERENCES properties(id),
    tenant_id INTEGER NOT NULL REFERENCES applicants(id),
    monthly_rent_pence INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','ending','ended')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS viewings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    property_id INTEGER NOT NULL REFERENCES properties(id),
    applicant_id INTEGER REFERENCES applicants(id) ON DELETE SET NULL,
    agent_id INTEGER NOT NULL REFERENCES staff(id),
    viewing_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled','completed')),
    notes TEXT NOT NULL DEFAULT '',
    feedback TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS valuations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    seller_name TEXT NOT NULL DEFAULT '',
    seller_email TEXT NOT NULL DEFAULT '',
    seller_phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL,
    postcode TEXT NOT NULL,
    property_type TEXT NOT NULL,
    bedrooms INTEGER NOT NULL,
    timeline TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','booked','completed','instructed','cancelled')),
    preferred_date TEXT NOT NULL DEFAULT '',
    estimated_value_pence INTEGER NOT NULL DEFAULT 0,
    assigned_staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    applicant_id INTEGER REFERENCES applicants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    listing_type TEXT NOT NULL DEFAULT 'buy',
    area TEXT NOT NULL DEFAULT '',
    min_price INTEGER NOT NULL DEFAULT 0,
    max_price INTEGER NOT NULL DEFAULT 0,
    min_bedrooms INTEGER NOT NULL DEFAULT 0,
    property_type TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    direction TEXT NOT NULL DEFAULT 'inbound' CHECK (direction IN ('inbound','outbound')),
    channel TEXT NOT NULL DEFAULT 'email',
    from_name TEXT NOT NULL DEFAULT '',
    to_name TEXT NOT NULL DEFAULT '',
    applicant_id INTEGER REFERENCES applicants(id) ON DELETE SET NULL,
    landlord_id INTEGER REFERENCES landlords(id) ON DELETE SET NULL,
    staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    subject TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS branch_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    branch_name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    opening_hours TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_properties_search ON properties(listing_type, area, price_pence, bedrooms);
  CREATE INDEX IF NOT EXISTS idx_viewings_agent_date ON viewings(agent_id, viewing_date);
  CREATE INDEX IF NOT EXISTS idx_viewings_property ON viewings(property_id);
  CREATE UNIQUE INDEX IF NOT EXISTS uidx_viewings_agent_slot ON viewings(agent_id, viewing_date, start_time) WHERE status != 'cancelled';
  CREATE INDEX IF NOT EXISTS idx_alerts_applicant ON alerts(applicant_id);
  CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read, created_at);
  CREATE INDEX IF NOT EXISTS idx_tenancies_tenant ON tenancies(tenant_id);
  `);
}
module.exports = { getDb, DB_PATH };
