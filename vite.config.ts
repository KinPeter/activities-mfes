import { readFile } from 'node:fs/promises';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { buildEnvScript } from './public-env.ts';
import { PKCDS_ROUTE, injectPkcdsLink, resolvePkcdsUri } from './pkcds.ts';

// Serves /env.js in dev the same way demo/server.mjs does for the static
// demo, reading .env via Vite's loadEnv — so the harness page gets
// window.__ENV__ exactly like the deployed artifact does.
function envInjection(): Plugin {
  return {
    name: 'env-injection',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/env.js') {
          next();
          return;
        }
        const env = loadEnv(server.config.mode, server.config.envDir, '');
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(buildEnvScript(env));
      });
    },
  };
}

// Injects the PKCDS design-system stylesheet <link> into the harness HTML,
// and serves the CSS file over HTTP when PKCDS_URI is a local file path.
function pkcdsStyles(): Plugin {
  let mode = 'development';
  let envDir: string | false = process.cwd();
  return {
    name: 'pkcds-styles',
    configResolved(config) {
      mode = config.mode;
      envDir = config.envDir;
    },
    transformIndexHtml(html) {
      const env = loadEnv(mode, envDir, '');
      const { href } = resolvePkcdsUri(env.PKCDS_URI);
      return injectPkcdsLink(html, href);
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== PKCDS_ROUTE) {
          next();
          return;
        }
        const env = loadEnv(server.config.mode, server.config.envDir, '');
        const { localFile } = resolvePkcdsUri(env.PKCDS_URI);
        res.setHeader('Cache-Control', 'no-store');
        if (!localFile) {
          res.statusCode = 404;
          res.end('PKCDS_URI is not set to a local file.');
          return;
        }
        try {
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.end(await readFile(localFile));
        } catch {
          res.statusCode = 404;
          res.end(`PKCDS stylesheet not found: ${localFile}`);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), envInjection(), pkcdsStyles()],
  // The API's CORS config allows these exact origins (5501 dev, 5502 demo).
  server: { port: 5501 },
  // Library mode skips Vite's default NODE_ENV replacement, so React's
  // environment checks would leak `process` into the browser bundle (and
  // pull in the development builds). This artifact always targets production.
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['iife'],
      name: 'ActivitiesMfes',
      fileName: () => 'activities-mfes.js',
    },
  },
});
