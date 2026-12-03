"use strict";
/* Keystone Estates — Property Management SaaS dashboard.
   Single-page app: every view is rendered from live API data via fetch.
   Views: sign-in, dashboard, listings, listing detail, new listing,
   viewings diary, viewing detail, applicants & tenants, applicant
   record, valuations, alerts & matches, landlords, messages, reports,
   settings. */
const API = "/api/v1";
const state = { token: localStorage.getItem("ks_token") || "", user: null, unread: 0 };
const $main = document.getElementById("main");
const $sidebar = document.getElementById("sidebar");
const $nav = document.getElementById("nav");

function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; setTimeout(() => { t.hidden = true; }, 3200); }
async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(state.token ? { Authorization: "Bearer " + state.token } : {}), ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) { const e = new Error(json.error ? json.error.message : "Request failed"); e.status = res.status; e.code = json.error && json.error.code; throw e; }
  return json.data;
}
function pill(status) {
  const map = { available: "green", confirmed: "green", active: "green", instructed: "green", completed: "grey", under_offer: "", let_agreed: "", sold_stc: "grey", cancelled: "red", archived: "grey", requested: "", booked: "", viewing: "", offer: "", ending: "", ended: "grey" };
  return `<span class="pill ${map[status] ?? ""}">${esc(String(status).replace(/_/g, " "))}</span>`;
}
function head(title, sub) { return `<h1>${esc(title)}</h1><p class="sub">${esc(sub || "")}</p>`; }
function errBox(e) { return `<div class="error">${esc(e.message)}</div>`; }

const NAV = [
  ["dashboard", "Dashboard"], ["listings", "Listings"], ["new-listing", "+ New Listing"],
  ["diary", "Viewings Diary"], ["applicants", "Applicants & Tenants"], ["valuations", "Valuations"],
  ["alerts", "Alerts & Matches"], ["landlords", "Landlords"], ["messages", "Messages"],
  ["reports", "Reports"], ["settings", "Settings"],
];
function renderNav(active) {
  $nav.innerHTML = NAV.map(([slug, label]) =>
    `<a href="#/${slug}" class="${slug === active ? "active" : ""}">${label}${slug === "messages" && state.unread ? `<span class="badge">${state.unread}</span>` : ""}</a>`).join("");
  document.getElementById("whoami").innerHTML = state.user
    ? `<div><strong>${esc(state.user.fullName)}</strong></div><div class="role">${esc(state.user.role)} · ${esc(state.user.title)}</div>` : "";
}
async function refreshUnread() {
  try { const d = await api("/messages?unread=1"); state.unread = d.unreadCount; } catch { /* keep */ }
}

/* ---------------- View 1: Sign in ---------------- */
function viewLogin() {
  $sidebar.hidden = true; $main.classList.add("full");
  $main.innerHTML = `<div class="login-wrap">
    <div class="login-left">
      <div class="brand-mark" style="margin-bottom:18px">K</div>
      <h1>Keystone Estates<br><span class="gold">Property Management</span></h1>
      <p style="max-width:460px;line-height:1.65">The branch system behind the Keystone Estates Property App: listings, the viewing diary, applicants and tenants, valuations, alerts with live matches, landlords and branch reporting — one workspace for the whole team.</p>
      <p style="color:#c5a253">48 Stockport Road, Cheadle · 0161 496 0140</p>
    </div>
    <div class="login-right"><div class="login-card card">
      <h1 style="font-size:24px">Sign in</h1>
      <p class="sub">Branch staff only. Use your Keystone email.</p>
      <div id="login-err"></div>
      <form id="login-form">
        <label for="li-email">Email</label>
        <input id="li-email" type="email" required value="eleanor.hart@keystoneestates.example.co.uk">
        <label for="li-pass">Password</label>
        <input id="li-pass" type="password" required value="Keystone2026!">
        <div style="margin-top:18px"><button class="btn" style="width:100%" type="submit">Sign in to the branch</button></div>
      </form>
      <div class="seed-logins"><strong>Branch accounts</strong> (password <strong>Keystone2026!</strong> for all):<br>
      Manager — eleanor.hart@… · Agent — charlotte.reeves@…<br>Agent (lettings) — marcus.doyle@… · Negotiator — priya.sharma@…<br>Valuations — tom.ellery@… <em>(full domain: keystoneestates.example.co.uk)</em></div>
    </div></div></div>`;
  document.getElementById("login-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const d = await api("/auth/login", { method: "POST", body: { email: document.getElementById("li-email").value, password: document.getElementById("li-pass").value } });
      state.token = d.token; state.user = d.user; localStorage.setItem("ks_token", d.token);
      location.hash = "#/dashboard";
    } catch (e) { document.getElementById("login-err").innerHTML = errBox(e); }
  });
}

function shell(active) { $sidebar.hidden = false; $main.classList.remove("full"); renderNav(active); }

/* ---------------- View 2: Dashboard ---------------- */
async function viewDashboard() {
  shell("dashboard");
  const d = await api("/dashboard"); await refreshUnread(); renderNav("dashboard");
  const s = d.stats;
  const stat = (num, lbl, accent) => `<div class="card stat"><div class="num ${accent ? "accent" : ""}">${num}</div><div class="lbl">${lbl}</div></div>`;
  $main.innerHTML = head("Branch dashboard", "Live figures across listings, diary, valuations and the inbox — nothing cached.")
    + `<div class="grid stats">
      ${stat(s.activeListings, "Active listings")}${stat(s.availableListings, "Available now", 1)}${stat(s.underOffer, "Under offer / STC")}${stat(s.letAgreed, "Let agreed")}
      ${stat(s.upcomingViewings, "Upcoming viewings", 1)}${stat(s.openValuations, "Open valuations")}${stat(s.activeApplicants, "Active applicants")}${stat(s.activeTenancies, "Active tenancies")}
      ${stat(s.alertMatches, "Live alert matches", 1)}${stat(s.unreadMessages, "Unread messages")}
    </div>
    <div class="grid two" style="margin-top:16px">
      <div class="card"><h2 style="margin-top:0">Next viewings</h2>
        ${d.upcomingViewings.length ? `<table><tr><th>Ref</th><th>Property</th><th>Applicant</th><th>When</th></tr>${d.upcomingViewings.map((v) => `<tr class="clickable" onclick="location.hash='#/viewing/${v.id}'"><td>${esc(v.reference)}</td><td>${esc(v.property.title)} · ${esc(v.property.area)}</td><td>${esc(v.applicant ? v.applicant.fullName : "—")}</td><td>${esc(v.date)} ${esc(v.time)}</td></tr>`).join("")}</table>` : `<div class="empty">No upcoming viewings.</div>`}
      </div>
      <div>
        <div class="card"><h2 style="margin-top:0">Valuation pipeline</h2>
          ${d.valuationPipeline.map((p) => `<p style="margin:6px 0">${pill(p.status)} &nbsp;<strong>${p.n}</strong></p>`).join("") || `<div class="empty">No valuations yet.</div>`}
          <p><a class="link" href="#/valuations">Open the pipeline →</a></p></div>
        <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Unread in the inbox</h2>
          ${d.unreadMessages.length ? d.unreadMessages.map((m) => `<p style="margin:6px 0"><strong>${esc(m.fromName)}</strong> — ${esc(m.subject)}</p>`).join("") : `<div class="empty">Inbox clear.</div>`}
          <p><a class="link" href="#/messages">Open messages →</a></p></div>
      </div>
    </div>`;
}

