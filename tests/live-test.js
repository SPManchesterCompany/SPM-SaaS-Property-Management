"use strict";
/* Live verification suite for Keystone Estates — Property Management SaaS.
   Spawns the real server on a fresh database (port 4395) and exercises
   the required journeys end to end:
     · listing filters return exact expected subsets/counts
     · a viewing is booked with a KEY- reference
     · the same agent double-booked at that slot → HTTP 409
     · cancelling frees the slot → the same slot re-books successfully
     · a valuation is created and progressed through its pipeline
     · saved-search alert match counts are computed live and checked
       against direct listing searches
     · role gates (negotiator cannot create listings or edit settings)
   Run: node tests/live-test.js   (exit code 0 = every check passed) */
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PORT = 4395;
const BASE = "http://localhost:" + PORT;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "keystone-saas-test-"));
let passed = 0, failed = 0;
function check(label, cond, detail) {
  if (cond) { passed++; console.log("PASS  " + label + (detail ? "  — " + detail : "")); }
  else { failed++; console.log("FAIL  " + label + (detail ? "  — " + detail : "")); }
}
async function req(method, p, token, body) {
  const res = await fetch(BASE + p, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json, data: json.data || {}, error: json.error || {} };
}
function nextMonday() {
  const d = new Date(); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7));
  return d.toISOString().slice(0, 10);
}
async function waitHealth() {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(BASE + "/health"); if (r.ok) return true; } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

