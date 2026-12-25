// Test-only loopback HTTP adapter for legacy PHP versions without php -S.
// Only the fixture API path is served; no production credentials or endpoints are used.
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = process.argv[2];
const port = Number(process.argv[3]);
const binary = process.env.WEDDING_PHP_CGI;
if (!root || !binary || !Number.isInteger(port)) throw new Error('Missing test fixture configuration');
const apiPath = '/bns/admin/customer_wedding_api.php';
const children = new Set();
const server = http.createServer((req, res) => {
  if (new URL(req.url, 'http://127.0.0.1').pathname !== apiPath) {
    res.writeHead(404).end();
    return;
  }
  const chunks = [];
  req.on('data', chunk => chunks.push(chunk));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    const child = spawn(binary, ['-n'], {
      cwd: root,
      env: {
        ...process.env,
        REDIRECT_STATUS: '200',
        GATEWAY_INTERFACE: 'CGI/1.1',
        REQUEST_METHOD: req.method,
        CONTENT_TYPE: req.headers['content-type'] || '',
        CONTENT_LENGTH: String(body.length),
        SCRIPT_FILENAME: path.join(root, apiPath),
        SCRIPT_NAME: apiPath,
        REQUEST_URI: req.url,
        SERVER_PROTOCOL: 'HTTP/1.1',
        SERVER_NAME: '127.0.0.1',
        SERVER_PORT: String(port),
        REMOTE_ADDR: '127.0.0.1',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    children.add(child);
    const output = [];
    child.stdout.on('data', chunk => output.push(chunk));
    child.stderr.on('data', () => {});
    child.on('error', error => {
      if (!res.headersSent) res.writeHead(500).end('CGI execution failed');
    });
    child.on('close', () => {
      children.delete(child);
      if (res.headersSent) return;
      const raw = Buffer.concat(output);
      let split = raw.indexOf('\r\n\r\n');
      let separator = 4;
      if (split < 0) { split = raw.indexOf('\n\n'); separator = 2; }
      if (split < 0) { res.writeHead(500).end(raw); return; }
      const headers = raw.subarray(0, split).toString('utf8').split(/\r?\n/);
      let status = 200;
      const forwarded = {};
      for (const line of headers) {
        const index = line.indexOf(':');
        if (index < 0) continue;
        const name = line.slice(0, index).trim();
        const value = line.slice(index + 1).trim();
        if (name.toLowerCase() === 'status') status = Number(value.slice(0, 3));
        else forwarded[name] = value;
      }
      res.writeHead(status, forwarded).end(raw.subarray(split + separator));
    });
    child.stdin.end(body);
  });
});
server.listen(port, '127.0.0.1');
const shutdown = () => {
  for (const child of children) child.kill();
  server.close(() => process.exit(0));
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
