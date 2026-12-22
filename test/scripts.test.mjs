import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkBody, classify, fillToday, getPath } from '../scripts/lib/probe.mjs';
import { redirectedHome } from '../scripts/lib/redirects.mjs';
import { listServices, setField } from '../scripts/lib/services.mjs';
import { syncText } from '../scripts/lib/counts.mjs';

test('a deep link that lands on the home page counts as moved', () => {
  assert.equal(redirectedHome('https://www.bnr.ro/nbrfxrates.xml', 'https://www.bnr.ro/'), true);
  assert.equal(redirectedHome('https://a.ro/docs', 'https://b.ro/en/'), true);
  assert.equal(redirectedHome('https://a.ro/', 'https://www.a.ro/'), false);
  assert.equal(redirectedHome('https://a.ro/docs', 'https://a.ro/docs/v2'), false);
  assert.equal(redirectedHome('https://a.ro/docs', 'https://a.ro/?page=docs'), false);
});

test('probe: HTML instead of data fails even with HTTP 200', () => {
  const xml = { type: 'xml', matches: ['<DataSet'] };
  assert.equal(classify({ status: 200, body: '<!doctype html><html></html>' }, xml).result, 'fail');
  assert.equal(classify({ status: 200, body: '﻿<?xml version="1.0"?><DataSet>' }, xml).result, 'pass');
  assert.equal(classify({ status: 404, body: '' }, xml).result, 'fail');
  assert.equal(classify({ status: 403, body: '' }, xml).result, 'blocked');
  assert.equal(classify({ status: 503, body: '' }, xml).result, 'down');
  assert.equal(classify({ error: 'timeout' }, xml).result, 'down');
});

test('probe: JSON paths compare type or value', () => {
  assert.equal(getPath({ a: [{ b: 1 }] }, 'a.0.b'), 1);
  assert.equal(checkBody('{"a":[1]}', { type: 'json', paths: { a: 'array', 'a.0': 1 } }), null);
  assert.match(checkBody('{"a":[]}', { type: 'json', paths: { 'a.0': 'number' } }), /got nothing/);
  assert.match(checkBody('oops', { type: 'json' }), /not valid JSON/);
});

test('probe: {today} is filled in anywhere', () => {
  assert.deepEqual(fillToday([{ data: '{today}' }], '2026-12-22'), [{ data: '2026-12-22' }]);
});

test('every probe belongs to a keyless service', () => {
  const services = new Map(listServices().map((s) => [s.slug, s]));
  for (const p of JSON.parse(readFileSync(new URL('../scripts/probes.json', import.meta.url), 'utf8'))) {
    assert.equal(services.get(p.slug)?.data.auth, 'none', p.slug);
    assert.ok(p.expect.paths || p.expect.matches, `${p.slug} checks nothing`);
  }
});

test('slugs are unique and equal to the file name', () => {
  const seen = new Set();
  for (const s of listServices()) {
    assert.ok(s.relFile.endsWith(`/${s.slug}.md`), s.relFile);
    assert.ok(!seen.has(s.slug), s.slug);
    seen.add(s.slug);
  }
});

test('setField replaces or inserts, and leaves the body alone', () => {
  const t = '---\nslug: a\nstatus: active\n---\nstatus: body\n';
  assert.equal(setField(t, 'status', 'stale', 'slug'), '---\nslug: a\nstatus: stale\n---\nstatus: body\n');
  assert.equal(setField(t, 'verified_at', '2026-12-22', 'slug'), '---\nslug: a\nverified_at: 2026-12-22\nstatus: active\n---\nstatus: body\n');
});

test('generated blocks are replaced, a missing one is an error', () => {
  const block = (name, body) => `x\n<!-- generated:${name} -->\n${body}\n<!-- /generated -->\ny`;
  assert.equal(syncText(block('total', '1'), { total: '129' }), block('total', '129'));
  assert.throws(() => syncText(block('nope', '1'), { total: '1' }), /nope/);
});
