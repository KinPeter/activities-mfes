// Single source of truth for runtime env injection: which variables are
// exposed to the app, and the shape of the generated /env.js script.
// Consumed by demo/server.mjs (static demo) and vite.config.ts (dev harness).
//
// Everything listed here ends up on window.__ENV__ in the browser — keep
// values client-safe.
//
// Note: PKCDS_URI is deliberately *not* a runtime variable — it is resolved
// at serve time (see pkcds.ts) and injected as a <link> in the host pages.
export const PUBLIC_ENV_KEYS = [
  'API_BASE_URL',
  'AUTH_TOKEN',
  'AUTH_STORAGE_KEY',
] as const;

export function buildEnvScript(
  env: Record<string, string | undefined>,
): string {
  const picked = Object.fromEntries(
    PUBLIC_ENV_KEYS.map((key) => [key, env[key] ?? '']),
  );
  return `window.__ENV__ = ${JSON.stringify(picked, null, 2)};\n`;
}
