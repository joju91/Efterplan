# Efterplan — 2026-12-14

🔢 Sessions: GA4 SAKNAS — ingen connector ansluten, DEL 1 hoppades över.

🔧 Uptime: ej verifierbar (sandboxen når inte efterplan.se — nätverkspolicy). Sårbarheter: 0 (ga4-dashboard). Inga TODOs/FIXMEs i kod.
   - `stripe Latest: 23.3.0` — T333 ☐ öppen sedan 2026-12-07 (stripe 22→23 upgrade, Package.json `^22.6.2`)
   - `llms-full.txt` är statisk (skapades 2026-12-11) och saknar auto-regenerering — nytt, T335

📣 Efterplan fick AI-agentsynlighet denna vecka (llms-full.txt + MCP-server) — viktigaste åtgärden nu är att verifiera att `/api/plan` och `/api/mcp` fungerar live (T334, Owner-åtgärd) och att lägga till automatisk uppdatering av `llms-full.txt` så att AI-crawler-feedet inte stagnerar (T335).

🎫 Nya tickets: T335 – llms-full.txt saknar auto-uppdatering (#209) | T336 – lib/plan.js + lib/mcp.js saknar enhetstester (#210)

## Roadmap-status

- Klara: 247
- Pågår: 12
- Ej startade: 42

**Pågår (urval):**
- T123 — De-inlining: utility-klasser, återstår flera sidor
- T145 — AI-kategorisering: `ANTHROPIC_API_KEY` ej satt i Vercel (Owner-åtgärd)
- T178 — Deadline-mejl: insamling klar, utskick kvarstår
- T334 — Verifiera `/api/plan` och `/api/mcp` live (Owner)

**Öppna blockerare:**
- T329 🟠 — Google Ads Script stoppat sedan 2026-10-05 (70+ dagar), fortfarande ej åtgärdat
- T333 🟠 — stripe 22→23 major upgrade
- T334 🟠 — Verifiera nya API-endpoints live (Owner)

✅ Åtgärder att godkänna:
| # | Åtgärd | Fil | P |
|---|--------|-----|---|
| 1 | T335: Skapa GitHub Actions-jobb för auto-uppdatering av llms-full.txt | `.github/workflows/update-llms.yml` | 🟡 |
| 2 | T336: Lägg till Node.js --test enhetstester för lib/plan.js + lib/mcp.js | `lib/plan.test.js`, `lib/mcp.test.js` | 🟡 |
| 3 | T333: Uppgradera stripe 22→23.3.0, granska changelog | `package.json` | 🟠 |

## DEL 1 — GA4

GA4 SAKNAS — ingen `GOOGLE_APPLICATION_CREDENTIALS` i molnsandlådan. Hoppad.

## DEL 2 — Kodaudit

```
=MISSING META=
./auth-modal.html  ← falskt positiv (T274/T332 ✔ — noindex-snippet, inget huvud)

=TODOS=
(inga funna)

=GA4 EVENTS=
track('premium_activated') rad 184
track('onboarding_start') rad 287
track('plan_generated', { relation, has_death_date }) rad 524
+ 6 ytterligare events (checkbox_toggle, deadline_dates_computed, note_saved, preview_cta_clicked, m.fl.)

=VULNS=
ga4-dashboard: 0 (info:0 low:0 moderate:0 high:0 critical:0)

=OUTDATED=
@supabase/supabase-js  MISSING  2.120.0  (expected — package-lock.json finns, node_modules ej installerade)
stripe                 MISSING  22.6.2 / Latest 23.3.0  → T333 ☐
```

Uptime: ej verifierbar (agent-proxy 403 för efterplan.se i molnsandlåda). Se T334 för Owner-verifiering.

## DEL 3 — Roadmap-status

Klara: 247 | Pågår: 12 | Ej startade: 42

**Pågår:**
- T015 Validate step order with 2–3 real relatives
- T016 Adjust order and text based on interviews
- T032 Test full purchase flow
- T034 Set up Bokio or Fortnox
- T047 Analyze drop-off
- T079 Betald byrålisting: sponsrade begravningsbyråer
- T081 Analyze drop-off + prioritize top 3 issues
- T123 De-inlining: utility-klasser, återstår sidor
- T145 AI-kategorisering (kräver ANTHROPIC_API_KEY i Vercel)
- T178 Deadline-mejl, utskick kvarstår
- T334 Verifiera /api/plan + /api/mcp live (Owner)

**Nästa öppna:**
- T001 Read the entire Manifest sheet
- T003 Register company / sole proprietorship
- T004 Open business bank account

**Marknadsinsikt:** AI-agentsynligheten (llms-full.txt + MCP + /api/plan) som landade denna vecka är rätt prioritering — nästa steg är att verifiera att det fungerar live och sedan aktivt länka till MCP-endpointen i marknadsföringskanaler för AI-assistenter.

## DEL 4 — Nya tickets

Två nya tickets skapade (inga av fynden var okända sedan tidigare, men llms-feed-staleness och avsaknad av tester är genuint nya gaps):

- **T335** — `llms-full.txt` saknar automatisk uppdatering. Issue #209.
- **T336** — `lib/plan.js` + `lib/mcp.js` saknar enhetstester. Issue #210.

## DEL 5 — GitHub Issues

- T335: https://github.com/joju91/Efterplan/issues/209
- T336: https://github.com/joju91/Efterplan/issues/210
