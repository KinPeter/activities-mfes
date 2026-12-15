// PKCDS_URI is a serve-time variable: it points to the PK Central design
// system stylesheet that the component host pages (Vite harness + static
// demo) load. It can be either:
//
//   - a web URL (http://, https://, or protocol-relative) — used as-is;
//   - a local file path (absolute, or relative to the project root) — the
//     browser cannot load raw filesystem paths, so the serving layer exposes
//     the file over HTTP at PKCDS_ROUTE and links there instead.
//
// Consumed by vite.config.ts (dev harness) and demo/server.mjs (static demo).
import { isAbsolute, resolve } from 'node:path';

/** Route the serving layer exposes a local PKCDS stylesheet at. */
export const PKCDS_ROUTE = '/__pkcds.css';

/** Marker inside host page HTML where the stylesheet <link> is injected. */
export const PKCDS_MARKER = '<!-- PKCDS_CSS -->';

export interface ResolvedPkcds {
  /** `<link href>` value for the host page; null when PKCDS_URI is unset. */
  href: string | null;
  /** Absolute path of a local stylesheet to serve; null for URLs/unset. */
  localFile: string | null;
}

export function resolvePkcdsUri(uri: string | undefined): ResolvedPkcds {
  if (!uri) return { href: null, localFile: null };
  if (/^(https?:)?\/\//i.test(uri)) return { href: uri, localFile: null };
  const localFile = isAbsolute(uri) ? uri : resolve(process.cwd(), uri);
  return { href: PKCDS_ROUTE, localFile };
}

/**
 * Injects the PKCDS <link> right after the marker in a host page's HTML.
 * Returns the HTML unchanged when there is no href or no marker.
 */
export function injectPkcdsLink(html: string, href: string | null): string {
  if (!href || !html.includes(PKCDS_MARKER)) return html;
  return html.replace(
    PKCDS_MARKER,
    `${PKCDS_MARKER}\n    <link rel="stylesheet" href="${href}" />`,
  );
}
