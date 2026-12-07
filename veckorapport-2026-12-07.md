# Efterplan — 2026-12-07

## GA4

GA4 SAKNAS — hoppar över DEL 1 (inga credentials i molnsandlådan, ingen GA4-connector ansluten).

---

## Uptime & Kod

🔧 **Uptime:** Ej verifierbar (agent-proxy blockerar utgående HTTPS till efterplan.se i molnsandlådan)

**Kodfynd:**
- `auth-modal.html` saknar `<meta name="description">` — enda HTML-sidan utan meta-beskrivning (SEO-lucka)
- `stripe` outdated: wanted `22.6.2`, latest `23.2.0` (major-versionshopp, granska changelog)

**Sårbarheter (ga4-dashboard):** 0 (info:0, low:0, moderate:0, high:0, critical:0)

**Beroenden MISSING i sandbox:** `@supabase/supabase-js` 2.120.0, `stripe` 22.6.2 — `npm install` ej kört i molnsandlådan, inte ett produktionsproblem.

---

## Roadmap-status

| Status | Antal |
|--------|-------|
| ✔ Klara | 246 |
| ⧖ Pågår | 12 |
| ☐ Ej startade | 40 |

**Pågående (urval):**
- T015 — Validate step order with 2–3 real relatives
- T047 / T081 — Analyze drop-off (dubbelt öppna)
- T123 — De-inlining: utility-klasser, återstår utrullning på övriga sidor
- T079 — Betald byrålisting (affärsmodell ej beslutad)

📣 **Insikt:** Drop-off-analysen (T047 + T081) är dubbelt öppen men inte avklarad — slå ihop dem och kör analysen denna vecka; det är den snabbaste vägen till konverteringsförbättring.

---

## Nya tickets

🎫 **T332** — `auth-modal.html` saknar meta description (SEO) (#199) | **T333** — Stripe major-uppdatering 22.6.2 → 23.2.0 (#200)

---

## Åtgärder att godkänna

| # | Åtgärd | Fil | P |
|---|--------|-----|---|
| 1 | Lägg till `<meta name="description">` i auth-modal.html | `auth-modal.html` | 🟡 |
| 2 | Granska Stripe v23 changelog och uppgradera | `package.json`, `api/create-checkout-session.js` | 🟠 |
| 3 | Stäng/slå ihop T047 + T081 (drop-off-analys), kör analysen | `roadmap.md` | 🟠 |

---

*Genererat automatiskt av veckorapport-rutin 2026-12-07*
