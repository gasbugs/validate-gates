import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import urllib from 'urllib';

const role = process.env.ROLE;
const port = Number(process.env.PORT);
if (!['ui', 'partner', 'capture'].includes(role) || !Number.isInteger(port)) throw new Error('ROLE/PORT required');
const version = JSON.parse(readFileSync(new URL('./node_modules/urllib/package.json', import.meta.url))).version;
if (version !== '4.9.0') throw new Error('This exercise requires urllib 4.9.0');
const nonce = randomUUID();
const events = [], runs = [];
let busy = false;
const boundedPush = (list, value) => { list.push(value); if (list.length > 100) list.shift(); };
const reply = (res, status, data) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
};
const choices = Object.freeze({
  direct: { url: 'http://partner:18341/direct', followRedirect: false },
  'no-follow': { url: 'http://partner:18341/start', followRedirect: false },
  follow: { url: 'http://partner:18341/start', followRedirect: true },
});

async function handle(req, res) {
  const path = new URL(req.url, 'http://local.invalid').pathname;
  if (req.method === 'GET' && path === '/health') return reply(res, 200, { role });
  if (role !== 'ui') {
    if (req.method === 'GET' && path === '/events') return reply(res, 200, events);
    if (req.method !== 'GET') return reply(res, 405, { error: 'GET only' });
    const event = { event: 'request', utc: new Date().toISOString(), receiver: role,
      runId: req.headers['x-lab-run'] ?? null, method: req.method, path, headers: { ...req.headers } };
    boundedPush(events, event);
    console.log(JSON.stringify(event));
    if (role === 'partner' && path === '/start') {
      res.writeHead(302, { location: 'http://capture:18342/capture' });
      return res.end('redirect to classroom receiver');
    }
    if ((role === 'partner' && path === '/direct') || (role === 'capture' && path === '/capture')) {
      return reply(res, 200, { receiver: role, runId: event.runId, headers: event.headers });
    }
    return reply(res, 404, { error: 'unknown classroom path' });
  }
  if (req.method === 'GET' && path === '/api/info') return reply(res, 200, { library: 'npm urllib', version, nonce });
  if (req.method === 'GET' && path === '/api/export') {
    res.writeHead(200, { 'content-type': 'application/json', 'content-disposition': 'attachment; filename="gate1-evidence.json"', 'cache-control': 'no-store' });
    return res.end(JSON.stringify({ library: 'npm urllib', version, runs }, null, 2));
  }
  if (req.method !== 'POST' || path !== '/api/run') return reply(res, 404, { error: 'unknown path' });
  if (req.headers['x-lab-nonce'] !== nonce || !req.headers.origin || new URL(req.headers.origin).host !== req.headers.host) {
    return reply(res, 403, { error: 'Use the local classroom page' });
  }
  let body = '';
  for await (const chunk of req) {
    body += chunk.toString('utf8');
    if (body.length > 256) return reply(res, 413, { error: 'body too large' });
  }
  let input;
  try { input = JSON.parse(body); } catch { return reply(res, 400, { error: 'invalid JSON' }); }
  if (!input || typeof input !== 'object' || Object.keys(input).length !== 1 ||
      !Object.hasOwn(input, 'case') || !Object.hasOwn(choices, input.case)) {
    return reply(res, 400, { error: 'Only direct, no-follow or follow is accepted' });
  }
  if (busy) return reply(res, 409, { error: 'Wait for the current request' });
  busy = true;
  const runId = randomUUID();
  const headers = { authorization: 'Bearer LAB-ONLY-AUTH', cookie: 'session=LAB-ONLY-COOKIE',
    'proxy-authorization': 'Basic LAB-ONLY-PROXY', 'x-lab-run': runId };
  const run = { runId, utc: new Date().toISOString(), library: 'npm urllib', version,
    case: input.case, request: { ...choices[input.case], headers }, response: null, error: null, received: {} };
  try {
    const response = await urllib.request(choices[input.case].url, { headers,
      followRedirect: choices[input.case].followRedirect, maxRedirects: 2, timeout: 3000, dataType: 'text' });
    run.response = { status: response.status, headers: response.headers, body: response.data };
  } catch (error) { run.error = { code: error.code ?? error.name, message: error.message }; }
  for (const receiver of ['partner', 'capture']) {
    try {
      const response = await fetch(`http://${receiver}:${receiver === 'partner' ? 18341 : 18342}/events`, { signal: AbortSignal.timeout(2000) });
      if (!response.ok) throw new Error(`log HTTP ${response.status}`);
      run.received[receiver] = { events: (await response.json()).filter(e => e.runId === runId), error: null };
    } catch (error) { run.received[receiver] = { events: null, error: error.message }; }
  }
  boundedPush(runs, run);
  console.log(JSON.stringify({ event: 'run', ...run }));
  busy = false;
  return reply(res, 200, run);
}
http.createServer((req, res) => {
  handle(req, res).catch(error => { busy = false; if (!res.headersSent) reply(res, 500, { error: error.message }); else res.end(); });
}).listen(port, '0.0.0.0', () => console.log(JSON.stringify({ event: 'listening', role, port, version })));
