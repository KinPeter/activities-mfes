# AGENTS.md

Microfrontend library: React components packaged as custom elements
(`pk-*` tags), built to a single IIFE bundle (`dist/activities-mfes.js`)
that any host app loads like a plain script.

## Commands

- `npm run dev` — Vite dev harness (`index.html`), the page to develop against.
- `npm run build` — `tsc --noEmit` + `vite build` → `dist/activities-mfes.js`.
- `npm run demo` — builds first, then serves the static host demo on port 5502. Loads `.env` automatically.
- `npm run typecheck`, `npm run lint` (oxlint), `npm run format:check`
  (prettier). There is **no test suite** — the verification combo is
  typecheck + lint + format:check, plus `build` whenever `src/` changed.

## Deployment

- Releases are tag-driven: pushing a `v*` tag (matching the
  `package.json` version) triggers `.github/workflows/release.yml`,
  which builds the bundle and attaches it to a GitHub Release. No npm
  publish — the release asset *is* the artifact.
- Hosts consume it with a tag-pinned script src, e.g.
  `https://github.com/KinPeter/activities-mfes/releases/download/v0.1.0/activities-mfes.js`.
  The asset filename is stable (`activities-mfes.js`); the version
  lives in the tag, so hosts pin an exact version and never upgrade
  implicitly. The IIFE bundles React, so a host needs nothing else —
  just the `context` property and the token in localStorage.

## Ground rules

- Register each element in `src/index.ts` via
  `defineCustomElement('pk-<name>', …)` — see "Element layout & React
  rules" below.
- Both host pages (`index.html`, `demo/index.html`) demonstrate host
  wiring — keep them in sync when an element's inputs change.
- When writing templates, prefer styles the PKCDS CSS already provides.
  Explore the sibling `pkcds` repo (`../pkcds`, dist artifact loaded via `PKCDS_URI`)
  during development. If a new style is not specific to the current
  component, suggest adding it to the PKCDS system instead of keeping it
  here.

## Element layout & React rules

Each element folder (`src/elements/<name>/`) keeps its entry (`index.tsx`)
and the MFE-wide context (`context.ts`) in its root. Everything else goes
into subfolders:

- `components/` — small presentational building blocks. Components shouldn't
  handle logic; logic goes to hooks.
- `hooks/` — all component logic (data fetching, subscriptions, derived
  state). MFE-wide state lives in `context.ts`; everything else stays as
  local state in the component that uses it.
- `utils/` — pure reusable functions and helpers (no React).
- Root `types.ts` / `constants.ts` — shared types/interfaces/constants, but
  only once something is used in more than one place. Single-file items stay
  in that file, unexported.

Style conventions:

- File names mirror their main export: PascalCase for components
  (`StatsCard.tsx`), camelCase for hooks (`useStats.ts`), kebab-case for
  everything else. Named exports only.
- `verbatimModuleSyntax` is on: use `import type` for type-only imports.
- Effects synchronize with external systems (fetch, subscriptions); derive
  values during render instead of computing them in effects.

## Architecture & quirks

- `src/define-custom-element.ts` is the React → custom element bridge, and
  the only place inputs are declared:
  - `attributes`: kebab-case HTML attributes → camelCase props, re-render on
    change. Use for string scalars and trigger values (e.g. `refetch-key`).
  - `properties`: object inputs exposed as DOM property accessors in **both**
    the kebab-case and camelCase spellings, because hosts bind properties
    directly (Angular `[refetch-key]`, React 19, Vue) and would otherwise
    write a dead expando.
- Runtime config reaches the browser as `window.__ENV__` via a generated
  `/env.js`. The key list lives in `PUBLIC_ENV_KEYS` (`public-env.ts`) —
  add new client-safe vars there and to `.env.example`.
- `PKCDS_URI` (design-system stylesheet) is deliberately **not** a runtime
  var: it is resolved at serve time. Local file paths are served over HTTP
  at `/__pkcds.css` via the `<!-- PKCDS_CSS -->` marker in host pages
  (see `pkcds.ts`).
- Host wiring scripts must run **after** element registration (dev page:
  module scripts execute in order; demo page: after the bundle script).
  Setting a property before upgrade stores an expando that the upgrade
  shadows, silently losing the value.
- `demo/server.mjs` imports `public-env.ts`/`pkcds.ts` directly — Node
  strips types natively, so the server needs no build step.
