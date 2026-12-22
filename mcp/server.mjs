#!/usr/bin/env node
// ro-api-hub MCP server: the catalogue plus three live, keyless Romanian APIs, over stdio.
//
// One file, no dependencies, Node 20+. Inside a clone it reads the local files; copied anywhere else
// it reads catalog.json and the service pages from GitHub (cached in memory for one hour).
//
//   claude mcp add ro-api-hub -- node /path/to/ro-api-hub/mcp/server.mjs
//
// Every tool is read-only. Nothing is stored and no key is needed. The live tools call ANAF and BNR
// directly from your machine, and nobody else.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const VERSION = '0.1.0';
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const RAW = 'https://raw.githubusercontent.com/Jamaalx/ro-api-hub/main';
const BLOB = 'https://github.com/Jamaalx/ro-api-hub/blob/main/';
const UA = `ro-api-hub-mcp/${VERSION} (+https://github.com/Jamaalx/ro-api-hub)`;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCAL = existsSync(join(ROOT, 'catalog.json')) && existsSync(join(ROOT, 'src/content/docs/apis'));
const HOUR = 3_600_000;

/** An error whose message is meant for the person or model that called the tool. */
class ToolError extends Error {}

// ---------- fetching ----------
const cache = new Map();
async function cached(key, ttl, load) {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = await load();
  cache.set(key, { value, until: Date.now() + ttl });
  return value;
}

async function http(url, init = {}) {
  let res;
  try {
    res = await fetch(url, { ...init, headers: { 'user-agent': UA, ...init.headers }, signal: AbortSignal.timeout(20_000) });
  } catch (e) {
    throw new ToolError(`${new URL(url).host} did not answer (${e?.name === 'TimeoutError' ? 'timeout' : e?.cause?.code ?? 'network error'}). Try again later.`);
  }
  if (!res.ok) throw new ToolError(`${new URL(url).host} answered HTTP ${res.status}.`);
  return res.text();
}

const json = (text, host) => {
  try { return JSON.parse(text); } catch { throw new ToolError(`${host} did not answer with JSON; the service may be in maintenance.`); }
};

// ANAF allows one request per second per client: run its calls one after the other, spaced out.
let anafQueue = Promise.resolve();
function anaf(url, init) {
  const run = anafQueue.then(() => http(url, init));
  anafQueue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1_100)));
  return run;
}

// ---------- catalogue ----------
async function catalog() {
  if (LOCAL) return JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8')).services;
  return cached('catalog', HOUR, async () => json(await http(`${RAW}/catalog.json`), 'GitHub').services);
}

/** Lower case without diacritics, so "poșta" matches "posta". */
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function search(services, { query = '', category, sector, status, auth, limit = 15 }) {
  const terms = fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const scored = [];
  for (const s of services) {
    if ((category && s.category !== category) || (sector && s.sector !== sector) || (status && s.status !== status) || (auth && s.auth !== auth)) continue;
    const strong = fold(`${s.slug} ${s.name}`);
    const weak = fold(`${s.category} ${s.institution} ${s.protocol} ${s.official_docs}`);
    let score = 0;
    let all = true;
    for (const term of terms) {
      if (strong.includes(term)) score += 3;
      else if (weak.includes(term)) score += 1;
      else all = false;
    }
    if (terms.length && !all) continue;
    scored.push({ s, score: score + (s.status === 'active' ? 0.5 : 0) });
  }
  scored.sort((a, b) => b.score - a.score || a.s.slug.localeCompare(b.s.slug));
  return { total: scored.length, results: scored.slice(0, limit).map((x) => x.s) };
}

async function servicePage(s) {
  if (!s.source_url.startsWith(BLOB)) throw new ToolError('Unexpected source_url in the catalogue.');
  const rel = s.source_url.slice(BLOB.length);
  if (!LOCAL) return cached(rel, HOUR, () => http(`${RAW}/${rel}`));
  const file = resolve(ROOT, rel);
  if (!file.startsWith(ROOT + sep)) throw new ToolError('Unexpected path in the catalogue.');
  return readFileSync(file, 'utf8');
}

// ---------- live tools ----------
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bucharest' }).format(new Date());

