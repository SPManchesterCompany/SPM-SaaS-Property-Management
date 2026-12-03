#!/usr/bin/env python3
"""
Renders a PNG of every view of the Keystone Estates Property Management
SaaS at desktop 1440x900 into ../screenshots/ (15 views).

The drawings replicate the dashboard's real design system (web/styles.css):
deep green #123524 sidebar and headings, brass #C5A253 accents, warm cream
#F7F3EC background, white cards — with the same listings, people, prices
and references as the seeded product itself.
"""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1440, 900
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "screenshots")
os.makedirs(OUT, exist_ok=True)

GREEN = (18, 53, 36); GREEN2 = (30, 91, 63); BRASS = (197, 162, 83); BRASS_BG = (239, 227, 200)
CREAM = (247, 243, 236); WHITE = (255, 255, 255); BORDER = (227, 221, 208)
INK = (28, 42, 34); MUTED = (102, 117, 108); SIDE_TXT = (207, 222, 211)
OK = (30, 125, 79); OK_BG = (220, 239, 226); DANGER = (176, 58, 46); DANGER_BG = (246, 222, 217)
WARN = (154, 107, 18); GREY_BG = (232, 232, 232); GREY = (85, 85, 85)

FD = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def F(size, bold=False):
    return ImageFont.truetype(FB if bold else FD, int(size))

def wrap(d, text, font, maxw):
    words, lines, cur = str(text).split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else:
            if cur: lines.append(cur)
            cur = wd
    if cur: lines.append(cur)
    return lines

NAV = ["Dashboard", "Listings", "+ New Listing", "Viewings Diary", "Applicants & Tenants",
       "Valuations", "Alerts & Matches", "Landlords", "Messages", "Reports", "Settings"]

class Desk:
    def __init__(self, active=None, user=("Eleanor Hart", "manager · Branch Manager")):
        self.img = Image.new("RGB", (W, H), CREAM)
        self.d = ImageDraw.Draw(self.img)
        if active is not None:
            self.sidebar(active, user)
            self.x0 = 248
        else:
            self.x0 = 0
    def sidebar(self, active, user):
        d = self.d
        d.rectangle([0, 0, 248, H], fill=GREEN)
        d.rounded_rectangle([18, 20, 60, 62], 11, fill=BRASS)
        d.text((31, 29), "K", font=F(24, True), fill=GREEN)
        d.text((70, 24), "Keystone Estates", font=F(15, True), fill=WHITE)
        d.text((70, 44), "PROPERTY MANAGEMENT", font=F(9.5), fill=BRASS)
        y = 92
        for item in NAV:
            label = item[2:] if item.startswith("+ ") else item
            if item == active:
                d.rounded_rectangle([10, y - 4, 238, y + 30], 9, fill=GREEN2)
                d.rectangle([10, y - 4, 13, y + 30], fill=BRASS)
            d.text((22, y + 3), ("+ " if item.startswith("+ ") else "") + label, font=F(13.5, item == active), fill=WHITE if item == active else SIDE_TXT)
            if item == "Messages":
                d.rounded_rectangle([196, y + 2, 222, y + 20], 9, fill=BRASS)
                d.text((205, y + 4), "3", font=F(11, True), fill=GREEN)
            y += 40
        d.line([18, H - 108, 230, H - 108], fill=(255, 255, 255), width=1)
        d.text((18, H - 96), user[0], font=F(13, True), fill=WHITE)
        d.text((18, H - 76), user[1], font=F(11.5), fill=BRASS)
        d.rounded_rectangle([18, H - 52, 96, H - 22], 8, outline=SIDE_TXT, width=1)
        d.text((30, H - 45), "Sign out", font=F(12), fill=SIDE_TXT)
    def title(self, t, sub=""):
        self.d.text((self.x0 + 34, 30), t, font=F(25, True), fill=GREEN)
        y = 68
        if sub:
            for ln in wrap(self.d, sub, F(13.5), W - self.x0 - 68):
                self.d.text((self.x0 + 34, y), ln, font=F(13.5), fill=MUTED); y += 19
        return y + 14
    def card(self, x, y, w, h, fill=WHITE):
        self.d.rounded_rectangle([x, y, x + w, y + h], 14, fill=fill, outline=BORDER, width=1)
        return y + h
    def text(self, x, y, s, size=14, bold=False, color=INK):
        self.d.text((x, y), str(s), font=F(size, bold), fill=color)
        return y
    def para(self, x, y, s, size=13.5, color=MUTED, maxw=600, lh=19, bold=False):
        for ln in wrap(self.d, s, F(size, bold), maxw):
            self.d.text((x, y), ln, font=F(size, bold), fill=color); y += lh
        return y
    def pill(self, x, y, label, kind=""):
        bg, fg = (BRASS_BG, WARN) if kind == "" else {"green": (OK_BG, OK), "red": (DANGER_BG, DANGER), "grey": (GREY_BG, GREY)}[kind]
        w = self.d.textlength(label, font=F(11.5, True)) + 20
        self.d.rounded_rectangle([x, y, x + w, y + 22], 11, fill=bg)
        self.d.text((x + 10, y + 4), label, font=F(11.5, True), fill=fg)
        return x + w + 8
    def table(self, x, y, w, cols, rows, colw):
        d = self.d
        cx = x
        for j, htxt in enumerate(cols):
            d.text((cx + 8, y), htxt.upper(), font=F(11, True), fill=MUTED); cx += colw[j]
        y += 22
        d.line([x, y, x + w, y], fill=BORDER, width=2); y += 6
        for row in rows:
            cx = x; rh = 34
            for j, cell in enumerate(row):
                if isinstance(cell, tuple) and cell[0] == "pill":
                    self.pill(cx + 8, y + 3, cell[1], cell[2])
                elif isinstance(cell, tuple) and cell[0] == "price":
                    d.text((cx + 8, y + 6), cell[1], font=F(13.5, True), fill=GREEN)
                else:
                    for k, ln in enumerate(wrap(d, str(cell), F(13), colw[j] - 18)[:2]):
                        d.text((cx + 8, y + 6 + k * 16), ln, font=F(13, j == 0), fill=INK if j == 0 else MUTED)
                    if len(wrap(d, str(cell), F(13), colw[j] - 18)) > 1: rh = 48
                cx += colw[j]
            y += rh
            d.line([x, y, x + w, y], fill=BORDER, width=1); y += 2
        return y
    def input(self, x, y, w, label, value, ph=False):
        self.text(x, y, label, 12.5, True, GREEN); y += 20
        self.card(x, y, w, 42)
        self.text(x + 12, y + 12, value, 13.5, False, MUTED if ph else INK)
        return y + 56
    def button(self, x, y, label, kind="green", w=None):
        w = w or (self.d.textlength(label, font=F(13.5, True)) + 34)
        fill = {"green": GREEN, "brass": BRASS, "danger": DANGER}[kind]
        self.d.rounded_rectangle([x, y, x + w, y + 40], 10, fill=fill)
        self.d.text((x + 17, y + 11), label, font=F(13.5, True), fill=WHITE if kind != "brass" else GREEN)
        return y + 52
    def save(self, name):
        self.img.save(os.path.join(OUT, name))
        print("rendered", name)

