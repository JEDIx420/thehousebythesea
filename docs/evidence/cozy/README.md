# Cozy coast — actual gameplay evidence, 29 November 2026

Runtime changes: `b283c17`; complete new real-input tests: `890aa42`. Existing PR7, two inhabited islands, no construction/archipelago expansion. [Scope](../../cozy-checkpoints.md), [world audit](world-audit.json), independent [controls/domain](../../review-cozy-controls.md), [assets/input/visuals](../../review-cozy-state.md), [movement](../../review-cozy-terrain.md).

## Actual before / after

| P1.5 before | Current compact family |
| --- | --- |
| ![Old harbour](before-havenport.png) | ![Current harbour](final/harbour.png) |

![Garden neighbourhood](final/rose-garden.png)
![Southern beach](final/beach-visible-actor.png)
![Raised meadow and readable compact actor](final/beacon-visible-actor.png)

These are actual Phaser browser captures, not concept art. Default1440×900 browser,640×360 logical canvas. Optional visible controls are enabled in the final captures and hidden in normal play. Different camera settling, dialogue/toasts and controls mean the stills are not a pixel-perfect timing comparison. World area comes from sampled collision geometry, not screenshot size.

[17.15-second real controls/departure/fishing with game audio](final/real-controls-music.webm) · [capture details](final/capture.json) · [fishing line and pose](final/fishing-rod.png) · [safe departure](final/safe-departure.png). CDP-composited actual browser20fps with live WebAudio, VP9+Opus; no added soundtrack. Final default bundle `index-Cqrkjwan.js`;554 reproducible frames. Capture1/1PASS1.9min; errors[].

The coordinator additionally used the visible browser controls through CUA: heldRight onto the pier, clickedE toboard, heldLeft1s thenForward6s and visibly sailed clear. This tested the old failure through the ordinary UI, without teleporting or writing game state.

## Gameplay / regressions

- [73 unit tests](unit-tests.log), [exact asset regeneration](asset-check.log), [music hashes/provenance](music-check.log): PASS.
- [Full22-case regression](regression.log): PASS22/22 in17.4min, final exit0. Includes all original19 cases plus departure mistakes at both docks, pointer/focus release and the new full optional-activity voyage.
- [New optional journey](activities/result.json): three jobs complete, wallet310,8-entry notebook system, Mira reflection, exact save/reload and zero page errors. Its initial focused run passed2/2 in6.5min; the complete22-case run repeated it in6.5min with matching554-frame captures under [activities](activities/), all3errands complete,7of8sitesvisited and exact reload to the latestCqrkjwan bundle.
- [Original voyage checkpoints](voyage/gameplay-metrics.json): retains original parcel/fish/outing/home/save195-coin route separately from new jobs.
- [Nested static build](nested-build.log) and [nested browser tests](nested-tests.log): eight cases PASS1min against the final nested build `index-BI4ZDbSO.js` (cache upgrade, native menus/settings/picking/layout, write failure, protected/future/corrupt saves, explicit original-save COPY).
- [World audit log](world-audit.log) / [annotated map](district-map.svg): current usable area H26364.4375/S14422.875 logical square units; +29.94%/+32.33% vs immutableP1.5 a5f8569, radius0.7/cell0.25. Sampled painted routes0blocked. Original target/dock coordinates and raised24/28px surfaces preserved.

Historical/intermediate evidence is explicit: `after-havenport.png` is the first549-frame integration sample. [world-playtest](world-playtest/) is the environment implementer's own3.3min actual walk/sail exploration with the549-frameDnhdj808 build, six districts, elevations24/28, unchanged25wallet and errors[]. It exposed compact-actor bench occlusion, which was fixed and independently closed using the final554-frame images above. Author verification is not independent approval of their own art. The full regression began on554-frameJKrWxezD; the final Cqrkjwan delta only attaches the fishing line to its actual direction/pose, verified in native capture and the hosted runtime checks.

## Reproduce

```
npm ci --ignore-scripts
npm run assets:check
npm run music:check
npm run typecheck
npm test
npm run build
npm run test:e2e
```

To avoid overwriting retained images, set `PIXEL_EVIDENCE_DIR` and `PIXEL_COZY_EVIDENCE_DIR` to an ignored folder when running tests. `PIXEL_TEST_BASE_URL` runs against a served nested build/public Pages. Native capture: `npx playwright test --config=tools/capture-cozy.config.ts`; independent author route: `npx playwright test --config=tools/review-cozy.config.ts`. Both require the local4190preview unless overridden. Temporary capture instrumentation records output only; gameplay exposes cloned read-only snapshots/metrics and no teleport/reward hooks.

[PR7 hosted checks](https://github.com/JEDIx420/thehousebythesea/pull/7/checks) gate Pages deployment. Final hosted/public verification is recorded on the PR review without requiring a change to runtime files. The read-only `verify-http.mjs` utility compares all10JS/CSS/art/metadata/audio/notices resources to the locally reviewed nested artifact. Browser measurements are raw rolling render-callback intervals, overlapping windows and not a universal FPS benchmark. Chrome tested; Firefox/Safari and full touch-only play remain unverified. Listening, visual charm and game feel remain the creator's judgement.

## Hosted CI correction after f591e4c

Both final Linux runs at f591e4c completed21/22: the fixed canvas click atCSS(350,350) in the older native-menu/layout regression was intercepted by the legitimate Ellis interaction button at1024×720. Both full gameplay routes passed (newjobs310/Mira/save and original195route); deployment correctly skipped. [Exact retained failure](ci-fixed-pixel-failure.log). This was a test coordinate collision; no application pointer event or geometry was disabled.

The regression now selects an exposed canvas point using actual DOM hit-testing and a24px margin from visible controls, asserts that such a point exists, then makes a normal click. Finite surface picking and all subsequent board/dock/recovery checks remain. No force click, hidden UI, timeout increase or runtime change. Independently reviewed in review-cozy-controls.md; [three focused repetitions PASS19s](picking-fix.log) against the final nested build. Full hosted checks rerun on the correction commit; final result/public verification belongs in the PR review.
