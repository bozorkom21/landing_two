# landing_two — production recovery

**Status: scaffold only; production artifacts unavailable.** No original application code has been recovered.

Source: https://sophienavarrett.online/#unlock

## Run

Requires Node.js 22+ and npm access.

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

The home page is an explicit recovery placeholder. It does not implement the original site's appearance or unlock flow.

## Audit a local production export

Place authorized build files in `recovery-input/` (not committed), including HTML, JS, CSS, and .map files.

```sh
npm run audit:build -- ./recovery-input
```

The offline tool inventories local chunks, reads external and inline source maps when available, and extracts embedded sources into `recovery-output/`. Both directories are ignored by Git. Review for secrets, personal data, and licensing before manually transferring sources to the public repo. It does not execute the downloaded bundles.

See [recovery report](docs/recovery.md). This scaffold was authored manually because the npm registry was inaccessible; create-next-app and next build were not run. Versions use npm latest tags until the first successful installation creates a lockfile.