X = 248 + 34  # content left edge
CW = W - 248 - 68  # content width

# ---------- 01 Sign in ----------
dk = Desk(active=None)
d = dk.d
d.rectangle([0, 0, 620, H], fill=GREEN)
d.rounded_rectangle([56, 250, 110, 304], 13, fill=BRASS)
d.text((71, 264), "K", font=F(30, True), fill=GREEN)
d.text((56, 330), "Keystone Estates", font=F(36, True), fill=WHITE)
d.text((56, 372), "Property Management", font=F(36, True), fill=BRASS)
dk.para(56, 440, "The branch system behind the Keystone Estates Property App: listings, the viewing diary, applicants and tenants, valuations, alerts with live matches, landlords and branch reporting — one workspace for the whole team.", 15, SIDE_TXT, 470, 24)
d.text((56, 620), "48 Stockport Road, Cheadle  ·  0161 496 0140", font=F(14), fill=BRASS)
dk.card(760, 180, 480, 540)
dk.text(796, 216, "Sign in", 24, True, GREEN)
dk.para(796, 252, "Branch staff only. Use your Keystone email.", 13.5, MUTED, 400)
y = dk.input(796, 300, 408, "Email", "eleanor.hart@keystoneestates.example.co.uk")
y = dk.input(796, y + 6, 408, "Password", "••••••••••••")
dk.button(796, y + 10, "Sign in to the branch", "green", 408)
y += 76
d.rounded_rectangle([796, y, 1204, y + 108], 10, outline=BRASS, width=1)
dk.para(810, y + 12, "Branch accounts (password Keystone2026! for all):", 12, MUTED, 380)
dk.para(810, y + 32, "Manager — eleanor.hart@…  ·  Agent — charlotte.reeves@…", 12, INK, 380)
dk.para(810, y + 52, "Lettings — marcus.doyle@…  ·  Negotiator — priya.sharma@…", 12, INK, 380)
dk.para(810, y + 72, "Valuations — tom.ellery@keystoneestates.example.co.uk", 12, INK, 380)
dk.save("01-sign-in.png")

# ---------- 02 Dashboard ----------
dk = Desk(active="Dashboard")
y = dk.title("Branch dashboard", "Live figures across listings, diary, valuations and the inbox — nothing cached.")
stats = [("14", "Active listings"), ("12", "Available now"), ("1", "Under offer / STC"), ("1", "Let agreed"),
         ("5", "Upcoming viewings"), ("3", "Open valuations"), ("8", "Active applicants"), ("1", "Active tenancies"),
         ("5", "Live alert matches"), ("3", "Unread messages")]
