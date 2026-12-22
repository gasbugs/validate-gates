const command = process.argv[2];
if (!['direct', 'no-follow', 'follow', 'export'].includes(command)) {
  console.error('usage: node request.mjs direct|no-follow|follow|export');
  process.exitCode = 2;
} else {
  try {
    const info = await fetch('http://127.0.0.1:18340/api/info').then(r => r.json());
    if (info.version !== '4.9.0') throw new Error('Expected npm urllib 4.9.0');
    const response = command === 'export'
      ? await fetch('http://127.0.0.1:18340/api/export')
      : await fetch('http://127.0.0.1:18340/api/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-lab-nonce': info.nonce,
          origin: 'http://127.0.0.1:18340' },
        body: JSON.stringify({ case: command }),
      });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    if (!response.ok || data.error) process.exitCode = 2;
  } catch (error) {
    console.error(JSON.stringify({ error: error.message }));
    process.exitCode = 3;
  }
}