/* ---------------- Views 3–5: Listings ---------------- */
async function listingFilters(q) {
  const areas = await api("/areas"); const staff = await api("/staff");
  return `<div class="filters card">
    <div class="f"><label>Buy / Rent</label><select id="f-type"><option value="">All</option><option value="buy" ${q.listingType === "buy" ? "selected" : ""}>For sale</option><option value="rent" ${q.listingType === "rent" ? "selected" : ""}>To let</option></select></div>
    <div class="f"><label>Area</label><select id="f-area"><option value="">All areas</option>${areas.areas.map((a) => `<option ${q.area === a.name ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></div>
    <div class="f"><label>Max price (£)</label><input id="f-max" type="number" min="0" value="${esc(q.maxPrice || "")}" placeholder="No max"></div>
    <div class="f"><label>Min beds</label><input id="f-beds" type="number" min="0" value="${esc(q.minBedrooms || "")}"></div>
    <div class="f"><label>Type</label><select id="f-ptype"><option value="">All types</option>${["Terrace", "Flat", "Detached", "Semi-Detached", "Bungalow"].map((t) => `<option ${q.propertyType === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="f"><label>Status</label><select id="f-status"><option value="">Any status</option>${["available", "under_offer", "sold_stc", "let_agreed"].map((t) => `<option value="${t}" ${q.status === t ? "selected" : ""}>${t.replace(/_/g, " ")}</option>`).join("")}</select></div>
    <div class="f"><label>Agent</label><select id="f-agent"><option value="">All team</option>${staff.staff.map((m) => `<option value="${m.id}" ${String(q.agentId || "") === String(m.id) ? "selected" : ""}>${esc(m.fullName)}</option>`).join("")}</select></div>
    <div class="f" style="flex:1;min-width:180px"><label>Keyword</label><input id="f-kw" value="${esc(q.keyword || "")}" placeholder="e.g. station, garden"></div>
    <button class="btn" id="f-go">Search</button>
  </div>`;
}
function readFilters() {
  const v = (id) => document.getElementById(id).value.trim();
  const q = {};
  if (v("f-type")) q.listingType = v("f-type"); if (v("f-area")) q.area = v("f-area");
  if (v("f-max")) q.maxPrice = v("f-max"); if (v("f-beds")) q.minBedrooms = v("f-beds");
  if (v("f-ptype")) q.propertyType = v("f-ptype"); if (v("f-status")) q.status = v("f-status");
  if (v("f-agent")) q.agentId = v("f-agent"); if (v("f-kw")) q.keyword = v("f-kw");
  return q;
}
async function viewListings(q = {}) {
  shell("listings");
  const qs = new URLSearchParams(q).toString();
  const d = await api("/properties" + (qs ? "?" + qs : ""));
  $main.innerHTML = head("Listings", "The branch book — the same 14 listings home-seekers see in the Property App, with branch-only fields.")
    + await listingFilters(q)
    + `<div class="card"><div class="toolbar"><strong>${d.count} listing${d.count === 1 ? "" : "s"}</strong><a class="btn brass" href="#/new-listing" style="text-decoration:none">+ New listing</a></div>
    <table><tr><th>Property</th><th>Area</th><th>Price</th><th>Beds</th><th>Status</th><th>Agent</th><th>Viewings</th></tr>
    ${d.properties.map((p) => `<tr class="clickable" onclick="location.hash='#/listing/${p.id}'"><td><strong>${esc(p.title)}</strong><br><span style="color:var(--muted)">${esc(p.postcode)} · ${esc(p.propertyType)}</span></td><td>${esc(p.area)}</td><td class="price">${esc(p.priceGbp)}</td><td>${p.bedrooms}</td><td>${pill(p.status)}</td><td>${esc(p.agent ? p.agent.fullName : "—")}</td><td>${p.viewingCount}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">No listings match those filters.</td></tr>`}
    </table></div>`;
  document.getElementById("f-go").addEventListener("click", () => viewListings(readFilters()));
}
async function viewListingDetail(id) {
  shell("listings");
  const { property: p } = await api("/properties/" + id);
  const viewings = await api("/viewings?propertyId=" + id);
  $main.innerHTML = `<p><a class="link" href="#/listings">← All listings</a></p>`
    + `<div class="hero" style="background:${esc(p.colour)}"><div style="opacity:.85">${esc(p.area)} · ${esc(p.postcode)} · ${esc(p.propertyType)} · Listed ${esc(p.listedOn)}</div><div class="big">${esc(p.priceGbp)}</div><div style="font-size:20px;font-weight:700">${esc(p.title)}</div></div>`
    + `<div class="grid two"><div class="card"><h2 style="margin-top:0">Listing detail</h2>
      <dl class="kv"><dt>Status</dt><dd>${pill(p.status)}</dd><dt>Beds / baths</dt><dd>${p.bedrooms} bed · ${p.bathrooms} bath</dd>
      <dt>Tenure</dt><dd>${esc(p.tenure)}</dd><dt>EPC / Council tax</dt><dd>${esc(p.epcRating)} / Band ${esc(p.councilTaxBand)}</dd>
      <dt>Selling agent</dt><dd>${esc(p.agent ? p.agent.fullName + " — " + p.agent.title : "—")}</dd>
      <dt>${p.listingType === "rent" ? "Landlord" : "Vendor"}</dt><dd>${esc(p.landlord ? p.landlord.fullName : "—")}</dd>
      <dt>Marketed as</dt><dd>${p.listingType === "rent" ? "To let" : "For sale"}${p.featured ? " · Featured" : ""}</dd></dl>
      <p style="line-height:1.6">${esc(p.description)}</p><div class="chips">${p.features.map((f) => `<span class="chip">${esc(f)}</span>`).join("")}</div>
      <div class="chips" style="margin-top:12px">${p.images.map((im) => `<span class="chip">▦ ${esc(im.label)}</span>`).join("")}</div></div>
    <div><div class="card"><h2 style="margin-top:0">Manage listing</h2><div id="mg-err"></div>
      <label>Status</label><select id="mg-status">${["available", "under_offer", "sold_stc", "let_agreed"].map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${s.replace(/_/g, " ")}</option>`).join("")}</select>
      <label>Price (£)</label><input id="mg-price" type="number" value="${Math.round(p.pricePence / 100)}">
      <label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" id="mg-feat" style="width:auto" ${p.featured ? "checked" : ""}> Featured listing</label>
      <div style="margin-top:14px"><button class="btn" id="mg-save">Save changes</button></div>
      <p class="sub" style="margin-top:10px">Listing changes need a manager or agent role.</p></div>
    <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Viewings on this property (${viewings.count})</h2>
      ${viewings.viewings.map((v) => `<p style="margin:6px 0"><a class="link" href="#/viewing/${v.id}">${esc(v.reference)}</a> — ${esc(v.applicant ? v.applicant.fullName : "—")}, ${esc(v.date)} ${esc(v.time)} ${pill(v.status)}</p>`).join("") || `<div class="empty">No viewings yet.</div>`}</div></div></div>`;
  document.getElementById("mg-save").addEventListener("click", async () => {
    try {
      await api("/properties/" + id, { method: "PATCH", body: { status: document.getElementById("mg-status").value, priceGbp: Number(document.getElementById("mg-price").value), featured: document.getElementById("mg-feat").checked } });
      toast("Listing updated"); viewListingDetail(id);
    } catch (e) { document.getElementById("mg-err").innerHTML = errBox(e); }
  });
}
async function viewNewListing() {
  shell("new-listing");
  const staff = await api("/staff"); const landlords = await api("/landlords");
  $main.innerHTML = head("New listing", "Take on a new instruction. It appears in branch search and the Property App straight away.")
    + `<div class="card" style="max-width:760px"><div id="nl-err"></div><form id="nl-form">
    <label>Property title</label><input id="nl-title" required placeholder="e.g. Three-Bed Semi near the Park">
    <div class="grid two" style="gap:0 16px"><div><label>Area</label><select id="nl-area">${["Bramhall", "Cheadle", "Chorlton", "Didsbury", "Heaton Moor", "Marple", "Romiley", "Stockport"].map((a) => `<option>${a}</option>`).join("")}</select></div>
    <div><label>Postcode</label><input id="nl-pc" required placeholder="SK8 2JA"></div></div>
    <div class="grid two" style="gap:0 16px"><div><label>For sale / To let</label><select id="nl-type"><option value="buy">For sale</option><option value="rent">To let</option></select></div>
    <div><label>Property type</label><select id="nl-ptype">${["Terrace", "Flat", "Detached", "Semi-Detached", "Bungalow"].map((t) => `<option>${t}</option>`).join("")}</select></div></div>
    <div class="grid two" style="gap:0 16px"><div><label>Price (£ — asking price, or monthly rent for lettings)</label><input id="nl-price" type="number" required min="1"></div>
    <div><label>Bedrooms</label><input id="nl-beds" type="number" required min="0" max="12" value="3"></div></div>
    <div class="grid two" style="gap:0 16px"><div><label>Selling agent</label><select id="nl-agent">${staff.staff.map((m) => `<option value="${m.id}">${esc(m.fullName)} — ${esc(m.title)}</option>`).join("")}</select></div>
    <div><label>Vendor / landlord</label><select id="nl-landlord"><option value="">— None —</option>${landlords.landlords.map((l) => `<option value="${l.id}">${esc(l.fullName)}</option>`).join("")}</select></div></div>
    <label>Description</label><textarea id="nl-desc" placeholder="The particulars that will appear in the app…"></textarea>
    <label>Features (separate with | )</label><input id="nl-feats" placeholder="Garden|Garage|Period features">
    <div style="margin-top:18px"><button class="btn brass" type="submit">Create listing</button></div></form></div>`;
  document.getElementById("nl-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const d = await api("/properties", { method: "POST", body: {
        title: document.getElementById("nl-title").value, area: document.getElementById("nl-area").value,
        postcode: document.getElementById("nl-pc").value, listingType: document.getElementById("nl-type").value,
        propertyType: document.getElementById("nl-ptype").value, priceGbp: Number(document.getElementById("nl-price").value),
        bedrooms: Number(document.getElementById("nl-beds").value), agentId: Number(document.getElementById("nl-agent").value),
        landlordId: document.getElementById("nl-landlord").value ? Number(document.getElementById("nl-landlord").value) : undefined,
        description: document.getElementById("nl-desc").value, features: document.getElementById("nl-feats").value,
      } });
      toast("Listing created — " + d.property.title); location.hash = "#/listing/" + d.property.id;
    } catch (e) { document.getElementById("nl-err").innerHTML = errBox(e); }
  });
}

