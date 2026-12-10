import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { buildEnvScript } from './public-env.ts';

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

export default defineConfig({
  plugins: [react(), envInjection()],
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
