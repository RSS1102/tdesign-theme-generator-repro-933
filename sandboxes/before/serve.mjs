import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/theme-generator.js': ['theme-generator.js', 'text/javascript; charset=utf-8'],
};

const port = Number(process.env.PORT ?? 5173);
createServer(async (request, response) => {
  const route = new URL(request.url, 'http://localhost').pathname;
  if (!Object.hasOwn(files, route)) {
    response.writeHead(404).end();
    return;
  }

  const [filename, type] = files[route];
  const content = await readFile(new URL(filename, import.meta.url));
  response.writeHead(200, { 'Content-Type': type }).end(content);
}).listen(port, '0.0.0.0', () => console.log(`http://localhost:${port}`));