/* ---------------- Views 6–7: Viewings ---------------- */
async function viewDiary(dateStr) {
  shell("diary");
  const date = dateStr || new Date().toISOString().slice(0, 10);
  const d = await api("/viewings?from=" + date + "&to=" + date);
  const staff = await api("/staff");
  const availHtml = {};
  for (const m of staff.staff) {
    const a = await api("/availability?agentId=" + m.id + "&date=" + encodeURIComponent(date));
    availHtml[m.id] = a.closed ? `<p class="sub">${esc(a.closedReason || "Closed")}</p>`
      : `<div>${a.slots.map((s) => `<span class="slot ${s.available ? "free" : "taken"}">${esc(s.time)}</span>`).join("")}</div>`;
  }
  $main.innerHTML = head("Viewings diary", "One diary per negotiator — a slot in green is free, struck-through is booked. Double-booking is refused by the system.")
    + `<div class="filters card"><div class="f"><label>Date</label><input type="date" id="d-date" value="${esc(date)}"></div><button class="btn" id="d-go">Show day</button>
    <div class="f" style="flex:1"><label>Book a viewing</label><span class="sub" style="margin:0">Pick a property from <a class="link" href="#/listings">Listings</a>, or open an applicant record to book for them.</span></div></div>`
    + `<div class="card"><h2 style="margin-top:0">${esc(date)} — ${d.count} viewing${d.count === 1 ? "" : "s"}</h2>
    <table><tr><th>Time</th><th>Ref</th><th>Property</th><th>Applicant</th><th>Agent</th><th>Status</th></tr>
    ${d.viewings.map((v) => `<tr class="clickable" onclick="location.hash='#/viewing/${v.id}'"><td><strong>${esc(v.time)}</strong></td><td>${esc(v.reference)}</td><td>${esc(v.property.title)} · ${esc(v.property.area)}</td><td>${esc(v.applicant ? v.applicant.fullName : "—")}</td><td>${esc(v.agent.fullName)}</td><td>${pill(v.status)}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">Nothing booked this day yet.</td></tr>`}</table></div>`
    + `<h2>Agent availability — ${esc(date)}</h2><div class="grid two">${staff.staff.map((m) => `<div class="card"><strong>${esc(m.fullName)}</strong> <span class="sub">${esc(m.title)}</span>${availHtml[m.id]}</div>`).join("")}</div>`;
  document.getElementById("d-go").addEventListener("click", () => viewDiary(document.getElementById("d-date").value));
}
async function viewViewingDetail(id) {
  shell("diary");
  const { viewing: v } = await api("/viewings/" + id);
  $main.innerHTML = `<p><a class="link" href="#/diary">← Viewings diary</a></p>`
    + head("Viewing " + v.reference, `${v.property.title} · ${v.property.area} · ${v.date} at ${v.time}`)
    + `<div class="grid two"><div class="card"><h2 style="margin-top:0">Appointment</h2>
      <dl class="kv"><dt>Status</dt><dd>${pill(v.status)}</dd><dt>Property</dt><dd><a class="link" href="#/listing/${v.property.id}">${esc(v.property.title)}</a> — ${esc(v.property.priceGbp)}</dd>
      <dt>Applicant</dt><dd>${v.applicant ? `<a class="link" href="#/applicant/${v.applicant.id}">${esc(v.applicant.fullName)}</a> · ${esc(v.applicant.phone)}` : "—"}</dd>
      <dt>Conducting agent</dt><dd>${esc(v.agent.fullName)} — ${esc(v.agent.title)}</dd>
      <dt>When</dt><dd>${esc(v.date)} at ${esc(v.time)}</dd><dt>Notes</dt><dd>${esc(v.notes || "—")}</dd><dt>Feedback</dt><dd>${esc(v.feedback || "—")}</dd></dl></div>
    <div class="card"><h2 style="margin-top:0">Manage this viewing</h2><div id="vd-err"></div>
      <label>Reschedule — new date</label><input type="date" id="vd-date" value="${esc(v.date)}">
      <label>New time</label><select id="vd-time">${["09:30", "10:15", "11:00", "11:45", "13:00", "13:45", "14:30", "15:15", "16:00", "16:45"].map((t) => `<option ${v.time === t ? "selected" : ""}>${t}</option>`).join("")}</select>
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="vd-resched">Reschedule</button><button class="btn danger" id="vd-cancel">Cancel viewing</button></div>
      <label>Feedback after the viewing</label><textarea id="vd-feedback" placeholder="What did they think?">${esc(v.feedback || "")}</textarea>
      <div style="margin-top:10px"><button class="btn brass" id="vd-complete">Save feedback & mark completed</button></div>
      <p class="sub" style="margin-top:10px">Cancelling frees the agent's slot immediately — it can be re-booked at once.</p></div></div>`;
  const onErr = (e) => { document.getElementById("vd-err").innerHTML = errBox(e); };
  document.getElementById("vd-resched").addEventListener("click", async () => { try { await api("/viewings/" + id + "/reschedule", { method: "PATCH", body: { date: document.getElementById("vd-date").value, time: document.getElementById("vd-time").value } }); toast("Viewing rescheduled"); viewViewingDetail(id); } catch (e) { onErr(e); } });
  document.getElementById("vd-cancel").addEventListener("click", async () => { try { await api("/viewings/" + id + "/cancel", { method: "PATCH" }); toast("Viewing cancelled — slot freed"); viewViewingDetail(id); } catch (e) { onErr(e); } });
  document.getElementById("vd-complete").addEventListener("click", async () => { try { await api("/viewings/" + id + "/complete", { method: "PATCH", body: { feedback: document.getElementById("vd-feedback").value } }); toast("Feedback saved"); viewViewingDetail(id); } catch (e) { onErr(e); } });
}

