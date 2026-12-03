"use strict";
// Central error handling: known API errors keep their status and code,
// anything unexpected becomes a safe 500 without leaking internals.
const { fail } = require("../utils/respond");
class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}
function handleError(res, err) {
  if (err instanceof ApiError) return fail(res, err.status, err.code, err.message);
  if (err && err.message === "INVALID_JSON") return fail(res, 400, "INVALID_JSON", "Request body must be valid JSON.");
  console.error("[api] unexpected error:", err);
  return fail(res, 500, "INTERNAL", "Something went wrong on our side. Please try again.");
}
module.exports = { ApiError, handleError };
