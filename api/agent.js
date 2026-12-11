// En enda serverless-funktion för tre publika vägar (håller oss inom Vercels funktionsgräns).
// Vägarna routas via rewrites i vercel.json: /api/plan, /api/mcp, /api/subscribe-reminder.
import { planHandler } from '../lib/plan.js';
import { mcpHandler } from '../lib/mcp.js';

export default function handler(req, res) {
  const route = req.query?.route;
  if (route === 'plan') return planHandler(req, res);
  if (route === 'mcp') return mcpHandler(req, res);
  if (route === 'subscribe-reminder') {
    // Påminnelser är inte tillgängliga än — håll stängt så samtycke inte samlas in falskt.
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'method_not_allowed' });
    }
    return res.status(410).json({ error: 'reminders_unavailable' });
  }
  return res.status(404).json({ error: 'not_found' });
}
