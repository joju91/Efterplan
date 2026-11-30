# Efterplan — 2026-11-30

🔢 Sessions: GA4 SAKNAS — molnsandlåda utan GA4-connector. DEL 1 ej genomförd.

🔧 Uptime: ej verifierbar (proxy blockerar efterplan.se från molnsandlåda) | Sårbarheter: 0 (ga4-dashboard) | npm outdated: stripe 22.6.2→23.2.0 (T275 ☐), supabase-js 2.119.2 OK
   - Inga nya TODO/FIXME i .js/.html
   - auth-modal.html: saknar meta description — hanterat sedan T274 ✔ (X-Robots-Tag: noindex)

📣 Tre öppna owner-actions bromsar mer än kodkvalitet: T329 (Google Ads Script ej exporterat sedan 2026-10-05), T322 (ID-krock roadmap, PR #183 väntar), T315 (community-scan PR #179 väntar sedan 2026-11-16). Åtgärda T329 och T315 denna vecka.

🎫 Nya tickets: inga — inga nya kodfynd utöver redan spårade tickets.

✅ Status-snapshot:
| Kategori | Antal |
|----------|-------|
| Klara (✔) | 244 |
| Pågår (⧖) | 13 |
| Ej startade (☐) | 40 |

## Öppna Owner-actions (prioritet)

| Ticket | Titel | Ålder |
|--------|-------|-------|
| T329 🟠 | Google Ads Script ej exporterat sedan 2026-10-05 | +55 dagar |
| T315 🟡 | Granska community-scan PR #179 | +14 dagar |
| T322 🟢 | ID-krock i roadmap — numrera om PR #183 | +7 dagar |
| T275 🟡 | stripe 22.6.2 → 23.x (breaking change, v. nu 23.2.0) | +56 dagar |

## Pågår (⧖, urval)

- T060 Push-notiser — koden finns bara på unopened branch `origin/codex/t060-checkpoints`, ej på main
- T079 Betald byrålisting — affärsmodell ej beslutad
- T081 Drop-off-analys
- T123 De-inlining utility-klasser

## DEL 1 — GA4

GA4 SAKNAS — hoppa över DEL 1. Ingen GA4-connector ansluten till molnsandlådan.

## DEL 2 — Kodaudit

```
=MISSING META=
./auth-modal.html  ← T274 ✔ (X-Robots-Tag: noindex, ej indexerbar sida)

=TODOS=
(inga)

=GA4 EVENTS= (app.js)
184: track('premium_activated')
287: track('onboarding_start')
372: track('onboarding_step', { step })
430: track('checkbox_toggle', { key })
446: track('plan_generated', { relation, has_death_date })
1150: track('deadline_dates_computed')
1201: track('note_saved', { task })
1358: track('preview_cta_clicked')
1759: track('bill_added')
→ Komplett event-täckning, inga saknade calls.

=VULNS=
ga4-dashboard: {'info':0,'low':0,'moderate':0,'high':0,'critical':0,'total':0}

=OUTDATED (package-lock.json)=
stripe:              22.6.2 → 23.2.0 (major, T275 ☐)
@supabase/supabase-js: 2.119.2 = latest ✔
```

Live-check: ej genomförbar (proxy 403 Forbidden för efterplan.se från molnsandlåda).

## DEL 3 — Roadmap-status

```
Klara:       244
Pågår:        13
Ej startade:  40
```
