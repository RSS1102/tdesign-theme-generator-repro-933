import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const basePort = Number(process.env.PORT || 19830);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.md': 'text/plain; charset=utf-8' };
const servers = [];

async function handle(request, response) {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!file.startsWith(root + sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(content);
  } catch {
    response.writeHead(404).end('Not found');
  }
}

// The original and fixed consumers use separate origins and real browser storage.
for (const offset of [1, 2, 0]) {
  const server = createServer((request, response) => {
    handle(request, response).catch(error => {
      console.error(error);
      response.writeHead(500).end('Server error');
    });
  });
  await new Promise((resolveReady, reject) => {
    server.once('error', reject);
    server.listen(basePort + offset, '0.0.0.0', resolveReady);
  });
  servers.push(server);
}
console.log(`Open http://localhost:${basePort}/?mode=light`);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    for (const server of servers) server.close();
  });
}
