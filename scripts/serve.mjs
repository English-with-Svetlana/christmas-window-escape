import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const root = new URL('../docs/', import.meta.url);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const projectPath = '/christmas-window-escape';
const port = Number(process.argv[2] ?? 8000);
createServer(async (request, response) => {
  try {
    let path = new URL(request.url, 'http://localhost').pathname;
    if (path === projectPath) {
      response.writeHead(308, { Location: projectPath + '/' }).end();
      return;
    }
    if (path.startsWith(projectPath + '/')) path = path.slice(projectPath.length);
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (!/^(index\.html|release\.json|assets\/[a-z_-]+\.[0-9a-f]{16}\.[a-z0-9]+)$/.test(file)) {
      response.writeHead(404).end();
      return;
    }
    const contents = await readFile(new URL(file, root));
    const etag = '"' + createHash('sha256').update(contents).digest('hex') + '"';
    const headers = {
      'Content-Type': mime[extname(file)],
      'Cache-Control': file.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      ETag: etag,
    };
    if (request.headers['if-none-match'] === etag) {
      response.writeHead(304, headers).end();
      return;
    }
    response.writeHead(200, headers).end(request.method === 'HEAD' ? undefined : contents);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Local preview: http://localhost:${port}${projectPath}/`));