/** Accepts 2816464, "RO2816464", "ro 2816464". Checks the control digit, so typos never reach ANAF. */
export function parseCui(value) {
  const digits = String(value).trim().replace(/^RO/i, '').trim();
  if (!/^\d{2,10}$/.test(digits)) throw new ToolError(`"${value}" is not a CUI: expected 2 to 10 digits, with or without RO.`);
  const key = '753217532';
  const body = digits.slice(0, -1).padStart(9, '0');
  const sum = [...body].reduce((acc, d, i) => acc + Number(d) * Number(key[i]), 0);
  if (((sum * 10) % 11) % 10 !== Number(digits.at(-1))) throw new ToolError(`"${value}" has a wrong control digit, so it is not a valid CUI. Check for a typo.`);
  return Number(digits);
}

export function summarizeCompany(f) {
  const g = f.date_generale ?? {};
  const vat = f.inregistrare_scop_Tva ?? {};
  const inactive = f.stare_inactiv ?? {};
  const orNull = (v) => (v === '' || v === undefined ? null : v);
  return {
    cui: g.cui,
    name: orNull(g.denumire),
    address: orNull(g.adresa),
    trade_register_no: orNull(g.nrRegCom),
    registration_status: orNull(g.stare_inregistrare),
    caen: orNull(g.cod_CAEN),
    vat_payer: vat.scpTVA ?? null,
    vat_periods: vat.perioade_TVA ?? [],
    cash_accounting_vat: f.inregistrare_RTVAI?.statusTvaIncasare ?? null,
    split_vat: f.inregistrare_SplitTVA?.statusSplitTVA ?? null,
    inactive: inactive.statusInactivi ?? null,
    inactive_since: orNull(inactive.dataInactivare),
    struck_off_on: orNull(inactive.dataRadiere),
    in_efactura_register: g.statusRO_e_Factura ?? null,
    checked_for_date: g.data,
  };
}

