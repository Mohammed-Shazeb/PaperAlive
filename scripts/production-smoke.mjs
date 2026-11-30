import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';
const results = [];
async function check(name, run) {
  try { await run(); results.push({ name, status: 'passed' }); }
  catch (error) { results.push({ name, status: 'failed', error: error.message }); }
}
const post = (path, body, headers = {}) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
let paper;
await check('compiled landing and security headers', async () => {
  const r = await fetch(base); assert.equal(r.status, 200); assert.equal(r.headers.get('x-content-type-options'), 'nosniff'); assert.match(await r.text(), /PaperAlive/);
});
await check('static prism and icon assets', async () => { for (const path of ['/prism.frag', '/icon.svg']) assert.equal((await fetch(base + path)).status, 200); });
await check('configuration status is safe and uncached', async () => { const r = await fetch(base + '/api/status'); assert.match(r.headers.get('cache-control'), /no-store/); assert.equal(typeof (await r.json()).configured, 'boolean'); });
await check('actual text ingestion with document-specific segments', async () => {
  const r = await post('/api/ingest', { text: 'SYNTHETIC RELEASE TEST. An active test state produces a product. The inactive state does not. These statements are fixtures, not scientific findings.', title: 'Synthetic release fixture', url: null });
  assert.equal(r.status, 200); paper = (await r.json()).paper; assert.ok(paper.segments.every(s => s.paperId === paper.id));
});
await check('actual readable PDF extraction and worker loading', async () => { const form = new FormData(); form.set('file', new Blob([await readFile('tests/fixtures/readable.pdf')], { type: 'application/pdf' }), 'readable.pdf'); const r = await fetch(base + '/api/ingest', { method: 'POST', body: form, headers: { Origin: base } }); assert.equal(r.status, 200); assert.ok((await r.json()).paper.segments.some(s => s.page === 2)); });
await check('cross-origin request rejected before parsing', async () => { const r = await post('/api/chat', '{}', { Origin: 'https://untrusted.example' }); assert.equal(r.status, 403); });
await check('misleading media type rejected', async () => { assert.equal((await post('/api/chat', '{}', { 'Content-Type': 'application/json-invalid' })).status, 415); });
await check('malformed JSON receives safe 400', async () => { const r = await post('/api/chat', '{'); assert.equal(r.status, 400); const d = await r.json(); assert.doesNotMatch(d.error, /SyntaxError|stack|position/); });
await check('empty import receives recoverable 422', async () => { assert.equal((await post('/api/ingest', { text: '', title: 'Empty fixture', url: null })).status, 422); });
await check('oversized parsed text rejected', async () => { assert.equal((await post('/api/ingest', { text: 'x'.repeat(300001), title: 'Large fixture', url: null })).status, 400); });
await check('chunked request byte cap without Content-Length', async () => { const stream = new ReadableStream({ start(c) { for (let i = 0; i < 16; i++) c.enqueue(new TextEncoder().encode('x'.repeat(100000))); c.close(); } }); const r = await fetch(base + '/api/ingest', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: stream, duplex: 'half' }); assert.equal(r.status, 413); });
await check('missing private key is explicit and source is preserved', async () => {
  const status = await (await fetch(base + '/api/status')).json(); if (status.configured) { results.push({ name: 'missing-key scenario', status: 'not applicable: privately configured' }); return; }
  const r = await post('/api/analyze', { paper, selected: paper.segments.map(s => s.id) }); assert.equal(r.status, 503); assert.match((await r.json()).error, /awaiting configuration/);
});
const report = { testedAt: new Date().toISOString(), base, mode: 'compiled production HTTP; synthetic negative fixtures; no live provider assertions', results };
await writeFile('docs/release-http-results.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (results.some(r => r.status === 'failed')) process.exitCode = 1;

