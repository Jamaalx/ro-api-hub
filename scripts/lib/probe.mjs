// Pure helpers of scripts/probe-apis.mjs: decide whether an answer is the documented one.

export function getPath(value, path) {
  return path.split('.').reduce((v, key) => (v === null || v === undefined ? undefined : v[key]), value);
}

const TYPES = new Set(['string', 'number', 'boolean', 'array', 'object']);
const typeOf = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

/** Returns null when the body is what `expect` describes, otherwise a short reason. */
export function checkBody(body, expect) {
  const text = body.replace(/^﻿/, '').trimStart();
  if (!text) return 'empty body';
  if (expect.type !== 'html' && /^<(!doctype html|html)[\s>]/i.test(text)) return 'got an HTML page instead of data';
  if (expect.type === 'json') {
    let data;
    try { data = JSON.parse(text); } catch { return 'body is not valid JSON'; }
    for (const [path, wanted] of Object.entries(expect.paths ?? {})) {
      const got = getPath(data, path);
      if (TYPES.has(wanted) ? typeOf(got) !== wanted : got !== wanted) {
        return `${path}: expected ${TYPES.has(wanted) ? wanted : JSON.stringify(wanted)}, got ${got === undefined ? 'nothing' : typeOf(got)}`;
      }
    }
  }
  if (expect.type === 'xml' && !text.startsWith('<')) return 'body is not XML';
  for (const pattern of expect.matches ?? []) {
    if (!new RegExp(pattern).test(text)) return `missing /${pattern}/`;
  }
  return null;
}

/**
 * pass    - documented answer
 * fail    - the server answered, but not with the documented data: the entry is wrong or the API changed
 * blocked - bot wall, login or rate limit (401/403/418/429): says nothing about the API
 * down    - network failure, timeout or 5xx: retry another day before touching the entry
 */
export function classify({ status, body, error }, expect) {
  if (error) return { result: 'down', detail: error };
  if ([401, 403, 418, 429].includes(status)) return { result: 'blocked', detail: `HTTP ${status}` };
  if (status >= 500) return { result: 'down', detail: `HTTP ${status}` };
  if (status >= 400) return { result: 'fail', detail: `HTTP ${status}` };
  const reason = checkBody(body, expect);
  return reason ? { result: 'fail', detail: `HTTP ${status}, ${reason}` } : { result: 'pass', detail: `HTTP ${status}` };
}

export function fillToday(value, today) {
  return JSON.parse(JSON.stringify(value).replaceAll('{today}', today));
}