/* ---------------- Views 8–9: Applicants & tenants ---------------- */
async function viewApplicants(q = {}) {
  shell("applicants");
  const qs = new URLSearchParams(q).toString();
  const d = await api("/applicants" + (qs ? "?" + qs : ""));
  $main.innerHTML = head("Applicants & tenants", "Every buyer, tenant and seller the branch is working with — budgets, areas and where each one is up to.")
    + `<div class="filters card"><div class="f"><label>Type</label><select id="a-type"><option value="">All</option>${["buyer", "tenant", "seller"].map((t) => `<option ${q.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="f"><label>Status</label><select id="a-status"><option value="">Any</option>${["active", "viewing", "offer", "let_agreed", "archived"].map((t) => `<option ${q.status === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="f" style="flex:1;min-width:200px"><label>Search</label><input id="a-kw" value="${esc(q.keyword || "")}" placeholder="Name, email or area"></div>
    <button class="btn" id="a-go">Filter</button></div>
    <div class="card"><strong>${d.count} people</strong>
    <table><tr><th>Name</th><th>Type</th><th>Budget</th><th>Wants</th><th>Status</th><th>Viewings</th><th>Alerts</th></tr>
    ${d.applicants.map((a) => `<tr class="clickable" onclick="location.hash='#/applicant/${a.id}'"><td><strong>${esc(a.fullName)}</strong><br><span style="color:var(--muted)">${esc(a.email)}</span></td><td>${esc(a.type)}</td><td class="price">${esc(a.maxBudgetGbp)}</td><td>${a.minBedrooms}+ bed · ${esc(a.preferredAreas)}</td><td>${pill(a.status)}</td><td>${a.viewingCount}</td><td>${a.alertCount}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">No applicants match.</td></tr>`}</table></div>
    <div class="card" style="margin-top:16px;max-width:640px"><h2 style="margin-top:0">Register an applicant</h2><div id="a-err"></div>
    <label>Full name</label><input id="na-name"><label>Email</label><input id="na-email"><label>Phone</label><input id="na-phone">
    <div class="grid two" style="gap:0 16px"><div><label>Type</label><select id="na-type"><option>buyer</option><option>tenant</option><option>seller</option></select></div>
    <div><label>Max budget (£ — pcm for tenants)</label><input id="na-budget" type="number"></div></div>
    <label>Preferred areas</label><input id="na-areas" placeholder="Didsbury, Chorlton">
    <div style="margin-top:14px"><button class="btn" id="na-add">Add to register</button></div></div>`;
  document.getElementById("a-go").addEventListener("click", () => { const q2 = {}; const t = document.getElementById("a-type").value, s = document.getElementById("a-status").value, k = document.getElementById("a-kw").value.trim(); if (t) q2.type = t; if (s) q2.status = s; if (k) q2.keyword = k; viewApplicants(q2); });
  document.getElementById("na-add").addEventListener("click", async () => {
    try { const d2 = await api("/applicants", { method: "POST", body: { fullName: document.getElementById("na-name").value, email: document.getElementById("na-email").value, phone: document.getElementById("na-phone").value, type: document.getElementById("na-type").value, maxBudgetGbp: Number(document.getElementById("na-budget").value || 0), preferredAreas: document.getElementById("na-areas").value } }); toast("Applicant registered"); location.hash = "#/applicant/" + d2.applicant.id; }
    catch (e) { document.getElementById("a-err").innerHTML = errBox(e); }
  });
}
async function viewApplicantRecord(id) {
  shell("applicants");
  const { applicant: a } = await api("/applicants/" + id);
  const props = await api("/properties");
  const staff = await api("/staff");
  $main.innerHTML = `<p><a class="link" href="#/applicants">← Applicants & tenants</a></p>`
    + head(a.fullName, `${a.type} · registered ${a.registeredOn} · ${a.email} · ${a.phone}`)
    + `<div class="grid two"><div><div class="card"><h2 style="margin-top:0">Requirements</h2>
      <dl class="kv"><dt>Status</dt><dd>${pill(a.status)}</dd><dt>Budget</dt><dd>${esc(a.maxBudgetGbp)}</dd><dt>Bedrooms</dt><dd>${a.minBedrooms}+</dd><dt>Areas</dt><dd>${esc(a.preferredAreas)}</dd><dt>Notes</dt><dd style="font-weight:400">${esc(a.notes || "—")}</dd></dl>
      <label>Update status</label><select id="ar-status">${["active", "viewing", "offer", "let_agreed", "archived"].map((s) => `<option ${a.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
      <div style="margin-top:12px"><button class="btn btn-small" id="ar-save">Save status</button></div><div id="ar-err"></div></div>
    <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Book a viewing for ${esc(a.fullName.split(" ")[0])}</h2>
      <label>Property</label><select id="bk-prop">${props.properties.filter((p) => p.status === "available").map((p) => `<option value="${p.id}">${esc(p.title)} — ${esc(p.priceGbp)}</option>`).join("")}</select>
      <label>Conducting agent</label><select id="bk-agent">${staff.staff.map((m) => `<option value="${m.id}">${esc(m.fullName)}</option>`).join("")}</select>
      <div class="grid two" style="gap:0 16px"><div><label>Date</label><input type="date" id="bk-date"></div>
      <div><label>Time</label><select id="bk-time">${["09:30", "10:15", "11:00", "11:45", "13:00", "13:45", "14:30", "15:15", "16:00", "16:45"].map((t) => `<option>${t}</option>`).join("")}</select></div></div>
      <div style="margin-top:14px"><button class="btn brass" id="bk-book">Book viewing</button></div><div id="bk-err"></div></div></div>
    <div><div class="card"><h2 style="margin-top:0">Viewings (${a.viewings.length})</h2>
      ${a.viewings.map((v) => `<p style="margin:6px 0"><a class="link" href="#/viewing/${v.id}">${esc(v.reference)}</a> — ${esc(v.property.title)}, ${esc(v.date)} ${esc(v.time)} ${pill(v.status)}</p>`).join("") || `<div class="empty">No viewings yet.</div>`}</div>
    <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Saved-search alerts (${a.alerts.length})</h2>
      ${a.alerts.map((al) => `<p style="margin:6px 0"><strong>${esc(al.name)}</strong> — ${esc(al.listingType)}${al.area ? " · " + esc(al.area) : ""}${al.maxPrice ? " · up to £" + Number(al.maxPrice).toLocaleString("en-GB") : ""}</p>`).join("") || `<div class="empty">No alerts. Create one in Alerts & Matches.</div>`}</div>
    <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Tenancy</h2>
      ${a.tenancies.length ? a.tenancies.map((t) => `<p style="margin:6px 0"><strong>${esc(t.property.title)}</strong> — ${esc(t.monthlyRentGbp)}, ${esc(t.startDate)} → ${esc(t.endDate || "—")} ${pill(t.status)}</p>`).join("") : `<div class="empty">No tenancy on file.</div>`}</div></div></div>`;
  document.getElementById("ar-save").addEventListener("click", async () => { try { await api("/applicants/" + id, { method: "PATCH", body: { status: document.getElementById("ar-status").value } }); toast("Status updated"); viewApplicantRecord(id); } catch (e) { document.getElementById("ar-err").innerHTML = errBox(e); } });
  document.getElementById("bk-book").addEventListener("click", async () => {
    try { const d = await api("/viewings", { method: "POST", body: { propertyId: Number(document.getElementById("bk-prop").value), applicantId: Number(id), agentId: Number(document.getElementById("bk-agent").value), date: document.getElementById("bk-date").value, time: document.getElementById("bk-time").value } }); toast("Booked — " + d.viewing.reference); location.hash = "#/viewing/" + d.viewing.id; }
    catch (e) { document.getElementById("bk-err").innerHTML = errBox(e); }
  });
}

/* ---------------- View 10: Valuations ---------------- */
async function viewValuations(statusFilter) {
  shell("valuations");
  const d = await api("/valuations" + (statusFilter ? "?status=" + statusFilter : ""));
  const stages = ["requested", "booked", "completed", "instructed"];
  $main.innerHTML = head("Valuations", "The instruction funnel: every request, its stage and its evidence-based estimate. Progression is forward-only.")
    + `<div class="chips" style="margin-bottom:16px"><a class="chip" href="#/valuations" style="text-decoration:none">All</a>${stages.map((s) => `<a class="chip" href="#/valuations/${s}" style="text-decoration:none">${s}</a>`).join("")}<a class="chip" href="#/valuations/cancelled" style="text-decoration:none">cancelled</a></div>`
    + `<div class="card"><strong>${d.count} valuation${d.count === 1 ? "" : "s"}</strong>
    <table><tr><th>Ref</th><th>Seller</th><th>Home</th><th>Timeline</th><th>Stage</th><th>Estimate</th><th>With</th><th></th></tr>
    ${d.valuations.map((v) => `<tr><td>${esc(v.reference)}</td><td><strong>${esc(v.sellerName)}</strong><br><span style="color:var(--muted)">${esc(v.sellerPhone)}</span></td><td>${esc(v.address)}, ${esc(v.postcode)}<br><span style="color:var(--muted)">${v.bedrooms} bed ${esc(v.propertyType)}</span></td><td>${esc(v.timeline)}</td><td>${pill(v.status)}</td><td class="price">${esc(v.estimatedValueGbp)}</td><td>${esc(v.assignedTo ? v.assignedTo.fullName : "—")}</td>
    <td>${v.status !== "instructed" && v.status !== "cancelled" ? `<button class="btn btn-small" data-advance="${v.id}" data-next="${stages[stages.indexOf(v.status) + 1] || ""}">Advance →</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="8" class="empty">No valuations at this stage.</td></tr>`}</table>
    <div id="val-err"></div></div>
    <div class="card" style="margin-top:16px;max-width:680px"><h2 style="margin-top:0">Log a valuation request</h2>
    <label>Seller name</label><input id="nv-seller"><label>Address</label><input id="nv-address"><label>Postcode</label><input id="nv-pc">
    <div class="grid two" style="gap:0 16px"><div><label>Property type</label><select id="nv-type">${["Terrace", "Flat", "Detached", "Semi-Detached", "Bungalow"].map((t) => `<option>${t}</option>`).join("")}</select></div>
    <div><label>Bedrooms</label><input id="nv-beds" type="number" value="3" min="0" max="12"></div></div>
    <label>Selling timeline</label><select id="nv-tl"><option>ASAP</option><option>1-3 months</option><option>3-6 months</option><option>Just researching</option></select>
    <div style="margin-top:14px"><button class="btn" id="nv-add">Create request</button></div><div id="nv-err"></div></div>`;
  document.querySelectorAll("[data-advance]").forEach((b) => b.addEventListener("click", async () => {
    try { await api("/valuations/" + b.dataset.advance, { method: "PATCH", body: { status: b.dataset.next } }); toast("Valuation advanced to " + b.dataset.next); viewValuations(statusFilter); }
    catch (e) { document.getElementById("val-err").innerHTML = errBox(e); }
  }));
  document.getElementById("nv-add").addEventListener("click", async () => {
    try { const d2 = await api("/valuations", { method: "POST", body: { sellerName: document.getElementById("nv-seller").value, address: document.getElementById("nv-address").value, postcode: document.getElementById("nv-pc").value, propertyType: document.getElementById("nv-type").value, bedrooms: Number(document.getElementById("nv-beds").value), timeline: document.getElementById("nv-tl").value } }); toast("Valuation created — " + d2.valuation.reference); viewValuations(statusFilter); }
    catch (e) { document.getElementById("nv-err").innerHTML = errBox(e); }
  });
}

/* ---------------- View 11: Alerts & matches ---------------- */
async function viewAlerts() {
  shell("alerts");
  const d = await api("/alerts"); const apps = await api("/applicants");
  $main.innerHTML = head("Alerts & matches", "Saved searches for registered applicants. Match counts are counted live against today's listings every time this page loads — they cannot go stale.")
    + `<div class="grid two">${d.alerts.map((a) => `<div class="card"><div class="toolbar"><strong>${esc(a.name)}</strong><span class="pill green">${a.matches} live match${a.matches === 1 ? "" : "es"}</span></div>
      <p class="sub" style="margin:6px 0">For ${esc(a.applicant ? a.applicant.fullName : "—")} · ${esc(a.listingType)}${a.area ? " · " + esc(a.area) : " · all areas"}${a.propertyType ? " · " + esc(a.propertyType) : ""}${a.minBedrooms ? " · " + a.minBedrooms + "+ bed" : ""}${a.maxPrice ? " · up to £" + Number(a.maxPrice).toLocaleString("en-GB") : ""}</p>
      ${a.matchingProperties.map((m) => `<p style="margin:5px 0"><a class="link" href="#/listing/${m.id}">${esc(m.title)}</a> — <span class="price">${esc(m.priceGbp)}</span></p>`).join("") || `<p class="sub">No current listings match.</p>`}
      <button class="btn btn-small danger" data-del="${a.id}">Delete alert</button></div>`).join("")}</div>
    <div class="card" style="margin-top:16px;max-width:640px"><h2 style="margin-top:0">New saved search</h2><div id="al-err"></div>
    <label>Alert name</label><input id="al-name" placeholder="e.g. Didsbury family homes">
    <label>Applicant</label><select id="al-app">${apps.applicants.map((a) => `<option value="${a.id}">${esc(a.fullName)}</option>`).join("")}</select>
    <div class="grid two" style="gap:0 16px"><div><label>Buy / Rent</label><select id="al-type"><option value="buy">For sale</option><option value="rent">To let</option></select></div>
    <div><label>Area</label><select id="al-area"><option value="">All areas</option>${["Bramhall", "Cheadle", "Chorlton", "Didsbury", "Heaton Moor", "Marple", "Romiley", "Stockport"].map((x) => `<option>${x}</option>`).join("")}</select></div></div>
    <div class="grid two" style="gap:0 16px"><div><label>Max price (£)</label><input id="al-max" type="number"></div>
    <div><label>Min bedrooms</label><input id="al-beds" type="number" value="0"></div></div>
    <div style="margin-top:14px"><button class="btn" id="al-add">Create alert</button></div></div>`;
  document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => { await api("/alerts/" + b.dataset.del, { method: "DELETE" }); toast("Alert deleted"); viewAlerts(); }));
  document.getElementById("al-add").addEventListener("click", async () => {
    try { const d2 = await api("/alerts", { method: "POST", body: { name: document.getElementById("al-name").value, applicantId: Number(document.getElementById("al-app").value), listingType: document.getElementById("al-type").value, area: document.getElementById("al-area").value, maxPrice: Number(document.getElementById("al-max").value || 0), minBedrooms: Number(document.getElementById("al-beds").value || 0) } }); toast("Alert created — " + d2.alert.matches + " live matches"); viewAlerts(); }
    catch (e) { document.getElementById("al-err").innerHTML = errBox(e); }
  });
}

/* ---------------- View 12: Landlords ---------------- */
async function viewLandlords() {
  shell("landlords");
  const d = await api("/landlords");
  const details = {};
  for (const l of d.landlords) details[l.id] = (await api("/landlords/" + l.id)).landlord;
  $main.innerHTML = head("Landlords & vendors", "The clients whose homes fill the book — what we hold for each, and their tenancies.")
    + d.landlords.map((l) => { const full = details[l.id]; return `<div class="card" style="margin-bottom:14px"><div class="toolbar"><strong style="font-size:16px">${esc(l.fullName)}</strong><span class="pill">${esc(l.clientType)}</span></div>
      <p class="sub" style="margin:6px 0">${esc(l.email)} · ${esc(l.phone)} · ${esc(l.address)}</p>
      <p style="font-size:14px">${esc(l.notes)}</p>
      ${full.properties.map((p) => `<p style="margin:5px 0"><a class="link" href="#/listing/${p.id}">${esc(p.title)}</a> — <span class="price">${esc(p.priceGbp)}</span> ${pill(p.status)}</p>`).join("")}
      ${full.tenancies.length ? `<p style="margin:8px 0 4px"><strong>Tenancies:</strong> ${full.tenancies.map((t) => `${esc(t.propertyTitle)} (${esc(t.monthlyRentGbp)}, ${esc(t.status)})`).join(" · ")}</p>` : ""}
    </div>`; }).join("")
    + `<div class="card" style="max-width:640px"><h2 style="margin-top:0">Add a client</h2><div id="ll-err"></div>
    <label>Full name / company</label><input id="ll-name"><label>Email</label><input id="ll-email"><label>Phone</label><input id="ll-phone">
    <label>Client type</label><select id="ll-type"><option>landlord</option><option>vendor</option><option>both</option></select>
    <div style="margin-top:14px"><button class="btn" id="ll-add">Add client</button></div></div>`;
  document.getElementById("ll-add").addEventListener("click", async () => {
    try { await api("/landlords", { method: "POST", body: { fullName: document.getElementById("ll-name").value, email: document.getElementById("ll-email").value, phone: document.getElementById("ll-phone").value, clientType: document.getElementById("ll-type").value } }); toast("Client added"); viewLandlords(); }
    catch (e) { document.getElementById("ll-err").innerHTML = errBox(e); }
  });
}

/* ---------------- View 13: Messages ---------------- */
async function viewMessages() {
  shell("messages");
  const d = await api("/messages");
  state.unread = d.unreadCount; renderNav("messages");
  $main.innerHTML = head("Messages", "Applicant and landlord enquiries, replies and call notes in one branch inbox.")
    + `<div class="card"><strong>${d.unreadCount} unread</strong> · ${d.count} shown
    <table><tr><th></th><th>From → To</th><th>Subject & message</th><th>Channel</th><th></th></tr>
    ${d.messages.map((m) => `<tr class="${m.isRead ? "" : "msg-unread"}"><td>${m.direction === "inbound" ? "↙" : "↗"}</td><td><strong>${esc(m.fromName)}</strong><br><span style="color:var(--muted)">→ ${esc(m.toName)}</span></td><td><strong>${esc(m.subject)}</strong><br><span style="color:var(--muted)">${esc(m.body.slice(0, 140))}${m.body.length > 140 ? "…" : ""}</span></td><td>${esc(m.channel)}</td><td>${m.isRead ? "" : `<button class="btn btn-small" data-read="${m.id}">Mark read</button>`}</td></tr>`).join("") || `<tr><td colspan="5" class="empty">No messages.</td></tr>`}</table></div>
    <div class="card" style="margin-top:16px;max-width:640px"><h2 style="margin-top:0">Log / send a message</h2><div id="ms-err"></div>
    <label>To</label><input id="ms-to" placeholder="Recipient name"><label>Subject</label><input id="ms-subj"><label>Message</label><textarea id="ms-body"></textarea>
    <div style="margin-top:12px"><button class="btn" id="ms-send">Send & log</button></div></div>`;
  document.querySelectorAll("[data-read]").forEach((b) => b.addEventListener("click", async () => { await api("/messages/" + b.dataset.read + "/read", { method: "PATCH" }); viewMessages(); }));
  document.getElementById("ms-send").addEventListener("click", async () => {
    try { await api("/messages", { method: "POST", body: { direction: "outbound", toName: document.getElementById("ms-to").value, subject: document.getElementById("ms-subj").value, body: document.getElementById("ms-body").value } }); toast("Message logged"); viewMessages(); }
    catch (e) { document.getElementById("ms-err").innerHTML = errBox(e); }
  });
}

/* ---------------- View 14: Reports ---------------- */
async function viewReports() {
  shell("reports");
  const r = await api("/reports/summary");
  const rows = (arr, a, b) => arr.map((x) => `<tr><td>${esc(x[a])}</td><td>${esc(x[b])}</td></tr>`).join("");
  $main.innerHTML = head("Reports", "Branch performance, computed live from the book, the diary and the valuation pipeline.")
    + `<div class="grid stats"><div class="card stat"><div class="num">${esc(r.activeRentRollGbp)}</div><div class="lbl">Active rent roll</div></div>
    <div class="card stat"><div class="num accent">${r.valuationConversion.ratePercent}%</div><div class="lbl">Valuation → instruction (${r.valuationConversion.instructed} of ${r.valuationConversion.valued} valued)</div></div></div>
    <div class="grid two" style="margin-top:16px">
    <div class="card"><h2 style="margin-top:0">Stock by status</h2><table>${rows(r.listingsByStatus, "status", "n")}</table>
    <h2>Stock by type</h2><table><tr><th>Type</th><th>Listings</th><th>Total value</th></tr>${r.listingsByType.map((t) => `<tr><td>${esc(t.type === "buy" ? "For sale" : "To let")}</td><td>${t.listings}</td><td class="price">${esc(t.totalValueGbp)}</td></tr>`).join("")}</table></div>
    <div class="card"><h2 style="margin-top:0">Stock by area</h2><table><tr><th>Area</th><th>Listings</th><th>Average price</th></tr>${r.listingsByArea.map((a) => `<tr><td>${esc(a.area)}</td><td>${a.listings}</td><td class="price">${esc(a.averagePriceGbp)}</td></tr>`).join("")}</table></div>
    <div class="card"><h2 style="margin-top:0">Diary throughput</h2><table>${rows(r.viewingsByStatus, "status", "n")}</table>
    <h2>Valuation funnel</h2><table>${rows(r.valuationFunnel, "status", "n")}</table></div>
    <div class="card"><h2 style="margin-top:0">Team workload</h2><table><tr><th>Name</th><th>Role</th><th>Listings</th><th>Viewings</th><th>Open valuations</th></tr>${r.workload.map((w) => `<tr><td><strong>${esc(w.name)}</strong></td><td>${esc(w.role)}</td><td>${w.listings}</td><td>${w.viewings}</td><td>${w.openValuations}</td></tr>`).join("")}</table></div></div>`;
}

/* ---------------- View 15: Settings ---------------- */
async function viewSettings() {
  shell("settings");
  const { settings: s } = await api("/settings");
  const me = await api("/auth/me"); state.user = me.user; renderNav("settings");
  $main.innerHTML = head("Settings", "Branch identity used on client paperwork, plus your own account.")
    + `<div class="grid two"><div class="card"><h2 style="margin-top:0">Branch settings</h2><div id="set-err"></div>
    <label>Branch name</label><input id="set-name" value="${esc(s.branchName)}">
    <label>Address</label><input id="set-address" value="${esc(s.address)}">
    <div class="grid two" style="gap:0 16px"><div><label>Phone</label><input id="set-phone" value="${esc(s.phone)}"></div>
    <div><label>Email</label><input id="set-email" value="${esc(s.email)}"></div></div>
    <label>Opening hours</label><textarea id="set-hours">${esc(s.openingHours)}</textarea>
    <label>Compliance note</label><textarea id="set-note">${esc(s.note)}</textarea>
    <div style="margin-top:14px"><button class="btn" id="set-save">Save branch settings</button></div>
    <p class="sub" style="margin-top:10px">Only the branch manager role can change branch settings.</p></div>
    <div class="card"><h2 style="margin-top:0">Your account</h2>
    <dl class="kv"><dt>Name</dt><dd>${esc(me.user.fullName)}</dd><dt>Email</dt><dd>${esc(me.user.email)}</dd><dt>Title</dt><dd>${esc(me.user.title)}</dd><dt>Role</dt><dd style="text-transform:capitalize">${esc(me.user.role)}</dd></dl>
    <label>Display name</label><input id="pf-name" value="${esc(me.user.fullName)}">
    <label>Phone</label><input id="pf-phone" value="${esc(me.user.phone)}">
    <div style="margin-top:14px;display:flex;gap:10px"><button class="btn" id="pf-save">Save profile</button><button class="btn danger" id="pf-out">Sign out</button></div>
    <p class="sub" style="margin-top:10px">Sessions last 72 hours and are ended immediately on sign-out.</p></div></div>`;
  document.getElementById("set-save").addEventListener("click", async () => {
    try { await api("/settings", { method: "PUT", body: { branchName: document.getElementById("set-name").value, address: document.getElementById("set-address").value, phone: document.getElementById("set-phone").value, email: document.getElementById("set-email").value, openingHours: document.getElementById("set-hours").value, note: document.getElementById("set-note").value } }); toast("Branch settings saved"); }
    catch (e) { document.getElementById("set-err").innerHTML = errBox(e); }
  });
  document.getElementById("pf-save").addEventListener("click", async () => { try { await api("/auth/profile", { method: "PUT", body: { fullName: document.getElementById("pf-name").value, phone: document.getElementById("pf-phone").value } }); toast("Profile saved"); viewSettings(); } catch (e) { document.getElementById("set-err").innerHTML = errBox(e); } });
  document.getElementById("pf-out").addEventListener("click", signOut);
}
async function signOut() {
  try { await api("/auth/logout", { method: "POST" }); } catch { /* session may already be gone */ }
  state.token = ""; state.user = null; localStorage.removeItem("ks_token"); location.hash = "#/login"; route();
}
document.getElementById("signout").addEventListener("click", signOut);

/* ---------------- Router ---------------- */
async function route() {
  const hash = location.hash.replace(/^#\//, "") || "dashboard";
  const [page, arg] = hash.split("/");
  if (!state.token && page !== "login") { viewLogin(); return; }
  if (state.token && !state.user) {
    try { state.user = (await api("/auth/me")).user; } catch { state.token = ""; localStorage.removeItem("ks_token"); viewLogin(); return; }
  }
  try {
    if (page === "login") return viewLogin();
    if (page === "dashboard") return await viewDashboard();
    if (page === "listings") return await viewListings();
    if (page === "listing") return await viewListingDetail(arg);
    if (page === "new-listing") return await viewNewListing();
    if (page === "diary") return await viewDiary();
    if (page === "viewing") return await viewViewingDetail(arg);
    if (page === "applicants") return await viewApplicants();
    if (page === "applicant") return await viewApplicantRecord(arg);
    if (page === "valuations") return await viewValuations(arg || "");
    if (page === "alerts") return await viewAlerts();
    if (page === "landlords") return await viewLandlords();
    if (page === "messages") return await viewMessages();
    if (page === "reports") return await viewReports();
    if (page === "settings") return await viewSettings();
    return await viewDashboard();
  } catch (e) {
    if (e.status === 401) { state.token = ""; localStorage.removeItem("ks_token"); return viewLogin(); }
    $main.innerHTML = head("Something went wrong") + errBox(e);
  }
}
window.addEventListener("hashchange", route);
route();
