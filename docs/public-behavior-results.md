# Verified public behavior

Reference runs 52133632970 and 52133960106 (normal public controls only).

- All seven hero cards open a native dialog with the corresponding public MP4. The original deck arrangement is preserved in the new implementation; selection reordering from the initial mock was removed.
- Each format card starts its corresponding public hover video on pointer entry; click removes it, without opening a dialog. The new implementation mounts media only on hover/focus and removes it on click/leave.
- The stage cycles eight public clips. Previous reverses the first observed Next step. Swatch opens the current video in the modal; the earlier color-toggle mock was wrong and was removed.
- Folder has two tab controls; selection switches. FAQ contains six entries and expands on click.
- Video paths are recorded in public-video-catalog.json; original files are not published. Playback components activate only after approved import. Clip background colors are sampled values; except first two, sampled during transitions, not claimed exact.
- Pixel diff in run 52133462407 before these corrections: desktop 41.216%, tablet 22.196%, mobile 35.095% at scroll 0; across all nine frames 22.196–56.256%. All preview interactions passed then, but the swatch assertion tested an incorrect inferred behavior. Updated QA checks observed behavior instead.
- Headless scroll sample for all three preview viewports: mean 60.0 FPS, p95 16.7 ms, no frames over 33.4 ms in a 1.8 second sample. This is not a real-device performance guarantee.
- Measured geometry is used to reserve space for original missing content. The words, examples, assets, original gated content and exact JavaScript implementation remain unavailable or not authorized for publication. Do not confuse structural parity with pixel parity.
