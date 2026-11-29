# Independent cozy movement/departure review

29 November 2026. Three-file batch: `src/player/movement.ts`, `src/player/movement.test.ts`, `tests/browser/departure.spec.ts`. Reviewer implemented the separate world art changes and therefore **does not independently approve their own world implementation**. World geometry was used as supporting contract evidence only. No browser/GPU or production build was run for this review; no movement/test source was edited.

**READY on reviewed source and CPU tests; actual browser departure result pending owner evidence. No actionable defect found in this batch.**

- Boat dt is bounded to0.15s and substepped at <=0.025s; incoming finite speed is clamped, forward/reverse inputs are bounded and braking crosses zero smoothly. Each attempted rotation and translation still passes the full shared hull predicate; assistance does not bypass shore/pier collision.
- Alignment assistance applies only with throttle near either authored berth and while the surrounding full-turn sampled envelope remains constrained. It bounds rotation toward a north/south lane and then restores held steering when turning space clears. The same logic supports negative speed. This is a local departure aid rather than teleportation or unconditional ignored rudder. Actual feel and HUD explanation remain browser/creator checks.
- Reverse is slower than forward and undocks by absolute velocity. Existing reachableDock uses absolute speed, so high reverse speed is not accepted as a slow docking state. Boarding/landing geometry and walking substeps remain shared with authored world collision.
- Unit coverage includes accidental initial rudder, held throttle/rudder at20/60/120Hz, full-hull clearance each step, braking/reverse at both piers, backing from shore, normalization, rewards preserved through recovery, actual building footprints and painted-route centres. The building test now locates an actual solid landmark instead of relying on a renamed hut fixture; it still asserts collision at that footprint's interior. No collision assertion was weakened to accept new art.
- Browser test uses actual held keys, releases throttle/rudder in finally, walks to the berth, waits for gangway completion, departs/reverses/recovers, then sails to the second island through the continuous route without seeded saves. Wallet/error assertions guard unintended gameplay side effects. Reading the test does not establish that it passed.

Independent execution:

```sh
npx vitest run src/player/movement.test.ts
```

Result: **1 file /10 tests PASS**, approximately0.86s on the local environment. No browser test execution by this reviewer. Separate source/world audit notes and sampled-route evidence are in `docs/cozy-world-notes.md`; they are author validation, not an independent world-art signoff. Await the owner's actual new atlas/game screenshots for the visual review and preserve creator approval boundary.

## Author browser traversal and actual composition evidence

Executed the separate temporary `tools/review-cozy.spec.ts` against actual production `http://localhost:4190/thehousebythesea/` after coordinator cleared light browser use. Configuration in `/tmp/house-cozy-review.config.mjs` disables video/trace to avoid heavy contention with the full suite. Command:

```sh
npx playwright test --config=/tmp/house-cozy-review.config.mjs
```

**PASS: 1 real-input exploration test, 3.3 minutes**, bundle `index-Dnhdj808.js`, errors `[]`. This is author validation of the world I implemented, **not independent approval of my own artwork**. Coordinator will independently inspect the resulting actual images.

Route: Begin/skip memory → real-key A* walking to rose garden → new south beach → woodland return → raised lighthouse meadow → existing recovery shortcut to dock → walk/board → continuous actual sailing to Saltglass → dock → new western pool walk → climb to raised shell arch. No seeded saves, teleportation or gameplay-state mutation. Wallet stays25 and delivery remains available; this test does not claim the new errands/dialogue or full First Voyage rewards pass. The A* test driver samples shared walkable/canStep edges at0.4 units, smooths only valid segments and issues actual held keys through the existing walker; it never writes a checkpoint. Its rounded start can be conservative near corners but does not bypass runtime collision.

Artifacts: `docs/evidence/cozy/world-playtest/{rose-garden,south-beach,woodland,raised-beacon,saltglass-west-pools,raised-shell-cliff}.png`, `checkpoints.json`, `result.json`. Actual sampled heights24px/28px confirm upper destinations; shade/top/route layering is visible in the images. Raw callback p50≈16.7ms and p95≈16.8–18.4ms were recorded during shared-machine load; this is incidental observation, not a controlled performance benchmark.

**P2 author visual finding — old large bench hides the smaller avatar.** At `raised-beacon.png`, most of the new26px Rowan is behind the old full-size bench back; `south-beach.png` similarly hides the body. The routes/interaction remain functional but the new character scale makes the previous bench staging inappropriate. Coordinator was notified to resize the bench geometry around the existing foot anchor, apply appropriate foreground fading, or move noninteractive scenery clear of scenic target staging. Do not claim this closed merely because the route test passes. Nearby foliage fading is working at the western pools; the arch upper-plane avatar is clear. Any bench art/staging fix needs a final actual capture.

Subjective audio quality/listening, human gameplay feel and the full new-activity route are not claimed here. Continue creator-gated two-island refinement only; no later islands/Stage2.

## Bench finding closure — coordinator evidence, independently checked by state reviewer

The coordinator added benches to foreground covers and checks the smaller actor's body atfootY−18. Final554-frame `docs/evidence/cozy/final/beacon-visible-actor.png` and `beach-visible-actor.png` visibly show Rowan's torso/legs through the faded bench. The separate state reviewer independently opened these final images and closed this condition in [review-cozy-state.md](review-cozy-state.md). This is closure by a different visual reviewer, not the environment author's approval of their own fix. The actor is35–38px high; earlier wording26px in this author note incorrectly used the childhood sprite's size.

Reviewed production source is committed in b283c17, complete added real-input tests in890aa42. Later documentation/evidence commits do not change those gameplay bytes.
