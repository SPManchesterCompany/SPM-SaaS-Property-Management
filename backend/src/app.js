"use strict";
// HTTP application: a tiny explicit router over node:http, plus static
// hosting for the branch dashboard in ../../web. Routes are declared as
// [method, pattern, ...handlers] in src/routes/*. Patterns support :id
// segments. Handlers run in order; middleware calls next() to continue.
const fs = require("node:fs");
const path = require("node:path");
const { getDb } = require("./db");
const { seed } = require("./seed");
const { sendJson, ok, fail } = require("./utils/respond");
const { handleError } = require("./middleware/errors");

const routeModules = [
  require("./routes/auth"), require("./routes/dashboard"), require("./routes/properties"),
  require("./routes/staff"), require("./routes/viewings"), require("./routes/applicants"),
  require("./routes/valuations"), require("./routes/alerts"), require("./routes/landlords"),
  require("./routes/messages"), require("./routes/reports"), require("./routes/settings"),
];
const routes = [];
for (const mod of routeModules) {
  for (const entry of mod) {
    if (Array.isArray(entry)) routes.push({ method: entry[0], pattern: entry[1], handlers: entry.slice(2) });
  }
}
function match(pattern, pathname) {
  const p = pattern.split("/").filter(Boolean), a = pathname.split("/").filter(Boolean);
  if (p.length !== a.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(":")) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}
async function runHandlers(handlers, req, res, params) {
  let index = 0;
  async function next() {
    const handler = handlers[index++];
    if (!handler) return;
    if (handler.length >= 4 || handler.name === "requireAuth" || handler.name === "roleGuard") {
      await handler(req, res, async () => { await next(); });
      return;
    }
    await handler(req, res, params);
  }
  await next();
}
const WEB_DIR = path.join(__dirname, "..", "..", "web");
const WEB_FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
};
function serveWeb(req, res, pathname) {
  const entry = WEB_FILES[pathname];
  if (!entry) return false;
  try {
    const body = fs.readFileSync(path.join(WEB_DIR, entry[0]));
    res.writeHead(200, { "Content-Type": entry[1], "Content-Length": body.length });
    res.end(body);
    return true;
  } catch { return false; }
}
function createApp() {
  getDb(); seed();
  return async function app(req, res) {
    try {
      const url = new URL(req.url, "http://localhost");
      req.query = Object.fromEntries(url.searchParams.entries());
      if (req.method === "OPTIONS") return sendJson(res, 204, {});
      if (req.method === "GET" && !url.pathname.startsWith("/api/") && url.pathname !== "/health") {
        if (serveWeb(req, res, url.pathname)) return;
      }
      if (url.pathname === "/health" || url.pathname === "/api/v1/health") {
        const db = getDb();
        const n = db.prepare("SELECT COUNT(*) AS n FROM properties WHERE active = 1").get().n;
        return ok(res, { service: "keystone-property-management-api", status: "healthy", activeListings: n, time: new Date().toISOString() });
      }
      for (const route of routes) {
        if (route.method !== req.method) continue;
        const params = match(route.pattern, url.pathname);
        if (params) { await runHandlers(route.handlers, req, res, params); return; }
      }
      return fail(res, 404, "NOT_FOUND", "Route not found: " + req.method + " " + url.pathname);
    } catch (err) { return handleError(res, err); }
  };
}
module.exports = { createApp, routes };
