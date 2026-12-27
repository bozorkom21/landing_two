# landing_two — structural recovery preview

Production discovery succeeded through GitHub Actions. Five original build files were identified; source maps were not found. The home page is now a new Next.js structural preview based on observed HTML IDs and JavaScript feature markers, not an exact reproduction.

See [verified module map](docs/recovered-module-map.md) and [Actions pipeline](docs/github-actions.md). Original content, media, CSS and access behavior are not included.

## Run locally

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

## Recovery

```sh
python3 scripts/discover-production.py
npm run audit:build -- ./recovery-input
```

The discovery workflow produces a structural report and verifies Next.js. Raw source capture is only uploaded as an artifact if the repository is private. Review rights, secrets and protected content before publishing original files. The initial scaffold passed TypeScript, ESLint and next build on GitHub Actions; check the latest run for the current preview.
