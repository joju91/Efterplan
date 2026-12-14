// Kör: npm test  (node --test, inga beroenden)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mcpHandler } from './mcp.js';
import { fakeRes } from './test-helpers.js';

const call = body => { const res = fakeRes(); mcpHandler({ method: 'POST', body }, res); return res; };

test('initialize förhandlar protokollversion', () => {
  let r = call({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.result.protocolVersion, '2025-03-26');
  assert.equal(r.body.result.serverInfo.name, 'efterplan');
  r = call({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } });
  assert.equal(r.body.result.protocolVersion, '2025-06-18');
});

test('tools/list exponerar skapa_checklista', () => {
  const r = call({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.deepEqual(r.body.result.tools.map(t => t.name), ['skapa_checklista']);
});

test('tools/call ger samma plan som structuredContent och text', () => {
  const r = call({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'skapa_checklista', arguments: { relation: 'make', dodsdatum: '2026-12-15' } } });
  const out = r.body.result.structuredContent;
  assert.equal(r.body.id, 7);
  assert.equal(out.count, out.tasks.length);
  assert.equal(out.deadlines.bouppteckning_forrattas_senast.date, '2027-03-15');
  assert.deepEqual(JSON.parse(r.body.result.content[0].text), JSON.parse(JSON.stringify(out)));
  assert.match(out.next_step.url, /utm_medium=mcp/);
});

test('fel: okänt verktyg, okänd metod, trasig JSON, fel HTTP-metod', () => {
  assert.equal(call({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'nope' } }).body.error.code, -32602);
  assert.equal(call({ jsonrpc: '2.0', id: 1, method: 'resources/list' }).body.error.code, -32601);
  const bad = call('{trasig');
  assert.equal(bad.statusCode, 400);
  assert.equal(bad.body.error.code, -32700);
  assert.equal(call(null).statusCode, 400);
  const res = fakeRes(); mcpHandler({ method: 'GET' }, res);
  assert.equal(res.statusCode, 405);
});

test('notifikationer ger 202, batch filtrerar bort dem', () => {
  assert.equal(call({ jsonrpc: '2.0', method: 'notifications/initialized' }).statusCode, 202);
  const r = call([{ jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', id: 3, method: 'ping' }]);
  assert.equal(r.statusCode, 200);
  assert.deepEqual(r.body, [{ jsonrpc: '2.0', id: 3, result: {} }]);
  assert.equal(call([{ jsonrpc: '2.0', method: 'notifications/initialized' }]).statusCode, 202);
});
