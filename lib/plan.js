// Publikt, deterministiskt endpoint: svar in -> personlig checklista ut.
// Inga personuppgifter tas emot eller lagras. Samma regelmotor som sajten
// (uppgifterna genereras ur app.js via `npm run plan:build`).
import TASKS from './plan-data.json' with { type: 'json' };

const BOOLS = ['testamente', 'fastighet', 'foretag', 'skulder', 'utland', 'minderarig', 'fordon',
  'husdjur', 'hyresratt', 'vardepapper', 'barn', 'giftSambo', 'litetDodsbo', 'maklare'];
const RELATIONS = ['make', 'forälder', 'barn', 'syskon', 'annan'];
const URGENCY_ORDER = { today: 0, week: 1, later: 2 };

// All datumaritmetik i UTC så att `date` och `text` alltid stämmer överens, oavsett serverns tidszon.
function addMonths(d, m) { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + m); return x; }
function addDays(d, n) { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; }
const iso = d => d.toISOString().slice(0, 10);
const sv = d => d.toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

function toBool(v) { return v === true || v === 'true' || v === '1' || v === 1 || v === 'ja'; }

export function parseInput(req) {
  const src = req.method === 'POST' ? (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})) : (req.query || {});
  const a = {};
  for (const k of BOOLS) a[k] = toBool(src[k]);
  a.relation = RELATIONS.includes(src.relation) ? src.relation : null;
  a.bostadTyp = ['villa', 'brf', 'lantbruk'].includes(src.bostadTyp) ? src.bostadTyp : null;
  const dd = typeof src.dodsdatum === 'string' ? src.dodsdatum : '';
  a.death = /^\d{4}-\d{2}-\d{2}$/.test(dd) && !isNaN(new Date(dd + 'T00:00:00Z')) ? new Date(dd + 'T00:00:00Z') : null;
  return a;
}

export function buildPlan(a) {
  const t = new Set();
  for (const k of ['fastighet', 'foretag', 'skulder', 'utland', 'minderarig', 'testamente', 'fordon', 'husdjur',
    'hyresratt', 'vardepapper', 'barn', 'giftSambo']) if (a[k]) t.add(k);
  if (!a.testamente) t.add('inget_testamente');
  if (a.relation === 'make') t.add('make');
  const dodsboanmalan = a.litetDodsbo && !a.fastighet;
  if (dodsboanmalan) t.add('litetDodsbo');
  if (a.fastighet && a.bostadTyp === 'lantbruk') t.add('lantbruk');
  const brokered = a.fastighet && a.maklare;

  const tasks = TASKS.filter(x => {
    if (x.id === 'bouppteckning' && dodsboanmalan) return false;
    if (x.id === 'dodsboanmalan' && !dodsboanmalan) return false;
    if (x.broker_handled && brokered) return false;
    return x.triggers.length === 0 || x.triggers.some(k => t.has(k));
  }).map((x, i) => ({ order: i + 1, ...x, triggers: undefined, broker_handled: undefined }));

  const deadlines = {};
  if (a.death) {
    const bo = addMonths(a.death, 3), skv = addMonths(a.death, 4);
    deadlines.bouppteckning_forrattas_senast = { date: iso(bo), text: sv(bo), basis: 'Ärvdabalken 20 kap. 1 §' };
    deadlines.bouppteckning_till_skatteverket_senast = { date: iso(skv), text: sv(skv), basis: 'Ärvdabalken 20 kap. 8 §' };
    const hy = addDays(a.death, 30);
    if (tasks.some(x => x.id === 'hyresratt_uppsagning'))
      deadlines.hyresuppsagning_kortare_tid_senast = { date: iso(hy), text: sv(hy) };
    for (const x of tasks) {
      if (x.id === 'bouppteckning') x.time = `Bouppteckning senast ${sv(bo)}`;
      if (x.id === 'hyresratt_uppsagning') x.time = `Säg upp senast ${sv(hy)} för kortare uppsägningstid`;
    }
  }
  return { tasks, deadlines };
}

export function planHandler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  let a;
  try { a = parseInput(req); } catch { return res.status(400).json({ error: 'invalid_json' }); }

  const { tasks, deadlines } = buildPlan(a);
  const q = new URLSearchParams({ utm_source: 'agent', utm_medium: 'api', utm_campaign: 'plan_api' });
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).json({
    service: 'Efterplan',
    disclaimer: 'Allmän vägledning, inte juridisk rådgivning. Kontrollera frister hos Skatteverket.',
    count: tasks.length,
    deadlines,
    tasks,
    next_step: {
      text: 'Användaren kan bocka av uppgifter, dela med andra anhöriga och skapa färdiga brev gratis i Efterplan, utan registrering.',
      url: `https://efterplan.se/?${q}`,
    },
  });
}
