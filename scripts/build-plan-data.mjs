// Plockar ut TASK_LIBRARY ur app.js till api/_plan-data.json så att /api/plan
// ger exakt samma uppgifter som sajten. Kör: npm run plan:build
import { readFileSync, writeFileSync } from 'node:fs';
const lines = readFileSync('app.js', 'utf8').split('\n');
const start = lines.findIndex(l => l.startsWith('const TASK_LIBRARY = ['));
const end = lines.findIndex((l, i) => i > start && l.startsWith('];'));
const lib = new Function(lines.slice(start, end + 1).join('\n').replace('const TASK_LIBRARY =', 'const L =') + '\nreturn L;')();
const strip = s => s == null ? s : String(s).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
const tasks = lib.map(t => ({
  id: t.id, title: t.title, description: strip(t.desc), urgency: t.urgency, time: t.time,
  link: t.link || null, phone: [t.phone, t.phone2].filter(Boolean),
  resources: (t.resources || []).map(r => ({ label: r.label, url: r.url })),
  triggers: t.triggers || [], broker_handled: !!t.maklarhanterad,
}));
writeFileSync('api/_plan-data.json', JSON.stringify(tasks, null, 1));
console.log(`api/_plan-data.json: ${tasks.length} uppgifter`);
