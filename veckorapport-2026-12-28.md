# Efterplan — 2026-12-28

GA4 SAKNAS — hoppa över DEL 1

🔢 Sessions: n/a | Organisk: n/a | Onboarding: n/a | Plan: n/a

🔧 Uptime: Ej mätbar (sandlådans proxy blockerar efterplan.se, 403) | Perf/A11y/SEO: ej mätt | Sårbarheter: 0 (ga4-dashboard) | Brutna länkar: ej mätt
   - `auth-modal.html` saknar meta description — känd falsk positiv (body-fragment, noindex via vercel.json; T100/T274).
   - Inga TODO/FIXME; GA4-events (`onboarding_start`, `plan_generated`) finns i `app.js:287`, `app.js:524`.
   - `npm outdated`: stripe 22.6.2 → 23.4.0 (major, ej åtgärdat); node_modules ej installerat i sandlådan.

📣 Mest värde just nu: koppla GA4-connector så veckorapporten får trafikdata; denna vecka — lägg in credentials och kör om rapporten.

🎫 Nya tickets: inga (inga nya problem utöver redan lösta/kända).

Roadmap: Klara 249 | Pågår 12 | Ej startade 42
Pågår: T015, T016, T032, T034, T047, T079, T081, T123
Nästa öppna: T001, T003, T004

✅ Åtgärder att godkänna:
| # | Åtgärd | Fil | P |
|---|--------|-----|---|
| 1 | Ansluta GA4-credentials till routinen | routine-config | 1 |
| 2 | Tillåta efterplan.se i sandlådans nätverksregler (uptime-check) | routine-config | 2 |
