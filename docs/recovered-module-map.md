# Production discovery — verified evidence and structural migration

GitHub Actions runs:
- https://github.com/bozorkom21/landing_two/actions/runs/52126484536
- https://github.com/bozorkom21/landing_two/actions/runs/52126686618
- https://github.com/bozorkom21/landing_two/actions/runs/52126892921

The third run fetched 3 scripts, one stylesheet and HTML. 10 requests, zero valid maps and zero embedded sources. No React, Vite, dynamic imports or fetch markers were found by the limited app.js heuristic. These are not proofs of absence. The current site appears to be conventional HTML/CSS/JS.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| index.html | 8815 | 9a0f0e5db0d9378d1760ad3c4c66a830a141e232b259c67deb202cd1ce4c0193 |
| app.js | 14436 | e0dbe3d42a437e2df134b0d8b1034c8b9115f199fdbfd5b471e3d64bf666b764 |
| content.js | 32155 | 6bdc8ae1e8c02997891faff27de6012eb36f6d861565432f49055436d4e7bc3c |
| prompts.js | 40059 | 45b6aa768e8141a63c3a10932d044c565c2ab71d38977e32529e67e18ae6a172 |
| style.css | 33889 | 00fe8da5267986f044d0052495a528a41d91cb08d6e3c20e5235e8df3cede1a9 |

HTML at root was also retrieved (9182 bytes during the second run). Responses can differ by path or time. The original document has 11 sections. Observed IDs include top, proof, cast, formats, clips, inside, ways, cost, earn, faq, unlock, dock, prev and next. Original ordering and exact semantics remain unverified. CSS has 22 media queries and 9 keyframe rules. app.js contains markers for localStorage, IntersectionObserver, clipboard, and showModal.

## Proposed mappings (all newly implemented, not original source transcription)

- index.html -> src/app/page.tsx, layout and feature sections.
- app.js -> format-gallery.tsx, preview-dialog.tsx, use-preview-progress.ts, use-scroll-reveal.ts, clipboard.ts.
- content.js / prompts.js -> data.ts, types.ts with newly authored neutral samples only.
- style.css -> globals.css with neutral replacement styles.
- #unlock -> same fragment and a fail-closed access placeholder; no credentials or payment behavior inferred.
- No verified original API contract, React Router or lazy-loading behavior; none invented.

The public repository intentionally contains only structural metadata and new implementation, not raw production code or protected course material. Raw captures are retained only by the private-repository artifact option. The original source text, original styling, assets, exact UI behavior and authorization integration remain unverified. Do not deploy the draft as a replica or treat it as production-ready. The old recovery notice is retained for historical comparison but no longer used by the home route.