export function parseRates(xml) {
  if (!/<DataSet[\s>]/.test(xml)) throw new ToolError('BNR did not answer with the exchange rate file.');
  const days = [];
  for (const [, date, body] of xml.matchAll(/<Cube date="([\d-]+)">([\s\S]*?)<\/Cube>/g)) {
    const rates = {};
    for (const [, currency, multiplier, value] of body.matchAll(/<Rate currency="([A-Z]{3})"(?: multiplier="(\d+)")?>([\d.]+)<\/Rate>/g)) {
      rates[currency] = { value: Number(value), multiplier: Number(multiplier ?? 1) };
    }
    days.push({ date, rates });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

const isDate = (v) => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;

async function ratesFor(date) {
  if (!date) return parseRates(await cached('bnr:today', HOUR / 4, () => http('https://curs.bnr.ro/nbrfxrates.xml'))).at(-1);
  const year = Number(date.slice(0, 4));
  const load = (y) => cached(`bnr:${y}`, y < Number(today().slice(0, 4)) ? 24 * HOUR : HOUR / 4, () => http(`https://curs.bnr.ro/files/xml/years/nbrfxrates${y}.xml`));
  const upTo = (days) => days.filter((d) => d.date <= date).at(-1);
  // The first days of January have no rate yet: the last one of the previous year applies.
  return upTo(parseRates(await load(year))) ?? (year > 2005 ? upTo(parseRates(await load(year - 1))) : undefined);
}

// ---------- tools ----------
const readOnly = (openWorld) => ({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: openWorld });
const str = (description, extra = {}) => ({ type: 'string', description, ...extra });

const TOOLS = {
  search_apis: {
    description: 'Search the catalogue of Romanian APIs (ANAF, BNR, ONRC, banks, couriers, payments, invoicing, transport, health and others). Every word of the query must match; diacritics do not matter. Returns short records; call get_api for endpoints, authentication and known problems.',
    annotations: readOnly(false),
    inputSchema: {
      type: 'object',
      properties: {
        query: str('Words from the name, institution or category, for example "anaf tva" or "curier". Empty lists everything that passes the filters.'),
        category: str('Exact category, see list_categories.'),
        sector: str('Who runs it.', { enum: ['public', 'private', 'aggregators', 'community'] }),
        status: str('active = usable; stale = outdated; gated = needs a contract, certificate or real browser; broken = no public API; suspended = service down.', { enum: ['active', 'stale', 'gated', 'broken', 'suspended'] }),
        auth: str('"none" keeps only APIs that need no key.', { enum: ['none', 'api_key', 'oauth2', 'mtls', 'qualified_cert', 'basic_auth', 'contract'] }),
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 15 },
      },
    },
    async run(args) {
      const { total, results } = search(await catalog(), args);
      return {
        total,
        returned: results.length,
        results: results.map((s) => ({ slug: s.slug, name: s.name, category: s.category, status: s.status, auth: s.auth, protocol: s.protocol, pricing: s.pricing, official_docs: s.official_docs, verified_at: s.verified_at })),
      };
    },
  },
  get_api: {
    description: 'Full catalogue page of one API, in Markdown: endpoints, how to get access, request and response examples, existing SDKs, known problems. `verified_at` is the day someone last tested the API.',
    annotations: readOnly(false),
    inputSchema: { type: 'object', properties: { slug: str('Slug from search_apis, for example "anaf-vat-v9".') }, required: ['slug'] },
    async run({ slug }) {
      const services = await catalog();
      const s = services.find((x) => x.slug === slug);
      if (s) return servicePage(s);
      const near = search(services, { query: slug, limit: 5 }).results.map((x) => x.slug);
      throw new ToolError(`No API with slug "${slug}". ${near.length ? `Close matches: ${near.join(', ')}.` : 'Use search_apis to find it.'}`);
    },
  },
  list_categories: {
    description: 'Categories of the catalogue, with the number of APIs in each and how many are active.',
    annotations: readOnly(false),
    inputSchema: { type: 'object', properties: {} },
    async run() {
      const out = {};
      for (const s of await catalog()) {
        out[s.category] ??= { total: 0, active: 0 };
        out[s.category].total++;
        if (s.status === 'active') out[s.category].active++;
      }
      return out;
    },
  },
  anaf_company: {
    description: 'Live from ANAF (official, free): name, address, VAT status, cash-accounting VAT, inactive status and RO e-Factura registration of Romanian companies, by CUI, on a given date.',
    annotations: readOnly(true),
    inputSchema: {
      type: 'object',
      properties: {
        cuis: { type: 'array', items: { type: ['string', 'integer'] }, minItems: 1, maxItems: 100, description: 'CUIs, with or without the RO prefix.' },
        date: str('Reference date, YYYY-MM-DD. Default: today.'),
      },
      required: ['cuis'],
    },
    async run({ cuis, date = today() }) {
      if (!isDate(date)) throw new ToolError(`"${date}" is not a date in the form YYYY-MM-DD.`);
      const unique = [...new Set(cuis.map(parseCui))];
      const text = await anaf('https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(unique.map((cui) => ({ cui, data: date }))),
      });
      const data = json(text, 'ANAF');
      return { source: 'ANAF PlatitorTvaRest v9', companies: (data.found ?? []).map(summarizeCompany), not_found: data.notFound ?? [] };
    },
  },
  anaf_balance_sheet: {
    description: 'Live from ANAF (official, free): public indicators of the annual financial statements of one company for one year (turnover, profit, debts, employees and others, in lei). Statements appear a few months after the year ends.',
    annotations: readOnly(true),
    inputSchema: {
      type: 'object',
      properties: { cui: { type: ['string', 'integer'], description: 'CUI, with or without the RO prefix.' }, year: { type: 'integer', minimum: 2010, maximum: 2100, description: 'Financial year. ANAF returned data for 2019 and later when last tested.' } },
      required: ['cui', 'year'],
    },
    async run({ cui, year }) {
      const data = json(await anaf(`https://webservicesp.anaf.ro/bilant?an=${year}&cui=${parseCui(cui)}`), 'ANAF');
      if (!data.i?.length) throw new ToolError(`ANAF returned no financial statements for this CUI in ${year}. Years before 2019 were empty for every company tried, and the current year appears only after filing.`);
      return {
        source: 'ANAF bilant', cui: data.cui, name: data.deni, year: data.an, caen: data.caen, caen_name: data.den_caen,
        indicators: data.i.map((x) => ({ code: x.indicator, name: x.val_den_indicator, value: x.val_indicator })),
        note: 'Indicator codes depend on the type of statement. Rely on the names, not on the codes.',
      };
    },
  },
  bnr_exchange_rate: {
    description: 'Live from BNR (official, free): reference exchange rate of the leu, for today or any day since 2005. For weekends and holidays it returns the last rate published before that day, together with its real date. Can convert an amount.',
    annotations: readOnly(true),
    inputSchema: {
      type: 'object',
      properties: {
        currency: str('ISO code, for example EUR, USD, HUF. XAU is one gram of gold.', { pattern: '^[A-Za-z]{3}$' }),
        date: str('YYYY-MM-DD. Default: the latest published rate.'),
        amount: { type: 'number', description: 'Optional amount in that currency, converted to lei.' },
      },
      required: ['currency'],
    },
    async run({ currency, date, amount }) {
      const code = currency.toUpperCase();
      if (date !== undefined) {
        if (!isDate(date)) throw new ToolError(`"${date}" is not a date in the form YYYY-MM-DD.`);
        if (date > today()) throw new ToolError(`${date} is in the future.`);
        if (date < '2005-01-03') throw new ToolError('BNR publishes these files starting with 2005-01-03.');
      }
      const day = await ratesFor(date);
      const rate = day?.rates[code];
      if (!rate) throw new ToolError(`BNR has no ${code} rate for ${date ?? 'today'}. Available: ${Object.keys(day?.rates ?? {}).join(', ')}.`);
      const perUnit = rate.value / rate.multiplier;
      return {
        source: 'BNR', currency: code, requested_date: date ?? null, rate_date: day.date,
        ron_per_unit: Number(perUnit.toFixed(6)), published_value: rate.value, multiplier: rate.multiplier,
        ...(amount === undefined ? {} : { amount, amount_ron: Number((amount * perUnit).toFixed(2)) }),
        note: 'Date of publication. Accounting rules often use the rate published on the previous banking day.',
      };
    },
  },
};

