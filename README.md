# landing_two — Next.js public landing recovery

This is a development reconstruction of the public landing page structure, not an exact replica. The original CSS and public structural metadata were retrieved by GitHub Actions, and the public behavior trace verifies the seven-card hero, seven format previews, eight-clip stage, tabs, FAQ and scroll interface. Source maps were not found.

## Run

Node.js 22+, npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run build
```

Use `npm install` until the dependency lockfile workflow has successfully committed package-lock.json.

## Source and validation

- [Public recovery evidence](docs/public-recovery.md)
- [Visual and motion QA protocol](docs/qa-protocol.md)
- [Reference metrics](docs/reference-metrics.md)
- [Recovery pipeline](docs/github-actions.md)

The public stylesheet is in `src/styles/recovered-reference.css`; inferred adaptation is separate. React components are under `src/features/recovered`.

No original paid content, credentials, authorization or purchase integration is included. Original media is not committed. The manifest records 43 observed public image/video paths; files require an explicit permission record and matching hash before local import.

```sh
node scripts/import-approved-media.mjs ./authorized-media ./approval.json
```

The preview labels missing resources. Pixel Perfect and complete Motion Perfect are not yet achieved.