(async () => {
  const server = spawn("node", [path.join(__dirname, "..", "backend", "src", "server.js")], {
    env: { ...process.env, PORT: String(PORT), DB_PATH: path.join(tmp, "test.sqlite") },
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stderr.on("data", (c) => process.stderr.write("[server] " + c));
  try {
    check("server starts on a fresh database", await waitHealth());

    // 1 — Health + dashboard hosting
    const health = await req("GET", "/health");
    check("health reports 14 active listings", health.data.activeListings === 14, JSON.stringify(health.data));
    const homeRes = await fetch(BASE + "/");
    const homeHtml = await homeRes.text();
    check("dashboard is served at /", homeRes.status === 200 && homeHtml.includes("Keystone Estates"));
    const appJs = await fetch(BASE + "/app.js");
    check("dashboard script is served at /app.js", appJs.status === 200);

    // 2 — Auth: unauthenticated, bad login, three role logins
    const anon = await req("GET", "/api/v1/properties");
    check("unauthenticated listings call → 401", anon.status === 401, anon.error.code || "");
    const bad = await req("POST", "/api/v1/auth/login", null, { email: "eleanor.hart@keystoneestates.example.co.uk", password: "wrong-password" });
    check("wrong password → 401 INVALID_CREDENTIALS", bad.status === 401 && bad.error.code === "INVALID_CREDENTIALS");
    const mgr = await req("POST", "/api/v1/auth/login", null, { email: "eleanor.hart@keystoneestates.example.co.uk", password: "Keystone2026!" });
    const agt = await req("POST", "/api/v1/auth/login", null, { email: "charlotte.reeves@keystoneestates.example.co.uk", password: "Keystone2026!" });
    const neg = await req("POST", "/api/v1/auth/login", null, { email: "priya.sharma@keystoneestates.example.co.uk", password: "Keystone2026!" });
    check("manager login returns role manager", mgr.data.user && mgr.data.user.role === "manager", mgr.data.user && mgr.data.user.fullName);
    check("agent login returns role agent", agt.data.user && agt.data.user.role === "agent");
    check("negotiator login returns role negotiator", neg.data.user && neg.data.user.role === "negotiator");
    const T = mgr.data.token, TA = agt.data.token, TN = neg.data.token;

    // 3 — Listing filters: exact subsets (same book as the Property App)
    const all = await req("GET", "/api/v1/properties", T);
    check("all listings = 14", all.data.count === 14, "count=" + all.data.count);
    const f1 = await req("GET", "/api/v1/properties?listingType=buy&area=Didsbury", T);
    check("filter buy + Didsbury = 2", f1.data.count === 2, f1.data.properties.map((p) => p.priceGbp).join(", "));
    const f2 = await req("GET", "/api/v1/properties?listingType=rent&maxPrice=1300", T);
    check("filter rent ≤ £1,300 pcm = 3", f2.data.count === 3, f2.data.properties.map((p) => p.priceGbp).join(", "));
    const f3 = await req("GET", "/api/v1/properties?listingType=buy&minBedrooms=4", T);
    check("filter buy + 4+ beds = 3", f3.data.count === 3, f3.data.properties.map((p) => p.bedrooms + " bed").join(", "));
    const f4 = await req("GET", "/api/v1/properties?propertyType=Flat", T);
    check("filter type Flat = 4", f4.data.count === 4);
    const f5 = await req("GET", "/api/v1/properties?tenure=Leasehold", T);
    check("filter tenure Leasehold = 4", f5.data.count === 4);
    const f6 = await req("GET", "/api/v1/properties?keyword=station", T);
    check("filter keyword 'station' = 4", f6.data.count === 4, f6.data.properties.map((p) => p.title).join(" | "));
    const f7 = await req("GET", "/api/v1/properties?listingType=buy&sort=price_asc", T);
    check("buy sorted price_asc starts £235,000 → £295,000 → £310,000",
      f7.data.properties[0].priceGbp === "£235,000" && f7.data.properties[1].priceGbp === "£295,000" && f7.data.properties[2].priceGbp === "£310,000",
      f7.data.properties.slice(0, 3).map((p) => p.priceGbp).join(", "));
    const f8 = await req("GET", "/api/v1/properties?status=available", T);
    check("filter status available = 12", f8.data.count === 12, "count=" + f8.data.count);
    const areas = await req("GET", "/api/v1/areas", T);
    check("areas endpoint covers 8 areas", areas.data.areas.length === 8, areas.data.areas.map((a) => a.name + ":" + a.listings).join(", "));
    const detail = await req("GET", "/api/v1/properties/1", T);
    check("listing 1 detail: £425,000, agent Charlotte Reeves, landlord attached",
      detail.data.property.priceGbp === "£425,000" && detail.data.property.agent.fullName === "Charlotte Reeves" && !!detail.data.property.landlord,
      detail.data.property.title);

    // 4 — Viewing journey on the next Monday (never a Sunday)
    const date = nextMonday();
    console.log("      test viewing date (next Monday): " + date);
    const availBefore = await req("GET", "/api/v1/availability?agentId=2&date=" + date, T);
    const slotBefore = availBefore.data.slots.find((s) => s.time === "09:30");
    check("Charlotte 09:30 free before booking", !!slotBefore && slotBefore.available === true);
    const booked = await req("POST", "/api/v1/viewings", T, { propertyId: 1, applicantId: 1, agentId: 2, date, time: "09:30", notes: "Live verification booking." });
    check("viewing booked → 201 with KEY- reference", booked.status === 201 && /^KEY-[0-9A-F]{6}$/.test(booked.data.viewing.reference || ""),
      (booked.data.viewing || {}).reference + " | " + ((booked.data.viewing || {}).property || {}).title);
    const viewingId = booked.data.viewing.id;
    const clash = await req("POST", "/api/v1/viewings", T, { propertyId: 14, applicantId: 3, agentId: 2, date, time: "09:30" });
    check("same agent double-booked (different property) → 409 SLOT_TAKEN", clash.status === 409 && clash.error.code === "SLOT_TAKEN", JSON.stringify(clash.error));
    const availTaken = await req("GET", "/api/v1/availability?agentId=2&date=" + date, T);
    check("09:30 shows taken after booking", availTaken.data.slots.find((s) => s.time === "09:30").available === false);
    const otherAgent = await req("POST", "/api/v1/viewings", T, { propertyId: 14, applicantId: 3, agentId: 3, date, time: "09:30" });
    check("same slot with a different agent books fine → 201", otherAgent.status === 201, (otherAgent.data.viewing || {}).reference);
    await req("PATCH", "/api/v1/viewings/" + otherAgent.data.viewing.id + "/cancel", T);
    const cancelled = await req("PATCH", "/api/v1/viewings/" + viewingId + "/cancel", T);
    check("cancel returns status cancelled", cancelled.data.viewing.status === "cancelled", cancelled.data.viewing.reference);
    const availFree = await req("GET", "/api/v1/availability?agentId=2&date=" + date, T);
    check("cancelled slot is free again", availFree.data.slots.find((s) => s.time === "09:30").available === true);
    const rebooked = await req("POST", "/api/v1/viewings", T, { propertyId: 14, applicantId: 3, agentId: 2, date, time: "09:30" });
    check("freed slot re-books under a new KEY- reference", rebooked.status === 201 && /^KEY-/.test(rebooked.data.viewing.reference || "") && rebooked.data.viewing.reference !== booked.data.viewing.reference,
      (rebooked.data.viewing || {}).reference);
    const underOffer = await req("POST", "/api/v1/viewings", T, { propertyId: 8, applicantId: 1, agentId: 5, date, time: "11:00" });
    check("viewing against an under-offer home → 422", underOffer.status === 422, underOffer.error.message || "");

    // 5 — Valuation: create + progress, with backward move refused
    const val = await req("POST", "/api/v1/valuations", T, { sellerName: "Test Seller", address: "9 Test Close, Cheadle", postcode: "SK8 2JA", propertyType: "Semi-Detached", bedrooms: 3, timeline: "1-3 months", assignedStaffId: 5 });
    check("valuation created → 201 KEY- reference, status requested", val.status === 201 && /^KEY-/.test(val.data.valuation.reference || "") && val.data.valuation.status === "requested", (val.data.valuation || {}).reference);
    const vid = val.data.valuation.id;
    const vBooked = await req("PATCH", "/api/v1/valuations/" + vid, T, { status: "booked" });
    check("valuation progressed requested → booked", vBooked.data.valuation.status === "booked");
    const vDone = await req("PATCH", "/api/v1/valuations/" + vid, T, { status: "completed", estimatedValueGbp: 365000 });
    check("valuation progressed booked → completed with £365,000 estimate", vDone.data.valuation.status === "completed" && vDone.data.valuation.estimatedValueGbp === "£365,000");
    const vBack = await req("PATCH", "/api/v1/valuations/" + vid, T, { status: "booked" });
    check("backward move completed → booked refused → 409 INVALID_TRANSITION", vBack.status === 409 && vBack.error.code === "INVALID_TRANSITION");
    const vInst = await req("PATCH", "/api/v1/valuations/" + vid, T, { status: "instructed" });
    check("valuation progressed completed → instructed", vInst.data.valuation.status === "instructed");

    // 6 — Alerts: live match counts, cross-checked against listing search
    const alerts = await req("GET", "/api/v1/alerts", T);
    const byName = Object.fromEntries(alerts.data.alerts.map((a) => [a.name, a]));
    check("seeded alert 'Didsbury family homes' matches = 1", byName["Didsbury family homes"] && byName["Didsbury family homes"].matches === 1,
      byName["Didsbury family homes"] ? byName["Didsbury family homes"].matchingProperties.map((m) => m.title).join("") : "missing");
    check("seeded alert 'Bramhall 4-bed family homes' matches = 1", byName["Bramhall 4-bed family homes"] && byName["Bramhall 4-bed family homes"].matches === 1);
    check("seeded alert 'Stockport rentals under £1,000' matches = 1", byName["Stockport rentals under £1,000"] && byName["Stockport rentals under £1,000"].matches === 1);
    check("seeded alert 'Investor terraces under £300k' matches = 2", byName["Investor terraces under £300k"] && byName["Investor terraces under £300k"].matches === 2,
      byName["Investor terraces under £300k"] ? byName["Investor terraces under £300k"].matchingProperties.map((m) => m.title).join(" | ") : "missing");
    const cross = await req("GET", "/api/v1/properties?listingType=buy&area=Didsbury&maxPrice=450000&minBedrooms=3", T);
    check("cross-check: direct search for the Didsbury alert criteria = 1 (counts agree)", cross.data.count === 1 && cross.data.count === byName["Didsbury family homes"].matches);
    const newAlert = await req("POST", "/api/v1/alerts", T, { name: "Verification — Chorlton detached", applicantId: 1, listingType: "buy", area: "Chorlton", propertyType: "Detached" });
    check("new alert created with live matches = 1", newAlert.status === 201 && newAlert.data.alert.matches === 1, "matches=" + (newAlert.data.alert || {}).matches);

    // 7 — Dashboard + reports aggregates
    const dash = await req("GET", "/api/v1/dashboard", T);
    check("dashboard: 14 listings, 3 unread messages, 5 active alerts", dash.data.stats.activeListings === 14 && dash.data.stats.unreadMessages === 3 && dash.data.stats.activeAlerts === 5,
      JSON.stringify(dash.data.stats));
    const rep = await req("GET", "/api/v1/reports/summary", T);
    check("reports: active rent roll £1,350 pcm (one active tenancy)", rep.data.activeRentRollGbp === "£1,350 pcm", rep.data.activeRentRollGbp);
    check("reports: valuation conversion counts the new instruction", rep.data.valuationConversion.instructed === 2 && rep.data.valuationConversion.valued === 3, JSON.stringify(rep.data.valuationConversion));

    // 8 — Role gates + settings
    const negCreate = await req("POST", "/api/v1/properties", TN, { title: "Should Not Exist", area: "Didsbury", postcode: "M20 6RN", listingType: "buy", propertyType: "Terrace", priceGbp: 100000, bedrooms: 2 });
    check("negotiator creating a listing → 403 FORBIDDEN", negCreate.status === 403 && negCreate.error.code === "FORBIDDEN");
    const negSettings = await req("PUT", "/api/v1/settings", TN, { phone: "0161 496 9999" });
    check("negotiator editing branch settings → 403", negSettings.status === 403);
    const mgrSettings = await req("PUT", "/api/v1/settings", T, { phone: "0161 496 0140" });
    check("manager editing branch settings → 200", mgrSettings.status === 200 && mgrSettings.data.settings.phone === "0161 496 0140");
    const agtCreate = await req("POST", "/api/v1/properties", TA, { title: "Verification Listing — Garden Flat", area: "Bramhall", postcode: "SK7 1HT", listingType: "rent", propertyType: "Flat", priceGbp: 2000, bedrooms: 2, agentId: 2, description: "Created by the live verification suite to prove the agent role can list." });
    check("agent creating a listing → 201", agtCreate.status === 201 && agtCreate.data.property.priceGbp === "£2,000 pcm", (agtCreate.data.property || {}).title);
    const after = await req("GET", "/api/v1/properties", T);
    check("listing count is now 15 after the agent listing", after.data.count === 15, "count=" + after.data.count);

    // 9 — Session lifecycle
    const out = await req("POST", "/api/v1/auth/logout", TN);
    check("logout succeeds", out.data.signedOut === true);
    const reuse = await req("GET", "/api/v1/auth/me", TN);
    check("token after logout → 401", reuse.status === 401);
  } catch (e) {
    failed++; console.log("FAIL  suite error — " + e.message);
  } finally {
    server.kill("SIGTERM");
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log("\n" + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
})();
