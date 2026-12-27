# Production recovery evidence and migration plan

## Verified observations

- Supplied URL: https://sophienavarrett.online/#unlock. The fragment is not an HTTP path; its meaning has not been verified.
- Web reader failed to retrieve /, /index.html and the www hostname.
- curl in the execution environment returned error 6 (could not resolve host).
- Public web search did not yield a build asset; archive CDX could not be accessed. These failures do not establish that the website or source maps no longer exist.
- Node 22.16.0 and npm 10.9.2 are available; npm registry lookup failed with EAI_AGAIN.
- Destination repository was empty, public and writable.

## Module map

| Production item | Destination | Confidence |
| --- | --- | --- |
| URL / | src/app/page.tsx | URL supplied; original UI unknown |
| #unlock | Unassigned | Fragment supplied; anchor, state, or router semantics unknown |
| HTML entry | src/app/layout.tsx | Proposed only |
| JS entry and lazy chunks | src/features/*, src/components/* | Not retrieved |
| Hooks and state | src/hooks/* | Not retrieved |
| Helpers | src/lib/* | Not retrieved |
| API clients | src/services/* | Not retrieved |
| CSS / fonts / assets | src/app/globals.css, public/* | Original files not retrieved |

The supplied React/Vite and lazy-chunk description remains user-reported, not independently confirmed. The placeholder files are new code, not transcription.

## Recovery order

1. Obtain the authorized original HTML and publicly served JS/CSS/chunks, response headers and source maps; include lazy-loaded files seen during normal site navigation. Remove credentials and personal data from exports.
2. Run the local audit tool. Inspect sourceMappingURL references, adjacent .map files, inline data maps, and sourcesContent. Review extracted sources before publication.
3. Classify app code versus dependencies, trace imports and dynamic imports, establish routes and data contracts, then compare against original runtime. Maps without sourcesContent may only reveal names and offsets.
4. Restore components, feature modules, hooks, services, helpers, and styles. Keep exact verified contracts; label inferred implementations. Preserve URL fragments until their semantics are confirmed.
5. Migrate to App Router incrementally. Preserve client-only components and any verified existing router until parity is established. Do not invent API routes, credentials, or bypass access controls.
6. Install dependencies, commit package-lock.json, run typecheck/lint/build, and compare responsive layouts and interactions against original.

Reference: https://nextjs.org/docs/app/guides/migrating/from-vite

## Validation status

- Next.js scaffold manually authored; not generated via create-next-app.
- No dependency installation, compilation, browser parity test, or original source recovery verified.
- No original API service, hook, router, animation or unlock feature was added.
