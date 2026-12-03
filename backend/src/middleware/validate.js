"use strict";
// Request validation helpers used by the routes.
function isEmail(value) { return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function isDate(value) { return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)); }
function isTime(value) { return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value); }
function required(body, fields) {
  return fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === "");
}
function idParam(value) { const n = Number(value); return Number.isInteger(n) && n > 0 ? n : null; }
module.exports = { isEmail, isDate, isTime, required, idParam };
