// Actual urllib CVE exercise. Values are synthetic; output is evidence, not verdicts.
import http from 'node:http';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';

const [role, mode = 'vulnerable', follow = 'yes'] = process.argv.slice(2);
const partnerPort = Number(process.env.PARTNER_PORT || 18341);
const capturePort = Number(process.env.CAPTURE_PORT || 18342);
const bind = process.env.BIND || '127.0.0.1';
const partnerHost = process.env.PARTNER_HOST || '127.0.0.1';
const captureHost = process.env.CAPTURE_HOST || '127.0.0.1';
const partner = `http://${partnerHost}:${partnerPort}`;
const capture = `http://${captureHost}:${capturePort}`;
const headers = {
  authorization: 'Bearer CLASSROOM-AUTH',
  cookie: 'session=CLASSROOM-COOKIE',
  'proxy-authorization': 'Bearer CLASSROOM-PROXY',
  'x-api-key': 'CLASSROOM-API-KEY',
};

function finish(res, status, data, extra = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...extra });
  res.end(JSON.stringify(data));
}

if (role === 'partner' || role === 'capture') {
  const port = role === 'partner' ? partnerPort : capturePort;
  const server = http.createServer((req, res) => {
    const received = Object.fromEntries(
      Object.keys(headers).map(name => [name, req.headers[name] ?? null]),
    );
    console.log(JSON.stringify({ role, method: req.method, path: req.url, received }));
    if (role === 'partner' && req.url === '/start') {
      console.log(JSON.stringify({ role, status: 302, location: `${capture}/captured` }));
      finish(res, 302, { action: 'redirect' }, { location: `${capture}/captured` });
    } else if (role === 'partner' && req.url === '/direct') {
      finish(res, 200, { role, received });
    } else if (role === 'capture' && req.url === '/captured') {
      finish(res, 200, { role, received });
    } else {
      finish(res, 404, { error: 'unknown path' });
    }
  });
  server.on('error', error => {
    console.error(JSON.stringify({ role, error: error.code || error.message }));
    process.exitCode = 2;
  });
  server.listen(port, bind);
  try {
    await once(server, 'listening');
    console.log(JSON.stringify({ role, listening: `${bind}:${port}` }));
  } catch {
    process.exitCode = 2;
  }
  process.on('SIGTERM', () => server.close());
  process.on('SIGINT', () => server.close());
} else if (role === 'client') {
  if (!['vulnerable', 'fixed'].includes(mode) || !['yes', 'no', 'direct'].includes(follow)) {
    console.error('usage: node app.mjs client vulnerable|fixed yes|no|direct');
    process.exitCode = 2;
  } else {
    const packageName = mode === 'fixed' ? 'urllib-fixed' : 'urllib-vulnerable';
    const { default: library } = await import(packageName);
    const version = JSON.parse(readFileSync(new URL(`./node_modules/${packageName}/package.json`, import.meta.url))).version;
    const url = `${partner}/${follow === 'direct' ? 'direct' : 'start'}`;
    console.log(JSON.stringify({ role, mode, version, url, follow }));
    try {
      const response = await library.request(url, {
        followRedirect: follow === 'yes',
        maxRedirects: 2,
        headers,
        timeout: 3000,
        dataType: 'text',
      });
      console.log(JSON.stringify({ status: response.status, location: response.headers.location ?? null, body: response.data }));
    } catch (error) {
      console.error(JSON.stringify({ role, error: error.code || error.message }));
      process.exitCode = 2;
    }
  }
} else {
  console.error('usage: node app.mjs partner|capture|client');
  process.exitCode = 2;
}
