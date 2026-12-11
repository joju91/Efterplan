// Genererar llms-full.txt: hela guideinnehållet i ren text för LLM-läsare.
// Kör: npm run llms:build
import { readFileSync, writeFileSync } from 'node:fs';

const llms = readFileSync('llms.txt', 'utf8');
const urls = [...llms.matchAll(/\]\((https:\/\/efterplan\.se\/[^)\s]*)\)/g)].map(m => m[1])
  .filter(u => u.endsWith('.html') || u === 'https://efterplan.se/');
const seen = new Set();
const dec = s => s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');

function toText(html) {
  const m = html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i);
  if (!m) return null;
  return dec(m[0]
    .replace(/<(script|style|nav|form|button|svg|noscript)[\s\S]*?<\/\1>/gi, '')
    .replace(/<h1[^>]*>/gi, '\n# ').replace(/<h2[^>]*>/gi, '\n## ').replace(/<h3[^>]*>/gi, '\n### ')
    .replace(/<li[^>]*>/gi, '\n- ').replace(/<\/(p|div|section|h\d|tr|ul|ol)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

let out = llms.split('\n## ')[0].trim() + '\n\n---\n\nNedan följer innehållet på efterplan.se i klartext. Källa: https://efterplan.se. Inte juridisk rådgivning.\n';
let n = 0;
for (const u of urls) {
  const file = u.replace('https://efterplan.se/', '') || 'index.html';
  if (seen.has(file) || file === 'index.html') continue;
  seen.add(file);
  let html; try { html = readFileSync(file, 'utf8'); } catch { continue; }
  const t = toText(html);
  if (!t || t.length < 200) continue;
  out += `\n\n=====\nURL: ${u}\n=====\n\n${t}\n`; n++;
}
writeFileSync('llms-full.txt', out);
console.log(`llms-full.txt: ${n} sidor, ${(out.length/1024).toFixed(0)} kB`);
