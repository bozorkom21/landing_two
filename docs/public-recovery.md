# Public landing recovery — evidence, source and remaining gaps

Source: public production landing at https://sophienavarrett.online/ (no access/payment interaction). Source maps were not found. The project is not verified to be React/Vite; the observed production files are HTML/CSS/classic JS.

## Evidence

- Public reference inventory: run 52132378901. Desktop 1440×900, tablet 768×1024, mobile 390×844. One landing route, seven anchor destinations, eleven public structural sections.
- CSS and static layout extraction: run 52132659063. The recovered stylesheet is 33029 characters after PostCSS parsing and filtering. It includes actual public style declarations and animation keyframes, not guessed timing. Static structural metadata is stored as tag/class/ID/word-length data; no original course text or private access data.
- 29 unique same-origin public media paths observed (limited to media surfaced in the inspected DOM; not a claim of exhaustive asset coverage). Manifest: src/features/recovered/data/asset-inventory.json. No binary media published. Permission for reuse was not independently established. approved-media.json is empty; media surfaces visibly state that originals are not imported.
- Original CSS: src/styles/recovered-reference.css. Original production styles remain separate from inferred React adaptation rules.
- The React landing is decomposed by observed sections and uses original class names. The static HTML element map is saved as evidence. The new text, inaccessible purchase UI, color swatch cycle, sample tab contents, and some JavaScript event/scroll choreography are explicitly inferred or placeholders. Original content.js/prompts.js are not transcribed; no protected content or access bypass.
- Original CSS keyframes include hero word animation, 3-second card deal, tag pop, pricing card entry, CTA sheen and dock transitions. Original application JavaScript is not yet recovered line-for-line. React implementation matches observed public features where possible, not an exact behavioral transcription.
- Original assets, text, precise visual geometry, and complete motion parity remain blockers to pixel equality. The recovered UI is a development preview, not ready to deploy as a replica.

## Mapping

| Production module | New destination |
| --- | --- |
| index.html | public-layout.json and components by section |
| style.css | styles/recovered-reference.css |
| app.js (observed public behavior) | hero, formats, clips, inside, use-public-motion and dialog |
| media paths | asset-inventory.json and MediaSurface |
| protected content, authentication, payment | deliberately not imported; fail-closed Access |

No additional public routes were discovered in the rendered navigation. This does not prove other unlinked routes do not exist.
