// Kör: npm test  (node --test, inga beroenden)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInput, buildPlan, planHandler } from './plan.js';
import TASKS from './plan-data.json' with { type: 'json' };
import { fakeRes } from './test-helpers.js';

const plan = query => buildPlan(parseInput({ method: 'GET', query }));
const ids = p => p.tasks.map(t => t.id);

test('parseInput: booleans, relation och datum valideras', () => {
  const a = parseInput({ method: 'GET', query: { fastighet: 'ja', skulder: '1', testamente: 'nej', relation: 'hacker', dodsdatum: '2026-13-40' } });
  assert.equal(a.fastighet, true);
  assert.equal(a.skulder, true);
  assert.equal(a.testamente, false);
  assert.equal(a.relation, null);
  assert.equal(a.death, null);
});

test('parseInput: POST med JSON-sträng och tom body', () => {
  assert.equal(parseInput({ method: 'POST', body: '{"relation":"make"}' }).relation, 'make');
  assert.equal(parseInput({ method: 'POST', body: '' }).relation, null);
  assert.throws(() => parseInput({ method: 'POST', body: '{trasig' }));
});

test('buildPlan: utan svar ges bara grunduppgifter + inget_testamente', () => {
  const p = plan({});
  const allowed = new Set(['inget_testamente']);
  for (const t of p.tasks) {
    const src = TASKS.find(x => x.id === t.id);
    assert.ok(src.triggers.length === 0 || src.triggers.some(k => allowed.has(k)), t.id);
  }
  assert.deepEqual(p.deadlines, {});
  assert.deepEqual(p.tasks.map(t => t.order), p.tasks.map((_, i) => i + 1));
  assert.ok(p.tasks.every(t => t.triggers === undefined && t.broker_handled === undefined));
});

test('buildPlan: litet dödsbo ger dödsboanmälan i stället för bouppteckning', () => {
  const p = plan({ litetDodsbo: 'true' });
  if (TASKS.some(x => x.id === 'dodsboanmalan')) assert.ok(ids(p).includes('dodsboanmalan'));
  assert.ok(!ids(p).includes('bouppteckning'));
  // Med fastighet gäller inte dödsboanmälan
  const q = plan({ litetDodsbo: 'true', fastighet: 'true' });
  assert.ok(!ids(q).includes('dodsboanmalan'));
});

test('buildPlan: mäklarhanterade uppgifter faller bort när mäklare anlitas', () => {
  const brokerIds = TASKS.filter(x => x.broker_handled).map(x => x.id);
  if (!brokerIds.length) return;
  const utan = ids(plan({ fastighet: 'true' }));
  const med = ids(plan({ fastighet: 'true', maklare: 'true' }));
  for (const id of brokerIds) assert.ok(!med.includes(id), id);
  assert.ok(brokerIds.some(id => utan.includes(id)));
});

test('buildPlan: frister räknas från dödsdatum, date och text stämmer', () => {
  const p = plan({ dodsdatum: '2026-12-15', hyresratt: 'true' });
  assert.equal(p.deadlines.bouppteckning_forrattas_senast.date, '2027-03-15');
  assert.equal(p.deadlines.bouppteckning_forrattas_senast.text, '15 mars 2027');
  assert.equal(p.deadlines.bouppteckning_till_skatteverket_senast.date, '2027-04-15');
  if (ids(p).includes('hyresratt_uppsagning'))
    assert.equal(p.deadlines.hyresuppsagning_kortare_tid_senast.date, '2027-01-14');
});

test('planHandler: GET 200, OPTIONS 204, PUT 405', () => {
  let res = fakeRes();
  planHandler({ method: 'GET', query: { relation: 'barn' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.service, 'Efterplan');
  assert.equal(res.body.count, res.body.tasks.length);
  assert.match(res.body.next_step.url, /utm_source=agent/);
  assert.equal(res.headers['access-control-allow-origin'], '*');

  res = fakeRes(); planHandler({ method: 'OPTIONS' }, res);
  assert.equal(res.statusCode, 204);

  res = fakeRes(); planHandler({ method: 'PUT' }, res);
  assert.equal(res.statusCode, 405);
});

test('planHandler: trasig JSON ger 400', () => {
  const res = fakeRes();
  planHandler({ method: 'POST', body: '{trasig' }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'invalid_json');
});
