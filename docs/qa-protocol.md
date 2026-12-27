# Visual, motion and performance QA

The Chromium workflow covers desktop 1440×900, tablet 768×1024 and mobile 390×844. It compares original and preview viewport frames at scroll 0, 600 and 1200 pixels. The changed-pixel metric counts pixels whose mean absolute RGB delta is over 12; it is not a perceptual similarity score. Original screenshots are kept in process memory only. Preview screenshots and metrics are uploaded.

The automated preview checks cover 11 sections, seven hero and gallery cards, horizontal overflow, dialog open/close, card selection, next/previous clip, swatch, tabs, FAQ, scroll progress, dock and reduced-motion accessibility. These assert the newly implemented public behavior, not exact parity with original application JavaScript.

Frame sampling records mean FPS and p95 frame interval during the same 1.8-second programmatic scroll in headless Chromium. It is not a real-device benchmark and cannot guarantee 60 FPS.

Media remains unapproved. The local import tool accepts only inventoried images whose explicit permission record and SHA-256 are supplied. Original video integration, licensed content, authorization and payment remain excluded.