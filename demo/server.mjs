// Basic static server for the host demo. Serves demo/index.html plus the
// built bundle from dist/, and generates /env.js from the keys whitelisted
// in public-env.ts — the injection point for runtime configuration.
//
// Usage:
//   npm run build
//   npm run demo                      # loads .env automatically if present
//   API_BASE_URL=https://api.example.test npm run demo   # overrides .env
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_ENV_KEYS, buildEnvScript } from '../public-env.ts';
import { PKCDS_ROUTE, injectPkcdsLink, resolvePkcdsUri } from '../pkcds.ts';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const demoDir = join(rootDir, 'demo');
const distDir = join(rootDir, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

if (!existsSync(distDir)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

// Resolves a request path inside baseDir, refusing traversal (null if outside).
function resolveInside(baseDir, requestPath) {
  const filePath = normalize(join(baseDir, requestPath));
  return filePath.startsWith(baseDir + sep) ? filePath : null;
}

function send(res, status, contentType, body) {
  res.writeHead(status, { 'content-type': contentType });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      send(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed');
      return;
    }

    if (pathname === '/env.js') {
      // Generated per request so .env changes are picked up on reload.
      res.setHeader('cache-control', 'no-store');
      send(res, 200, MIME_TYPES['.js'], buildEnvScript(process.env));
      return;
    }

    if (pathname === PKCDS_ROUTE) {
      // Serves the local design-system stylesheet when PKCDS_URI is a path.
      const { localFile } = resolvePkcdsUri(process.env.PKCDS_URI);
      res.setHeader('cache-control', 'no-store');
      if (!localFile) {
        send(
          res,
          404,
          'text/plain; charset=utf-8',
          'PKCDS_URI is not set to a local file.',
        );
        return;
      }
      try {
        send(
          res,
          200,
          'text/css; charset=utf-8',
          req.method === 'HEAD' ? null : await readFile(localFile),
        );
      } catch {
        send(
          res,
          404,
          'text/plain; charset=utf-8',
          `PKCDS stylesheet not found: ${localFile}`,
        );
      }
      return;
    }

    if (pathname === '/') {
      // Injects the PKCDS <link> into the demo page as it is served.
      const { href } = resolvePkcdsUri(process.env.PKCDS_URI);
      const html = await readFile(join(demoDir, 'index.html'), 'utf8');
      send(
        res,
        200,
        MIME_TYPES['.html'],
        req.method === 'HEAD' ? null : injectPkcdsLink(html, href),
      );
      return;
    }

    const filePath = resolveInside(distDir, pathname);
    if (!filePath) {
      send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
      return;
    }

    const body = await readFile(filePath);
    send(
      res,
      200,
      MIME_TYPES[extname(filePath)] ?? 'application/octet-stream',
      req.method === 'HEAD' ? null : body,
    );
  } catch (error) {
    const notFound = error.code === 'ENOENT' || error.code === 'EISDIR';
    send(
      res,
      notFound ? 404 : 500,
      'text/plain; charset=utf-8',
      notFound ? 'Not Found' : 'Internal Server Error',
    );
  }
});

const port = Number(process.env.PORT) || 4173;
server.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `Port ${port} is already in use — stop the other server or set PORT.`
      : error.message,
  );
  process.exit(1);
});
server.listen(port, () => {
  console.log(`Static host demo: http://localhost:${port}`);
  console.log(`Env injection via /env.js: ${PUBLIC_ENV_KEYS.join(', ')}`);
});
