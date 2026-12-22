import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { fold, handle, parseCui, parseRates, search, summarizeCompany, validate } from '../mcp/server.mjs';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const call = async (name, args) => {
  const { result, error } = await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  return { error, isError: result?.isError ?? false, text: result?.content[0].text };
};
const respond = (body, status = 200) => async () => new Response(body, { status });

test('CUI: prefix, spaces and control digit', () => {
  assert.equal(parseCui('RO 2816464'), 2816464);
  assert.equal(parseCui(13267213), 13267213);
  assert.equal(parseCui('ro14399840'), 14399840);
  assert.throws(() => parseCui('2816465'), /control digit/);
  assert.throws(() => parseCui('J40/123/2020'), /not a CUI/);
});

test('search ignores diacritics, needs every word and applies filters', () => {
  const list = [
    { slug: 'anaf-vat-v9', name: 'ANAF VAT', category: 'fiscal', status: 'active', auth: 'none', institution: 'ANAF' },
    { slug: 'posta', name: 'Poșta Română', category: 'couriers', status: 'gated', auth: 'contract', institution: 'Poșta' },
  ];
  assert.equal(fold('Poșta ȚĂRII'), 'posta tarii');
  assert.deepEqual(search(list, { query: 'posta romana' }).results.map((s) => s.slug), ['posta']);
  assert.equal(search(list, { query: 'anaf curier' }).total, 0);
  assert.deepEqual(search(list, { auth: 'none' }).results.map((s) => s.slug), ['anaf-vat-v9']);
});

test('rates: multiplier, both namespaces and either order of days', () => {
  const xml = (ns, days) => `<?xml version="1.0"?><DataSet xmlns="${ns}://www.bnr.ro/xsd"><Body>${days.map((d) => `<Cube date="${d}"><Rate currency="EUR">5.0000</Rate><Rate currency="HUF" multiplier="100">1.4624</Rate></Cube>`).join('')}</Body></DataSet>`;
  const days = parseRates(xml('https', ['2026-12-22', '2026-12-21']));
  assert.deepEqual(days.map((d) => d.date), ['2026-12-21', '2026-12-22']);
  assert.deepEqual(days[0].rates.HUF, { value: 1.4624, multiplier: 100 });
  assert.equal(parseRates(xml('http', ['2005-01-03'])).length, 1);
  assert.throws(() => parseRates('<!doctype html><html></html>'), /did not answer with the exchange rate file/);
});

test('company summary keeps false apart from missing', () => {
  const s = summarizeCompany({ date_generale: { cui: 1, denumire: 'X', nrRegCom: '' }, inregistrare_scop_Tva: { scpTVA: false, perioade_TVA: [] } });
  assert.equal(s.vat_payer, false);
  assert.equal(s.inactive, null);
  assert.equal(s.trade_register_no, null);
});

test('argument validation', () => {
  const schema = { type: 'object', properties: { n: { type: 'integer', minimum: 1 }, a: { type: 'array', items: { type: 'string' }, maxItems: 1 } }, required: ['n'] };
  assert.equal(validate(schema, { n: 1 }), null);
  assert.match(validate(schema, {}), /n is required/);
  assert.match(validate(schema, { n: 1.5 }), /integer/);
  assert.match(validate(schema, { n: 1, a: ['x', 'y'] }), /at most 1/);
  assert.match(validate(schema, { n: 1, constructor: 1 }), /not a known argument/);
});

test('get_api returns the page, and suggestions for a wrong slug', async () => {
  assert.match((await call('get_api', { slug: 'anaf-vat-v9' })).text, /webservicesp\.anaf\.ro\/api\/PlatitorTvaRest\/v9\/tva/);
  const miss = await call('get_api', { slug: 'anaf-vat' });
  assert.equal(miss.isError, true);
  assert.match(miss.text, /anaf-vat-v9/);
  assert.equal((await call('get_api', { slug: '../../../../etc/passwd' })).isError, true);
});

test('anaf_company removes duplicates and sends numbers', async () => {
  let sent;
  globalThis.fetch = async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ found: [], notFound: [2816464] })); };
  const r = await call('anaf_company', { cuis: ['RO2816464', 2816464], date: '2026-12-22' });
  assert.equal(sent.url, 'https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva');
  assert.deepEqual(sent.body, [{ cui: 2816464, data: '2026-12-22' }]);
  assert.deepEqual(JSON.parse(r.text).not_found, [2816464]);
});

test('a bad CUI or date never reaches the network', async () => {
  globalThis.fetch = () => assert.fail('network used');
  assert.match((await call('anaf_company', { cuis: ['123'] })).text, /control digit/);
  assert.match((await call('anaf_company', { cuis: ['2816464'], date: '2026-02-30' })).text, /not a date/);
  assert.match((await call('bnr_exchange_rate', { currency: 'EUR', date: '2999-01-01' })).text, /future/);
});

test('an HTML maintenance page becomes a clear error', async () => {
  globalThis.fetch = respond('<html>Mentenanta</html>');
  const r = await call('anaf_balance_sheet', { cui: 2816464, year: 2024 });
  assert.equal(r.isError, true);
  assert.match(r.text, /maintenance/);
});

test('rate for a holiday in January comes from the previous year', async () => {
  const day = (d, v) => `<DataSet xmlns="x"><Cube date="${d}"><Rate currency="EUR">${v}</Rate></Cube></DataSet>`;
  globalThis.fetch = async (url) => new Response(url.includes('2021') ? day('2021-01-04', '4.8700') : day('2020-12-31', '4.8694'));
  const r = JSON.parse((await call('bnr_exchange_rate', { currency: 'eur', date: '2021-01-02', amount: 100 })).text);
  assert.equal(r.rate_date, '2020-12-31');
  assert.equal(r.amount_ron, 486.94);
});

test('protocol: unknown tool, unknown method, notification, version negotiation', async () => {
  assert.equal((await call('toString', {})).error.code, -32602);
  assert.equal((await handle({ jsonrpc: '2.0', id: 1, method: 'nope' })).error.code, -32601);
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  const init = (v) => handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: v } });
  assert.equal((await init('2025-06-18')).result.protocolVersion, '2025-06-18');
  assert.equal((await init('1999-01-01')).result.protocolVersion, '2025-11-25');
});

test('stdio: answers line by line and exits when the input closes', async () => {
  const child = spawn(process.execPath, [fileURLToPath(new URL('../mcp/server.mjs', import.meta.url))], { stdio: ['pipe', 'pipe', 'inherit'] });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stdin.end('not json\n{"jsonrpc":"2.0","id":7,"method":"tools/list"}\n');
  assert.equal(await new Promise((r) => { child.on('close', r); }), 0);
  const [bad, list] = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(bad.error.code, -32700);
  assert.equal(list.id, 7);
  assert.deepEqual(list.result.tools.map((t) => t.name), ['search_apis', 'get_api', 'list_categories', 'anaf_company', 'anaf_balance_sheet', 'bnr_exchange_rate']);
  assert.ok(list.result.tools.every((t) => t.annotations.readOnlyHint && !('run' in t)));
});
