// Generated blocks in the documentation: every number that depends on the service files.
// Contributors never edit counters by hand, so two pull requests that each add a service do not conflict.
//
//   <!-- generated:NAME -->
//   ...replaced by `npm run catalog`...
//   <!-- /generated -->
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './services.mjs';

const TREE = 'https://github.com/Jamaalx/ro-api-hub/tree/main/src/content/docs/apis';
const FILES = ['README.md', 'src/content/docs/index.md', 'src/content/docs/apis/index.md'];

// Folder -> label, in the order of the README table. A new folder must be named here.
const CATEGORIES = {
  'public/elections': 'Elections (AEP)', 'public/finance': 'Finance (BNR, ASF, BVB)', 'public/fiscal': 'Fiscal (ANAF)',
  'public/geo': 'Geo / meteo (ANCPI, ANM, ANAR)', 'public/gov': 'Gov portals', 'public/health': 'Health (CNAS)',
  'public/identity': 'Identity (ROeID, STS)', 'public/justice': 'Justice', 'public/opendata': 'Open data',
  'public/procurement': 'Procurement (SEAP)', 'public/registry': 'Company registry (ONRC)', 'public/regulators': 'Regulators / civic',
  'public/stats': 'Statistics (INS)', 'public/transport': 'Transport (CNAIR, RAR, DRPCIV, CFR)',
  'private/banks': 'Banks — PSD2', 'private/couriers': 'Couriers', 'private/energy': 'Energy', 'private/insurance': 'Insurance',
  'private/invoicing': 'Invoicing SaaS', 'private/jobs': 'Jobs', 'private/maps': 'Maps', 'private/marketplaces': 'Marketplaces',
  'private/payments': 'Payments', 'private/sms': 'SMS', 'private/telecom': 'Telecom',
  aggregators: 'Aggregators', community: 'Community SDKs / datasets',
};
const STATUS = {
  active: ['active', 'active'], stale: ['stale', 'învechite, marcate clar'], gated: ['gated', 'cu acces condiționat (contract, certificat sau browser real)'],
  broken: ['broken / no public API', 'fără API public'], suspended: ['suspended', 'suspendate sau dispărute'],
};

const folderOf = (s) => s.relFile.replaceAll('\\', '/').split('/apis/')[1].split('/').slice(0, -1).join('/');

export function buildBlocks(services) {
  const folders = new Map(Object.keys(CATEGORIES).map((k) => [k, { total: 0, active: 0 }]));
  const status = Object.fromEntries(Object.keys(STATUS).map((k) => [k, 0]));
  for (const s of services) {
    const folder = folders.get(folderOf(s));
    if (!folder) throw new Error(`${s.relFile}: folder not listed in scripts/lib/counts.mjs`);
    if (!(s.data.status in status)) throw new Error(`${s.relFile}: unknown status "${s.data.status}"`);
    folder.total++;
    status[s.data.status]++;
    if (s.data.status === 'active') folder.active++;
  }
  const n = services.length;
  const tested = services.map((s) => String(s.data.verified_at ?? '')).sort();
  const latest = tested.at(-1);
  return {
    'readme-total': `**${n} services** in ${folders.size} categories: ${Object.entries(status).map(([k, v]) => `${v} ${k}`).join(' · ')}. ${tested.filter((d) => d === latest).length} of them were last tested on ${latest}.`,
    'readme-categories': ['| Sector | Category | Services | `active` |', '|---|---|---:|---:|',
      ...[...folders].map(([k, c]) => `| ${k.includes('/') ? k.split('/')[0] : '—'} | [${CATEGORIES[k]}](${TREE}/${k}) | ${c.total} | ${c.active} |`)].join('\n'),
    'status-table': ['| Status | Count |', '|--------|-------|', ...Object.entries(status).map(([k, v]) => `| ${STATUS[k][0]} | ${v} |`), `| **total** | **${n}** |`].join('\n'),
    'home-status': [`**${n} de API-uri catalogate**, după câmpul \`status:\` din fișe:`, '', ...Object.entries(status).map(([k, v]) => `- ${v} ${STATUS[k][1]}`)].join('\n'),
  };
}

export function syncText(text, blocks) {
  return text.replace(/(<!-- generated:([\w-]+) -->)[\s\S]*?(<!-- \/generated -->)/g, (_, open, name, close) => {
    if (!Object.hasOwn(blocks, name)) throw new Error(`Unknown generated block "${name}"`);
    return `${open}\n${blocks[name]}\n${close}`;
  });
}

/** Rewrites the blocks, or with `check` only returns the files that are out of date. */
export function syncDocs(services, { check = false } = {}) {
  const blocks = buildBlocks(services);
  const changed = [];
  for (const rel of FILES) {
    const file = join(ROOT, rel);
    const before = readFileSync(file, 'utf8');
    const after = syncText(before, blocks);
    if (after === before) continue;
    changed.push(rel);
    if (!check) writeFileSync(file, after);
  }
  return changed;
}
