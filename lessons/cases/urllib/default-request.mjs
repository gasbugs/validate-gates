// Observe actual urllib defaults; this caller never decides a gate verdict.
import { readFileSync } from 'node:fs';

const [mode = 'vulnerable', redirect = 'default'] = process.argv.slice(2);
if (!['vulnerable', 'fixed'].includes(mode) || !['default', 'yes', 'no'].includes(redirect)) {
  console.error('usage: node default-request.mjs vulnerable|fixed default|yes|no');
  process.exitCode = 2;
} else {
  const name = mode === 'fixed' ? 'urllib-fixed' : 'urllib-vulnerable';
  const { default: library } = await import(name);
  const version = JSON.parse(readFileSync(new URL(`./node_modules/${name}/package.json`, import.meta.url))).version;
  const url = `http://${process.env.PARTNER_HOST || 'partner'}:18341/start`;
  const options = {
    headers: {
      authorization: 'Bearer CLASSROOM-AUTH',
      cookie: 'session=CLASSROOM-COOKIE',
      'proxy-authorization': 'Bearer CLASSROOM-PROXY',
      'x-api-key': 'CLASSROOM-API-KEY',
    },
    timeout: 3000,
    dataType: 'text',
  };
  if (redirect !== 'default') options.followRedirect = redirect === 'yes';
  console.log(JSON.stringify({ version, url, redirect,
    followRedirectProvided: Object.hasOwn(options, 'followRedirect'),
    maxRedirectsProvided: Object.hasOwn(options, 'maxRedirects') }));
  try {
    const response = await library.request(url, options);
    console.log(JSON.stringify({ status: response.status,
      location: response.headers.location ?? null, body: response.data }));
  } catch (error) {
    console.error(JSON.stringify({ error: error.code || error.message }));
    process.exitCode = 2;
  }
}
