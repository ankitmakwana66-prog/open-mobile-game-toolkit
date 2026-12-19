// Local development only: serves a fixed allowlist on loopback.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const routes = {
  '/demo/': ['demo/index.html', 'text/html'],
  '/demo/index.html': ['demo/index.html', 'text/html'],
  '/demo/style.css': ['demo/style.css', 'text/css'],
  '/demo/game.js': ['demo/game.js', 'text/javascript'],
  '/src/index.js': ['src/index.js', 'text/javascript']
};
const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  const path = (req.url || '/').split('?')[0];
  if (path === '/') { res.writeHead(302, { Location: '/demo/' }).end(); return; }
  const route = Object.hasOwn(routes, path) ? routes[path] : null;
  if (!route) { res.writeHead(404).end('Not found'); return; }
  try {
    const bytes = await readFile(new URL(route[0], import.meta.url));
    res.writeHead(200, { 'Content-Type': route[1] + '; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch { res.writeHead(500).end('Unable to read demo file'); }
});
server.listen(4173, '127.0.0.1', () => console.log('Open http://127.0.0.1:4173'));
