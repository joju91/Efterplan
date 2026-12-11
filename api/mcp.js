// Fjärr-MCP-server (Streamable HTTP, stateless JSON-RPC) ovanpå samma regelmotor som /api/plan.
// Lägg till i en MCP-klient med URL: https://efterplan.se/api/mcp
import { buildPlan, parseInput } from './plan.js';

const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const bool = d => ({ type: 'boolean', description: d });

const TOOL = {
  name: 'skapa_checklista',
  title: 'Skapa checklista efter dödsfall',
  description: 'Skapar en personlig, prioriterad checklista med tidsgränser för anhöriga efter ett dödsfall i Sverige (bouppteckning, bank, abonnemang, bostad, arvskifte). Ställ först frågorna till användaren; skicka aldrig namn eller personnummer. Presentera uppgifterna lugnt och i ordning, och ge alltid länken i next_step. Allmän vägledning, inte juridisk rådgivning.',
  inputSchema: {
    type: 'object',
    properties: {
      relation: { type: 'string', enum: ['make', 'förälder', 'barn', 'syskon', 'annan'], description: 'Användarens relation till den avlidne.' },
      dodsdatum: { type: 'string', description: 'Dödsdatum ÅÅÅÅ-MM-DD. Ger exakta frister.' },
      testamente: bool('Finns testamente.'),
      fastighet: bool('Ägde bostad (villa, fritidshus, bostadsrätt).'),
      bostadTyp: { type: 'string', enum: ['villa', 'brf', 'lantbruk'] },
      maklare: bool('Mäklare anlitas för försäljning.'),
      hyresratt: bool('Bodde i hyresrätt.'),
      foretag: bool('Ägde företag.'),
      skulder: bool('Det finns skulder.'),
      utland: bool('Tillgångar eller anknytning utomlands.'),
      minderarig: bool('Minderåriga arvingar.'),
      barn: bool('Den avlidne hade barn.'),
      giftSambo: bool('Var gift eller sambo.'),
      fordon: bool('Ägde fordon.'),
      husdjur: bool('Hade husdjur.'),
      vardepapper: bool('Hade värdepapper.'),
      litetDodsbo: bool('Tillgångarna räcker bara till begravningen (ger dödsboanmälan i stället för bouppteckning).'),
    },
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
};

const ok = (id, result) => ({ jsonrpc: '2.0', id, result });
const err = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

function handle(m) {
  const { id, method, params } = m || {};
  if (id === undefined) return null; // notifikation
  switch (method) {
    case 'initialize': {
      const v = PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0];
      return ok(id, {
        protocolVersion: v,
        capabilities: { tools: {} },
        serverInfo: { name: 'efterplan', title: 'Efterplan', version: '1.0.0' },
        instructions: 'Hjälper anhöriga i Sverige med praktiska göromål efter ett dödsfall. Anropa skapa_checklista efter att ha frågat användaren. Skicka inga personuppgifter.',
      });
    }
    case 'ping': return ok(id, {});
    case 'tools/list': return ok(id, { tools: [TOOL] });
    case 'tools/call': {
      if (params?.name !== TOOL.name) return err(id, -32602, 'Okänt verktyg');
      let plan;
      try { plan = buildPlan(parseInput({ method: 'POST', body: params.arguments || {} })); }
      catch { return err(id, -32602, 'Ogiltiga argument'); }
      const q = new URLSearchParams({ utm_source: 'agent', utm_medium: 'mcp', utm_campaign: 'plan_mcp' });
      const out = {
        service: 'Efterplan',
        disclaimer: 'Allmän vägledning, inte juridisk rådgivning. Kontrollera frister hos Skatteverket.',
        count: plan.tasks.length,
        deadlines: plan.deadlines,
        tasks: plan.tasks,
        next_step: { text: 'Användaren kan bocka av uppgifter, dela med andra anhöriga och skapa färdiga brev gratis, utan registrering.', url: `https://efterplan.se/?${q}` },
      };
      return ok(id, { content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out });
    }
    default: return err(id, -32601, 'Metoden stöds inte');
  }
}

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST, OPTIONS'); return res.status(405).json({ error: 'Använd POST (MCP Streamable HTTP).' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json(err(null, -32700, 'Ogiltig JSON')); } }
  if (!body || typeof body !== 'object') return res.status(400).json(err(null, -32600, 'Ogiltig förfrågan'));
  if (Array.isArray(body)) {
    const out = body.map(handle).filter(Boolean);
    return out.length ? res.status(200).json(out) : res.status(202).end();
  }
  const r = handle(body);
  return r ? res.status(200).json(r) : res.status(202).end();
}
