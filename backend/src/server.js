"use strict";
// Keystone Estates — Property Management SaaS server entry point.
// Zero-dependency: node:http for transport, node:sqlite for storage.
// Serves the REST API under /api/v1 and the branch dashboard from web/.
// Start: node src/server.js   (PORT env var, default 4000)
const http = require("node:http");
const { createApp } = require("./app");
const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || "0.0.0.0";
const server = http.createServer(createApp());
server.listen(PORT, HOST, () => {
  console.log("Keystone Estates Property Management listening on http://" + HOST + ":" + PORT);
  console.log("Dashboard: GET /  ·  Health check: GET /health");
});
process.on("SIGTERM", () => server.close(() => process.exit(0)));
process.on("SIGINT", () => server.close(() => process.exit(0)));