sx, sy = X, y
for i, (num, lbl) in enumerate(stats):
    cx = X + (i % 5) * 226; cy = y + (i // 5) * 108
    dk.card(cx, cy, 210, 94)
    dk.text(cx + 16, cy + 14, num, 28, True, GREEN if i % 2 == 0 else BRASS)
    dk.text(cx + 16, cy + 56, lbl, 12.5, False, MUTED)
y = sy + 232
dk.card(X, y, 700, 362)
dk.text(X + 18, y + 16, "Next viewings", 17, True, GREEN)
dk.table(X + 14, y + 52, 672, ["Ref", "Property", "Applicant", "When"], [
    ["KEY-SEED01", "Victorian Terrace with Loft Conversion · Didsbury", "Sofia Bennett", "2026-11-12 10:15"],
    ["KEY-SEED02", "Four-Bed Executive Home near Schools · Bramhall", "Omar Ahmed", "2026-11-12 11:00"],
    ["KEY-SEED03", "Spacious Two-Bed Rental near the Park · Stockport", "Lucy Hartley", "2026-11-12 13:00"],
    ["KEY-SEED04", "Detached Family Home with Garden Room · Chorlton", "Sofia Bennett", "2026-11-13 09:30"],
    ["KEY-SEED05", "Detached Bungalow on a Quiet Close · Cheadle", "Margaret Ellison", "2026-11-13 14:30"],
], [110, 300, 120, 142])
dk.card(1006, y, 368, 170)
dk.text(1024, y + 16, "Valuation pipeline", 17, True, GREEN)
yy = y + 52
for lbl, kind, n in [("requested", "", 2), ("booked", "", 1), ("completed", "", 1), ("instructed", "green", 1)]:
    dk.pill(1024, yy, lbl, kind); dk.text(1140, yy + 3, str(n), 13.5, True); yy += 32
dk.card(1006, y + 186, 368, 176)
dk.text(1024, y + 202, "Unread in the inbox", 17, True, GREEN)
yy = y + 238
for who, subj in [("Sofia Bennett", "Second viewing on Thursday?"), ("Northgate Lets Ltd", "Rent statement — November"), ("Lucy Hartley", "Edgeley Park rental — parking")]:
    dk.text(1024, yy, who, 12.5, True); dk.para(1024, yy + 17, subj, 12, MUTED, 330); yy += 42
dk.save("02-dashboard.png")

# ---------- 03 Listings ----------
dk = Desk(active="Listings")
y = dk.title("Listings", "The branch book — the same 14 listings home-seekers see in the Property App, with branch-only fields.")
dk.card(X, y, CW, 74)
fx = X + 14
for lbl, val, w in [("BUY / RENT", "For sale", 120), ("AREA", "Didsbury", 130), ("MAX PRICE (£)", "", 110), ("MIN BEDS", "", 70), ("TYPE", "All types", 120), ("STATUS", "Any status", 120)]:
    dk.text(fx, y + 10, lbl, 10.5, True, GREEN)
    dk.card(fx, y + 30, w, 32); dk.text(fx + 9, y + 39, val, 12, False, MUTED if not val else INK)
    fx += w + 12
dk.button(fx + 2, y + 24, "Search", "green", 92)
y += 90
dk.card(X, y, CW, 640)
dk.text(X + 18, y + 16, "2 listings", 15, True, GREEN)
dk.button(1196, y + 12, "+ New listing", "brass", 140)
dk.table(X + 14, y + 66, CW - 28, ["Property", "Area", "Price", "Beds", "Status", "Agent", "Views"], [
    ["Five-Bed Period Home on Tree-Lined Avenue — M20 7NY · Detached", "Didsbury", ("price", "£875,000"), "5", ("pill", "available", "green"), "Charlotte Reeves", "1"],
    ["Victorian Terrace with Loft Conversion — M20 6RN · Terrace", "Didsbury", ("price", "£425,000"), "3", ("pill", "available", "green"), "Charlotte Reeves", "1"],
], [430, 110, 110, 50, 130, 150, 60])
dk.para(X + 18, y + 220, "Filter in use: For sale · Didsbury — the same composable filters as the Property App, so branch and app counts always agree. Clearing the area shows all 14 listings, including the under-offer Marple cottage and the let-agreed Stockport apartment.", 13, MUTED, 900)
dk.save("03-listings.png")

# ---------- 04 Listing detail ----------
dk = Desk(active="Listings")
dk.text(X, 26, "← All listings", 13.5, True, GREEN2)
d = dk.d
d.rounded_rectangle([X, 56, X + CW, 196], 14, fill=(30, 91, 63))
dk.text(X + 22, 76, "Didsbury · M20 6RN · Terrace · Listed 2026-10-28", 13.5, False, (220, 235, 224))
dk.text(X + 22, 100, "£425,000", 34, True, WHITE)
dk.text(X + 22, 146, "Victorian Terrace with Loft Conversion", 20, True, WHITE)
dk.card(X, 216, 660, 430)
dk.text(X + 18, 234, "Listing detail", 17, True, GREEN)
rows = [("Status", "available"), ("Beds / baths", "3 bed · 2 bath"), ("Tenure", "Freehold"), ("EPC / Council tax", "C / Band D"),
        ("Selling agent", "Charlotte Reeves — Senior Sales Agent"), ("Vendor", "Harold Pemberton"), ("Marketed as", "For sale · Featured")]
yy = 276
for k, v in rows:
    dk.text(X + 18, yy, k, 13, False, MUTED)
    if v == "available": dk.pill(X + 190, yy - 2, "available", "green")
    else: dk.text(X + 190, yy, v, 13.5, True)
    yy += 30
yy += 8
yy = dk.para(X + 18, yy, "A handsome bay-fronted Victorian terrace on a quiet Didsbury street, extended into the loft to give a superb principal suite. Open-plan kitchen-diner, south-facing garden and the Burton Road cafés at the end of the road.", 13.5, INK, 620, 20)
xx = X + 18
for chip in ["Loft conversion", "South-facing garden", "Open-plan kitchen", "Period features", "Cellar"]:
    wch = dk.d.textlength(chip, font=F(12.5)) + 22
    dk.d.rounded_rectangle([xx, yy + 10, xx + wch, yy + 36], 13, fill=(238, 244, 239), outline=BORDER)
    dk.text(xx + 11, yy + 16, chip, 12.5); xx += wch + 8
dk.card(966, 216, 408, 300)
dk.text(984, 234, "Manage listing", 17, True, GREEN)
yy = dk.input(984, 272, 372, "Status", "available")
yy = dk.input(984, yy + 2, 372, "Price (£)", "425000")
dk.button(984, yy + 8, "Save changes", "green", 160)
dk.para(984, yy + 62, "Listing changes need a manager or agent role.", 12, MUTED, 360)
dk.card(966, 532, 408, 168)
dk.text(984, 550, "Viewings on this property (1)", 15.5, True, GREEN)
dk.para(984, 584, "KEY-SEED01 — Sofia Bennett, 2026-11-12 10:15", 13, INK, 370)
dk.pill(984, 606, "confirmed", "green")
dk.save("04-listing-detail.png")

# ---------- 05 New listing ----------
dk = Desk(active="+ New Listing")
y = dk.title("New listing", "Take on a new instruction. It appears in branch search and the Property App straight away.")
dk.card(X, y, 780, 690)
fx, fy = X + 22, y + 14
fy = dk.input(fx, fy, 736, "Property title", "Three-Bed Semi near Edgeley Park", True)
fy = dk.input(fx, fy, 360, "Area", "Stockport")
fy2 = dk.input(fx + 376, fy - 56, 360, "Postcode", "SK3 8AB", True)
fy = dk.input(fx, fy, 360, "For sale / To let", "For sale")
fy2 = dk.input(fx + 376, fy - 56, 360, "Property type", "Semi-Detached")
fy = dk.input(fx, fy, 360, "Price (£ — asking price, or monthly rent)", "315000", True)
fy2 = dk.input(fx + 376, fy - 56, 360, "Bedrooms", "3")
fy = dk.input(fx, fy, 360, "Selling agent", "Priya Sharma — Sales Negotiator")
fy2 = dk.input(fx + 376, fy - 56, 360, "Vendor / landlord", "Rajiv Kapoor")
dk.text(fx, fy + 4, "Description", 12.5, True, GREEN)
dk.card(fx, fy + 24, 736, 84)
dk.para(fx + 12, fy + 36, "The particulars that will appear in the app…", 13, MUTED, 700)
fy = dk.input(fx, fy + 122, 736, "Features (separate with | )", "Garden | Driveway | Period features", True)
dk.button(fx, fy + 12, "Create listing", "brass", 170)
dk.save("05-new-listing.png")

# ---------- 06 Viewings diary ----------
dk = Desk(active="Viewings Diary")
y = dk.title("Viewings diary", "One diary per negotiator — a slot in green is free, struck-through is booked. Double-booking is refused by the system.")
dk.card(X, y, CW, 470)
dk.text(X + 18, y + 16, "2026-11-12 — 3 viewings", 16, True, GREEN)
dk.table(X + 14, y + 54, CW - 28, ["Time", "Ref", "Property", "Applicant", "Agent", "Status"], [
    ["10:15", "KEY-SEED01", "Victorian Terrace with Loft Conversion · Didsbury", "Sofia Bennett", "Charlotte Reeves", ("pill", "confirmed", "green")],
    ["11:00", "KEY-SEED02", "Four-Bed Executive Home near Schools · Bramhall", "Omar Ahmed", "Priya Sharma", ("pill", "confirmed", "green")],
    ["13:00", "KEY-SEED03", "Spacious Two-Bed Rental near the Park · Stockport", "Lucy Hartley", "Marcus Doyle", ("pill", "confirmed", "green")],
], [70, 120, 420, 140, 150, 130])
y += 486
dk.text(X, y, "Agent availability — 2026-11-12", 17, True, GREEN); y += 34
agents = [("Charlotte Reeves", "Senior Sales Agent", "10:15"), ("Marcus Doyle", "Lettings Manager", "13:00"),
          ("Priya Sharma", "Sales Negotiator", "11:00"), ("Tom Ellery", "Valuations Consultant", None)]
slots = ["09:30", "10:15", "11:00", "11:45", "13:00", "13:45", "14:30", "15:15", "16:00", "16:45"]
for i, (name, title_, taken) in enumerate(agents):
    cx = X + (i % 2) * 578; cy = y + (i // 2) * 118
    dk.card(cx, cy, 562, 106)
    dk.text(cx + 16, cy + 12, name, 14, True); dk.text(cx + 16 + dk.d.textlength(name, font=F(14, True)) + 10, cy + 13, title_, 12, False, MUTED)
    xx = cx + 16
    for si, s in enumerate(slots):
        if si == 5: xx = cx + 16; 
        yy2 = cy + 42 + (26 if si >= 5 else 0)
        if si == 5: pass
        wch = 62
        if s == taken:
            dk.d.rounded_rectangle([xx, yy2, xx + wch, yy2 + 24], 7, fill=(241, 236, 225), outline=BORDER)
            dk.text(xx + 10, yy2 + 5, s, 11.5, False, MUTED)
            dk.d.line([xx + 8, yy2 + 12, xx + wch - 8, yy2 + 12], fill=MUTED, width=1)
        else:
            dk.d.rounded_rectangle([xx, yy2, xx + wch, yy2 + 24], 7, outline=GREEN2, width=1)
            dk.text(xx + 10, yy2 + 5, s, 11.5, True, GREEN2)
        xx += wch + 8
dk.save("06-viewings-diary.png")

# ---------- 07 Viewing detail ----------
dk = Desk(active="Viewings Diary")
dk.text(X, 26, "← Viewings diary", 13.5, True, GREEN2)
y = dk.title("Viewing KEY-SEED01", "Victorian Terrace with Loft Conversion · Didsbury · 2026-11-12 at 10:15")
dk.d.text((X, 30), "", font=F(1))  # title already placed by title()
dk.card(X, y, 620, 380)
dk.text(X + 18, y + 16, "Appointment", 17, True, GREEN)
rows = [("Status", "confirmed"), ("Property", "Victorian Terrace with Loft Conversion — £425,000"), ("Applicant", "Sofia Bennett · 07700 900812"),
        ("Conducting agent", "Charlotte Reeves — Senior Sales Agent"), ("When", "2026-11-12 at 10:15"),
        ("Notes", "Second viewing — bringing parents for a second opinion."), ("Feedback", "—")]
yy = y + 56
for k, v in rows:
    dk.text(X + 18, yy, k, 13, False, MUTED)
    if v == "confirmed": dk.pill(X + 190, yy - 2, "confirmed", "green")
    else: dk.para(X + 190, yy, v, 13.5, INK, 400, 18, True)
    yy += 34
dk.card(918, y, 456, 470)
dk.text(936, y + 16, "Manage this viewing", 17, True, GREEN)
yy = dk.input(936, y + 52, 420, "Reschedule — new date", "2026-11-12")
yy = dk.input(936, yy + 2, 420, "New time", "10:15")
dk.button(936, yy + 8, "Reschedule", "green", 140)
dk.button(1086, yy + 8, "Cancel viewing", "danger", 160)
yy += 66
dk.text(936, yy, "Feedback after the viewing", 12.5, True, GREEN)
dk.card(936, yy + 20, 420, 70)
dk.para(948, yy + 32, "What did they think?", 13, MUTED, 390)
dk.button(936, yy + 104, "Save feedback & mark completed", "brass", 300)
dk.para(936, yy + 158, "Cancelling frees the agent's slot immediately — it can be re-booked at once.", 12, MUTED, 410)
dk.save("07-viewing-detail.png")

# ---------- 08 Applicants & tenants ----------
dk = Desk(active="Applicants & Tenants")
y = dk.title("Applicants & tenants", "Every buyer, tenant and seller the branch is working with — budgets, areas and where each one is up to.")
dk.card(X, y, CW, 560)
dk.text(X + 18, y + 16, "8 people", 15, True, GREEN)
dk.table(X + 14, y + 50, CW - 28, ["Name", "Type", "Budget", "Wants", "Status", "Viewings", "Alerts"], [
    ["Sofia Bennett — sofia.bennett@example.co.uk", "buyer", ("price", "£450,000"), "3+ bed · Didsbury, Chorlton", ("pill", "viewing", ""), "2", "1"],
    ["Omar Ahmed — omar.ahmed@example.co.uk", "buyer", ("price", "£700,000"), "4+ bed · Bramhall, Cheadle", ("pill", "active", "green"), "2", "1"],
    ["Margaret Ellison — margaret.ellison@example.co.uk", "buyer", ("price", "£360,000"), "2+ bed · Cheadle, Marple", ("pill", "active", "green"), "1", "0"],
    ["George Thompson — george.thompson@example.co.uk", "buyer", ("price", "£300,000"), "2+ bed · Stockport, Romiley", ("pill", "active", "green"), "2", "1"],
    ["Daniel Osei — daniel.osei@example.co.uk", "tenant", ("price", "£1,400 pcm"), "2+ bed · Stockport", ("pill", "let agreed", ""), "0", "0"],
    ["James Whitfield — james.whitfield@example.co.uk", "tenant", ("price", "£1,300 pcm"), "1+ bed · Chorlton, Didsbury", ("pill", "active", "green"), "0", "0"],
    ["Lucy Hartley — lucy.hartley@example.co.uk", "tenant", ("price", "£1,000 pcm"), "2+ bed · Stockport", ("pill", "viewing", ""), "1", "1"],
    ["Priya Nair — priya.nair@example.co.uk", "tenant", ("price", "£1,500 pcm"), "3+ bed · Heaton Moor", ("pill", "active", "green"), "0", "0"],
], [330, 70, 110, 240, 120, 80, 60])
dk.save("08-applicants-tenants.png")

# ---------- 09 Applicant record ----------
dk = Desk(active="Applicants & Tenants")
dk.text(X, 26, "← Applicants & tenants", 13.5, True, GREEN2)
y = dk.title("Sofia Bennett", "buyer · registered 2026-10-18 · sofia.bennett@example.co.uk · 07700 900812")
dk.card(X, y, 620, 300)
dk.text(X + 18, y + 16, "Requirements", 17, True, GREEN)
rows = [("Status", "viewing"), ("Budget", "£450,000"), ("Bedrooms", "3+"), ("Areas", "Didsbury, Chorlton")]
yy = y + 56
for k, v in rows:
    dk.text(X + 18, yy, k, 13, False, MUTED)
    if v == "viewing": dk.pill(X + 130, yy - 2, "viewing", "")
    else: dk.text(X + 130, yy, v, 13.5, True)
    yy += 30
dk.para(X + 18, yy + 6, "First-time buyer with a decision in principle. Loves the Didsbury terrace; alert set for anything similar under £450k.", 13, INK, 580, 19)
dk.card(X, y + 316, 620, 240)
dk.text(X + 18, y + 332, "Book a viewing for Sofia", 17, True, GREEN)
yy = dk.input(X + 18, y + 368, 584, "Property", "Victorian Terrace with Loft Conversion — £425,000")
yy = dk.input(X + 18, yy + 2, 280, "Date", "2026-11-19", True)
dk.button(X + 18, yy + 6, "Book viewing", "brass", 150)
dk.card(918, y, 456, 200)
dk.text(936, y + 16, "Viewings (2)", 17, True, GREEN)
dk.para(936, y + 52, "KEY-SEED01 — Victorian Terrace with Loft Conversion, 2026-11-12 10:15", 13, INK, 420)
dk.pill(936, y + 76, "confirmed", "green")
dk.para(936, y + 112, "KEY-SEED04 — Detached Family Home with Garden Room, 2026-11-13 09:30", 13, INK, 420)
dk.pill(936, y + 136, "confirmed", "green")
dk.card(918, y + 216, 456, 130)
dk.text(936, y + 232, "Saved-search alerts (1)", 17, True, GREEN)
dk.para(936, y + 268, "Didsbury family homes — buy · Didsbury · up to £450,000", 13, INK, 420)
dk.card(918, y + 362, 456, 110)
dk.text(936, y + 378, "Tenancy", 17, True, GREEN)
dk.para(936, y + 414, "No tenancy on file.", 13, MUTED, 400)
dk.save("09-applicant-record.png")

# ---------- 10 Valuations ----------
dk = Desk(active="Valuations")
y = dk.title("Valuations", "The instruction funnel: every request, its stage and its evidence-based estimate. Progression is forward-only.")
for i, chip in enumerate(["All", "requested", "booked", "completed", "instructed", "cancelled"]):
    wch = dk.d.textlength(chip, font=F(12.5)) + 24
    cx = X + i * 118
    dk.d.rounded_rectangle([cx, y, cx + wch, y + 28], 14, fill=(238, 244, 239), outline=BORDER)
    dk.text(cx + 12, y + 6, chip, 12.5)
y += 44
dk.card(X, y, CW, 520)
dk.text(X + 18, y + 16, "5 valuations", 15, True, GREEN)
dk.table(X + 14, y + 50, CW - 28, ["Ref", "Seller", "Home", "Timeline", "Stage", "Estimate", "With"], [
    ["KEY-VAL05", "The Hussain Family", "104 Heaton Moor Road — SK4 4NZ · 4 bed Detached", "ASAP", ("pill", "requested", ""), ("price", "—"), "Tom Ellery"],
    ["KEY-VAL04", "Andrew Foster", "7 Compstall Road, Romiley — SK6 4DB · 2 bed Bungalow", "Just researching", ("pill", "requested", ""), ("price", "—"), "Tom Ellery"],
    ["KEY-VAL03", "Helen Cartwright", "18 Palatine Road, Didsbury — M20 3JJ · 3 bed Semi", "3-6 months", ("pill", "booked", ""), ("price", "—"), "Tom Ellery"],
    ["KEY-VAL02", "David & Karen Moss", "22 Bramhall Lane — SK7 1AF · 4 bed Detached", "1-3 months", ("pill", "completed", "grey"), ("price", "£675,000"), "Tom Ellery"],
    ["KEY-VAL01", "Margaret Ellison", "3 Marple Bridge — SK6 5HH · 2 bed Terrace", "ASAP", ("pill", "instructed", "green"), ("price", "£295,000"), "Tom Ellery"],
], [100, 170, 330, 120, 120, 100, 110])
dk.para(X + 18, y + 400, "Each row advances one stage at a time — requested → booked → completed → instructed — and the system refuses backward moves, so the funnel figures in Reports are always honest.", 13, MUTED, 950)
dk.save("10-valuations.png")

# ---------- 11 Alerts & matches ----------
dk = Desk(active="Alerts & Matches")
y = dk.title("Alerts & matches", "Saved searches for registered applicants. Match counts are counted live against today's listings every time this page loads — they cannot go stale.")
cards = [
    ("Didsbury family homes", "1 live match", "For Sofia Bennett · buy · Didsbury · 3+ bed · up to £450,000", [("Victorian Terrace with Loft Conversion", "£425,000")]),
    ("Investor terraces under £300k", "2 live matches", "For George Thompson · buy · all areas · Terrace · up to £300,000", [("Townhouse with Roof Terrace", "£235,000"), ("Stone Cottage with Inglenook Fireplace", "£295,000")]),
    ("Bramhall 4-bed family homes", "1 live match", "For Omar Ahmed · buy · Bramhall · 4+ bed · up to £700,000", [("Four-Bed Executive Home near Schools", "£675,000")]),
    ("Stockport rentals under £1,000", "1 live match", "For Lucy Hartley · rent · Stockport · up to £1,000", [("Spacious Two-Bed Rental near the Park", "£950 pcm")]),
]
for i, (name, cnt, meta, props) in enumerate(cards):
    cx = X + (i % 2) * 578; cy = y + (i // 2) * 218
    dk.card(cx, cy, 562, 202)
    dk.text(cx + 18, cy + 16, name, 15.5, True, GREEN)
    dk.pill(cx + 400, cy + 14, cnt, "green")
    dk.para(cx + 18, cy + 48, meta, 12.5, MUTED, 520)
    yy = cy + 78
    for t, p in props:
        dk.text(cx + 18, yy, t, 13, True, GREEN2)
        dk.text(cx + 18, yy + 19, p, 13.5, True, GREEN)
        yy += 46
    dk.button(cx + 18, cy + 156, "Delete alert", "danger", 130)
dk.save("11-alerts-matches.png")

# ---------- 12 Landlords ----------
dk = Desk(active="Landlords")
y = dk.title("Landlords & vendors", "The clients whose homes fill the book — what we hold for each, and their tenancies.")
clients = [
    ("Harold Pemberton", "vendor", "harold.pemberton@example.co.uk · 07700 900201 · 14 Wilmslow Road, Didsbury", "Selling the Victorian terrace and the five-bed period home; instructs Keystone on both.",
     [("Five-Bed Period Home on Tree-Lined Avenue", "£875,000", "available"), ("Victorian Terrace with Loft Conversion", "£425,000", "available")]),
    ("Northgate Lets Ltd", "landlord", "portfolio@northgatelets.example.co.uk · 0161 496 0201 · Riverside Business Park, Stockport", "Portfolio landlord: four lettings with Keystone. Prefers email updates on Fridays.",
     [("Townhouse with Roof Terrace", "£235,000", "available"), ("Two-Bed Apartment by the Station", "£1,250 pcm", "available"), ("New-Build Apartment with Balcony", "£1,350 pcm", "let agreed"), ("Spacious Two-Bed Rental near the Park", "£950 pcm", "available")]),
    ("Sandra Whitaker", "both", "sandra.whitaker@example.co.uk · 07700 900202 · Beech Road, Chorlton", "Letting the Chorlton flat; selling the Heaton Moor semi through her daughter's instruction.",
     [("Detached Family Home with Garden Room", "£525,000", "available"), ("Edwardian Semi near Heaton Moor Road", "£385,000", "available"), ("Cosy One-Bed Flat near the Green", "£1,100 pcm", "available")]),
]
for name, typ, meta, notes, props in clients:
    card_h = 108 + 26 * len(props)
    dk.card(X, y, CW, card_h)
    dk.text(X + 18, y + 14, name, 16, True, GREEN); dk.pill(X + 330, y + 13, typ, "")
    dk.para(X + 18, y + 44, meta, 12.5, MUTED, 1000)
    dk.para(X + 18, y + 66, notes, 13, INK, 1000)
    yy = y + 96
    for t, p, s in props:
        dk.text(X + 18, yy, t, 13, True, GREEN2)
        dk.text(X + 480, yy, p, 13.5, True, GREEN)
        dk.pill(X + 620, yy - 2, s, "green" if s == "available" else "")
        yy += 26
    y += card_h + 16
dk.save("12-landlords.png")

# ---------- 13 Messages ----------
dk = Desk(active="Messages")
y = dk.title("Messages", "Applicant and landlord enquiries, replies and call notes in one branch inbox.")
dk.card(X, y, CW, 560)
dk.text(X + 18, y + 16, "3 unread · 6 shown", 15, True, GREEN)
msgs = [
    ("↙", "Lucy Hartley → Marcus Doyle", "Edgeley Park rental — parking", "Hi Marcus, is the parking space allocated or first-come? It decides it for us. Viewing Thursday either way. Lucy", "email", True),
    ("↙", "Northgate Lets Ltd → Marcus Doyle", "Rent statement — November", "Please send the November rent statement for the Stockport portfolio when ready, and confirm the new-build tenancy is fully referenced…", "email", True),
    ("↙", "Sofia Bennett → Charlotte Reeves", "Second viewing on Thursday?", "Thank you for Saturday — we loved the terrace. Could we come back on Thursday with my parents before we talk numbers? Sofia", "email", True),
    ("↗", "Charlotte Reeves → Harold Pemberton", "Viewing feedback — Victorian Terrace", "Dear Harold, Saturday's viewers were very positive about the loft suite. A second viewing is booked for Thursday…", "email", False),
    ("↙", "Helen Cartwright → Tom Ellery", "Valuation visit — Friday", "Called to confirm Friday's valuation visit and asked Tom to bring recent Didsbury semi sales.", "phone note", False),
]
yy = y + 56
for arrow, who, subj, body, chan, unread in msgs:
    dk.text(X + 18, yy, arrow, 15, True, BRASS if arrow == "↙" else GREEN2)
    dk.text(X + 48, yy, who, 13, True)
    dk.text(X + 48, yy + 20, subj, 13, True)
    dk.para(X + 48, yy + 40, body, 12.5, MUTED, 880)
    dk.text(X + 980, yy, chan, 12, False, MUTED)
    if unread: dk.button(X + 980, yy + 26, "Mark read", "green", 110)
    yy += 96
    dk.d.line([X + 18, yy - 8, X + CW - 18, yy - 8], fill=BORDER, width=1)
dk.save("13-messages.png")

# ---------- 14 Reports ----------
dk = Desk(active="Reports")
y = dk.title("Reports", "Branch performance, computed live from the book, the diary and the valuation pipeline.")
dk.card(X, y, 400, 100); dk.text(X + 18, y + 16, "£1,350 pcm", 26, True, GREEN); dk.text(X + 18, y + 56, "Active rent roll", 13, False, MUTED)
dk.card(706, y, 400, 100); dk.text(724, y + 16, "50%", 26, True, BRASS); dk.text(724, y + 56, "Valuation → instruction (1 of 2 valued)", 13, False, MUTED)
y += 122
dk.card(X, y, 562, 330)
dk.text(X + 18, y + 16, "Stock by status", 16, True, GREEN)
dk.table(X + 14, y + 50, 534, ["Status", "Count"], [["available", "12"], ["let_agreed", "1"], ["under_offer", "1"]], [380, 154])
dk.text(X + 18, y + 190, "Stock by type", 16, True, GREEN)
dk.table(X + 14, y + 224, 534, ["Type", "Listings", "Total"], [["For sale", "9", ("price", "£4,065,000")], ["To let", "5", ("price", "£6,300")]], [220, 120, 194])
dk.card(882, y, 492, 330)
dk.text(900, y + 16, "Stock by area (top)", 16, True, GREEN)
dk.table(896, y + 50, 464, ["Area", "Listings", "Average"], [
    ["Didsbury", "3", ("price", "£433,750")], ["Stockport", "3", ("price", "£79,100")],
    ["Chorlton", "2", ("price", "£263,050")], ["Heaton Moor", "2", ("price", "£193,325")],
], [170, 110, 184])
dk.card(X, y + 346, 562, 250)
dk.text(X + 18, y + 362, "Team workload", 16, True, GREEN)
dk.table(X + 14, y + 396, 534, ["Name", "Listings", "Viewings"], [
    ["Charlotte Reeves", "3", "3"], ["Marcus Doyle", "7", "2"], ["Priya Sharma", "2", "2"], ["Tom Ellery", "2", "0"],
], [300, 117, 117])
dk.card(882, y + 346, 492, 250)
dk.text(900, y + 362, "Valuation funnel", 16, True, GREEN)
dk.table(896, y + 396, 464, ["Stage", "Count"], [["requested", "2"], ["booked", "1"], ["completed", "1"], ["instructed", "1"]], [300, 164])
dk.save("14-reports.png")

# ---------- 15 Settings ----------
dk = Desk(active="Settings")
y = dk.title("Settings", "Branch identity used on client paperwork, plus your own account.")
dk.card(X, y, 620, 560)
dk.text(X + 18, y + 16, "Branch settings", 17, True, GREEN)
yy = dk.input(X + 18, y + 52, 584, "Branch name", "Keystone Estates — Cheadle Branch")
yy = dk.input(X + 18, yy + 2, 584, "Address", "48 Stockport Road, Cheadle, Stockport SK8 2AA")
yy = dk.input(X + 18, yy + 2, 280, "Phone", "0161 496 0140")
dk.input(X + 322, yy - 56, 280, "Email", "hello@keystoneestates.example.co.uk")
dk.text(X + 18, yy + 4, "Opening hours", 12.5, True, GREEN)
dk.card(X + 18, yy + 24, 584, 66)
dk.para(X + 30, yy + 34, "Mon–Wed 09:00–17:30 · Thu 09:00–19:00 · Fri 09:00–17:30 · Sat 09:00–16:00 · Sun Closed (viewings by appointment)", 12, INK, 560, 17)
dk.button(X + 18, yy + 108, "Save branch settings", "green", 200)
dk.para(X + 18, yy + 162, "Only the branch manager role can change branch settings.", 12, MUTED, 560)
dk.card(918, y, 456, 380)
dk.text(936, y + 16, "Your account", 17, True, GREEN)
rows = [("Name", "Eleanor Hart"), ("Email", "eleanor.hart@keystoneestates.example.co.uk"), ("Title", "Branch Manager"), ("Role", "manager")]
yy = y + 56
for k, v in rows:
    dk.text(936, yy, k, 13, False, MUTED); dk.para(1090, yy, v, 13, INK, 270, 18, True); yy += 32
yy = dk.input(936, yy + 8, 420, "Display name", "Eleanor Hart")
yy = dk.input(936, yy + 2, 420, "Phone", "0161 496 0140")
dk.button(936, yy + 10, "Save profile", "green", 140)
dk.button(1086, yy + 10, "Sign out", "danger", 110)
dk.para(936, yy + 64, "Sessions last 72 hours and are ended immediately on sign-out.", 12, MUTED, 410)
dk.save("15-settings.png")

print("Done — 15 screenshots in", OUT)
