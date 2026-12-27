# GitHub Actions recovery pipeline

Workflow: Production recovery and Next.js checks.

The discovery job uses a bounded, same-origin HTTPS crawler for the supplied public origin. It follows ordinary static script/link references, JavaScript chunk string references, map headers, sourceMappingURL, inline maps and adjacent .map names. It does not execute site scripts, use credentials, access protected routes or follow external origins. Dynamic URLs, query-string assets, browser-only navigation and CDN-hosted resources may be missed. A failed lookup does not establish absence of a map.

The public report records URLs, status, hashes and map counts; raw source captures and extracted code are only preserved as Actions artifacts if the repository is private. Review recovered source for secrets and licensing before publishing. No raw production files are committed automatically.

The independent build job installs dependencies, checks TypeScript and ESLint, runs next build and uploads the resolved package lock when successful. This validates the recovery scaffold only, not parity with the original site.

The workflow runs on relevant pushes to main and manual workflow_dispatch. No scheduled polling or automatic modification of main is configured.
