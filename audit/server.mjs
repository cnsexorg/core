import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

export function startServer(dist, port = 0, assetsDir = null) {
  const root = path.resolve(dist);
  const assets = assetsDir ? path.resolve(assetsDir) : null;
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.includes('\0')) throw new Error('bad path');
      if (assets && pathname.startsWith('/__images/')) {
        const relative = pathname.slice('/__images/'.length);
        const file = path.join(assets, relative);
        if (!path.resolve(file).startsWith(assets) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        const stat = fs.statSync(file);
        res.writeHead(200, {
          'content-type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'content-length': stat.size,
          'cache-control': 'public, max-age=3600',
        });
        fs.createReadStream(file).pipe(res);
        return;
      }
      let file = path.join(root, pathname);
      if (!path.resolve(file).startsWith(root)) throw new Error('outside root');
      const candidates = [];
      if (pathname.endsWith('/')) candidates.push(path.join(file, 'index.html'));
      else {
        candidates.push(file);
        if (!path.extname(file)) {
          candidates.push(`${file}.html`, path.join(file, 'index.html'));
        }
      }
      let found = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
      if (!found && fs.existsSync(path.join(root, '404.html'))) found = path.join(root, '404.html');
      if (!found) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const stat = fs.statSync(found);
      const type = types[path.extname(found).toLowerCase()] || 'application/octet-stream';
      if (assets && type.startsWith('text/html')) {
        const html = fs.readFileSync(found, 'utf8').replaceAll('https://images.cnsex.org/', '/__images/');
        const body = Buffer.from(html);
        res.writeHead(found.endsWith('404.html') ? 404 : 200, {
          'content-type': type,
          'content-length': body.length,
          'cache-control': 'no-store',
        });
        res.end(body);
        return;
      }
      res.writeHead(found.endsWith('404.html') ? 404 : 200, {
        'content-type': type,
        'content-length': stat.size,
        'cache-control': 'no-store',
      });
      fs.createReadStream(found).pipe(res);
    } catch (error) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`Server error: ${error.message}`);
    }
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      resolve({
        server,
        port: server.address().port,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}
