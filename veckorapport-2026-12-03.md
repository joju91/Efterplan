# Efterplan — 2026-12-03

🔢 Sessions: GA4 SAKNAS — DEL 1 ej tillgänglig (inga GA4-credentials i molnsandlådan)

🔧 Uptime: proxy blockerar utgående HTTPS till efterplan.se (ej ett driftfel) | Sårbarheter: 0 (ga4-dashboard) | Saknade beroenden: package-lock saknas node_modules (förväntat i CI)
   - `@supabase/supabase-js` 2.119.2 → 2.120.0 (patch tillgänglig, `package-lock.json`) → T331
   - `stripe` ^22.1.1 → 23.2.0 (major, `package.json`) → T275 ☐ öppen sedan 2026-10-05

📣 Google Ads-skriptet har inte exporterat sedan 2026-10-05 (63 dagar, T329 ☐) — utan kampanjdata kan inte budgetering eller nyckelordsoptimering göras; åtgärda skriptet eller lägg kampanjen på is tills det är fixat.

🎫 Nya tickets: T331 – @supabase/supabase-js 2.119.2→2.120.0 (#195)

✅ Åtgärder att godkänna:
| # | Åtgärd | Fil | P |
|---|--------|-----|---|
| 1 | npm update @supabase/supabase-js + committa package-lock.json | package-lock.json | 🟡 |

---

## Status roadmap

- Klara: 244
- Pågår: 13
- Ej startade: 40

### Pågående (urval)
- T060 Push notifications — branch ej mergad till main
- T079 Betald byrålisting — affärsmodell ej beslutad
- T081 Analyze drop-off + prioritize top 3 issues

### Öppna owner-åtgärder
- **T315** ☐ Granska community-scan PR #179 + #190 (senaste 2026-11-30)
- **T322** ☐ ID-krock: PR #183 (AI-synlighet T316–T321) kolliderar med main:s T316 — omnumrera eller stäng PR
- **T329** ☐ Google Ads-script har inte kört sedan 2026-10-05 (63 dagar, kampanjen optimeras ej)

---

## DEL 1 — GA4

GA4 SAKNAS — hoppa över DEL 1. Inga GA4-credentials i molnsandlådan.

---

## DEL 2 — Kodaudit

```
=MISSING META=
./auth-modal.html  ← känt falskt positiv (T274 ✔, body-fragment utan <head>)

=TODOS=
(inga TODO/FIXME i .js/.html)

=GA4 EVENTS= (app.js)
184: track('premium_activated')
287: track('onboarding_start')
372: track('onboarding_step', { step })
430: track('checkbox_toggle', { key })
446: track('plan_generated', ...)
1150: track('deadline_dates_computed')
1201: track('note_saved', { task })
1358: track('preview_cta_clicked')
1759: track('bill_added')

=VULNS= (ga4-dashboard)
{'info': 0, 'low': 0, 'moderate': 0, 'high': 0, 'critical': 0, 'total': 0}

=OUTDATED= (root)
@supabase/supabase-js  MISSING  2.120.0  2.120.0  (lock: 2.119.2)
stripe                 MISSING   22.6.2   23.2.0  (T275 ☐ öppen)
```

Uptime-check: proxy blockerar utgående HTTPS till efterplan.se från molnsandlådan — ej ett driftfel hos sajten.

---

## DEL 3 — Roadmap-status

- Klara: 244 | Pågår: 13 | Ej startade: 40
