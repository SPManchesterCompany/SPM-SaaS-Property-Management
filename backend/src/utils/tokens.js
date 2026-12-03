"use strict";
// Password hashing (scrypt) and opaque session tokens, using node:crypto only.
// Viewing and valuation references use the KEY- prefix, shared with the
// Keystone Estates Property App so branch paperwork matches across products.
const crypto = require("node:crypto");
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return salt + ":" + hash;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}
function newToken() { return crypto.randomBytes(32).toString("hex"); }
function keyReference() {
  return "KEY-" + crypto.randomBytes(3).toString("hex").toUpperCase();
}
module.exports = { hashPassword, verifyPassword, newToken, keyReference };