// ---------- argument validation (the subset of JSON Schema used above) ----------
export function validate(schema, value, path = 'arguments') {
  const types = [schema.type].flat();
  const actual = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const fits = types.some((t) => (t === 'integer' ? Number.isInteger(value) : t === 'number' ? actual === 'number' && Number.isFinite(value) : t === actual));
  if (!fits) return `${path} must be ${types.join(' or ')}`;
  if (schema.enum && !schema.enum.includes(value)) return `${path} must be one of: ${schema.enum.join(', ')}`;
  if (schema.pattern && !new RegExp(schema.pattern).test(value)) return `${path} has the wrong format`;
  if (schema.minimum !== undefined && value < schema.minimum) return `${path} must be at least ${schema.minimum}`;
  if (schema.maximum !== undefined && value > schema.maximum) return `${path} must be at most ${schema.maximum}`;
  if (actual === 'array') {
    if (value.length < (schema.minItems ?? 0)) return `${path} needs at least ${schema.minItems} item(s)`;
    if (value.length > (schema.maxItems ?? Infinity)) return `${path} accepts at most ${schema.maxItems} items`;
    for (const [i, item] of value.entries()) { const e = validate(schema.items, item, `${path}[${i}]`); if (e) return e; }
  }
  if (actual === 'object') {
    for (const key of schema.required ?? []) if (value[key] === undefined) return `${path}.${key} is required`;
    for (const [key, item] of Object.entries(value)) {
      if (!Object.hasOwn(schema.properties, key)) return `${path}.${key} is not a known argument`;
      const e = validate(schema.properties[key], item, `${path}.${key}`); if (e) return e;
    }
  }
  return null;
}

// ---------- JSON-RPC ----------
export async function handle(message) {
  const { id, method, params } = message ?? {};
  if (message?.jsonrpc !== '2.0' || typeof method !== 'string') return { jsonrpc: '2.0', id: id ?? null, error: { code: -32600, message: 'Invalid request' } };
  if (id === undefined) return null; // notification
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, text) => ({ jsonrpc: '2.0', id, error: { code, message: text } });
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'ro-api-hub', version: VERSION },
        instructions: 'Catalogue of Romanian APIs plus live company and exchange-rate lookups. Before writing code against a Romanian API, call search_apis, then get_api, and follow the "Known issues" section: many addresses found online are outdated.',
      });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: Object.entries(TOOLS).map(([name, { run, ...tool }]) => ({ name, ...tool })) });
    case 'tools/call': {
      const tool = Object.hasOwn(TOOLS, params?.name ?? '') ? TOOLS[params.name] : null;
      if (!tool) return fail(-32602, `Unknown tool: ${params?.name}`);
      const args = params.arguments ?? {};
      const problem = validate(tool.inputSchema, args);
      const failed = (text) => ok({ content: [{ type: 'text', text }], isError: true });
      if (problem) return failed(problem);
      try {
        const out = await tool.run(args);
        return ok({ content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out, null, 2) }] });
      } catch (e) {
        if (!(e instanceof ToolError)) process.stderr.write(`${e?.stack ?? e}\n`);
        return failed(e instanceof ToolError ? e.message : 'Internal error, see the server log.');
      }
    }
    default: return fail(-32601, `Method not found: ${method}`);
  }
}

function serve() {
  const write = (m) => { if (m) process.stdout.write(`${JSON.stringify(m)}\n`); };
  createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', async (line) => {
    if (!line.trim()) return;
    let message;
    try { message = JSON.parse(line); } catch { return write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
    write(await handle(message));
  });
}

// Compare real paths: npx and npm link start the file through a symlink.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) serve();
