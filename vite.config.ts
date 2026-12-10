import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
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
