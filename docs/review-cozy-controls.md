# Boat handling implementation and independent domain review

29 November 2026. Current creator-authorized quality/checkpoint work on the two existing islands. No commit or push by this agent. Implementation ownership is limited to movement/controller tests and a separate departure browser regression; domain/UI source was reviewed independently, not edited.

## Implemented boat handling

`moveVessel` keeps its existing parameters and saved BoatCheckpoint shape. Signed transient speed now supports S braking into a slow reverse: ahead maximum7.6, astern maximum2, opposite-throttle braking6, reverse acceleration1.8, passive drag1.15. Hull collision and25ms physical substeps remain. Docked metadata clears on movement in either direction.

A local departure assist recognizes the bounded narrow channel near either authored berth. Under propulsion it smoothly aligns the hull with the closest north/south pier axis, through the same candidate-hull collision checks; once full-hull turning room exists, the player's held rudder resumes. No position snapping, land penetration, automatic reward or save change. Returned `assisted` boolean is optional feedback data for Scene; no caller argument changes. This repairs initial A/D then W and simultaneous W+A/D without requiring a player to know a prescribed perfect departure sequence. S remains a practical escape from an ordinary shore collision.

Four new CPU regressions cover both docks, initial left/right rudder, combined throttle/rudder at20/60/120Hz, braking/reversing and backing off actual shore contact. Every simulated frame asserts the full hull remains clear. The existing building-collision fixture now selects a real authored building footprint rather than a removed `hut` kind; it still verifies solid interior. Existing painted-lane assertions were not relaxed: a concurrent new path8 collision was reported to terrain owner and corrected there before the suite passed.

Validation: **movement10/10 passed**, global **typecheck passed**. Added `tests/browser/departure.spec.ts`: fresh real Havenport boarding, both accidental rudder styles and reverse, actual sailing to Saltglass, then its departure cases; no seeded saves, state mutation or teleport. Browser case is authored and discoverable but not run by this agent; coordinator owns integration/build/browser execution. Independent review of this controller is assigned to another agent, not claimed here.

## Independent domain batch

Reviewed `src/state/game.ts`, `game.test.ts`, `src/data/content.ts`, `src/game/dialogue.ts`, `src/ui/view.ts`. One cross-callee integration defect found:

**P1 — Rowan-only scenic conversation crashes in portrait view.** New `scenic-*` conversations all create only Rowan beats. Existing DialogueView.render unconditionally dereferences `d.beats.find(nonRowan)!.speakerId` when Rowan speaks, even if the exchange flag is false. The find returns undefined, so opening the new beacon/tide/quiet-view interactions throws instead of displaying text, blocking the optional errands. Fix counterpart creation to tolerate a single speaker and add an actual Rowan-only scenic interaction regression. Root and domain owner notified; no callee implementation edit by this reviewer.

Passing contracts: original delivery120, fish18/32, initial25, home target500 and original outing flags remain unchanged. New optional errands have independent stable IDs, available→active→complete gating and idempotent payouts; market order consumes exactly one sardine and one bream while ordinary selling remains unchanged. Tide survey counts the two relevant sites only after accepting the notebook; merely having prior sightings does not pre-complete the survey. Mira reflection requires the completed outing and both quiet views, grants no money and preserves her independent choices.

Optional versioned cozy progress is defaulted only when omitted; malformed present data is rejected, including invalid version/status, duplicate/unknown scenic IDs and a survey inconsistent with recorded sights. Domain actions remain plain deterministic state transitions. The optional UI journal reports jobs/sightings separately and retains save/recovery/credits/audio controls. Sailing help now honestly describes S as brake/reverse.

Independent CPU query confirmed all8 scenic site coordinates stand on the correct authored island and are radius-walkable; every scenic conversation's speakers are `[rowan,rowan]`, confirming the P1 trigger rather than a hypothetical unsupported input. **Domain test execution33/33 passed** across existing game tests and cozy regressions; this does not disprove the missing rendered single-speaker case. Browser/scene integration remains the next gate.

## P1 single-speaker correction re-review

Root fixed counterpart lookup with an optional non-Rowan speaker fallback. For the actual scenic `[rowan,rowan]` case, no undefined property is dereferenced, exchange remains false, and the single active Rowan portrait renders in the left slot. Existing two-speaker selection remains unchanged. **P1 closed at source level**, with actual scenic browser regression still the coordinator's execution gate.

Final owned-file checks: movement+locomotion **14/14 tests passed**; typecheck passed; Playwright discovers20tests/6files including the new departure case; targeted diff whitespace check passed. No browser execution, commit or push by this agent in this implementation turn.

## Independent root integration batch

Reviewed five files: `VoyageScene.ts`, `persistence.ts`, `dialogue-view.ts`, `tests/browser/cozy.spec.ts`, `explore-input.ts`. No implementation edits/GPU. Playwright discovery passes22cases/7files.

One **P2 coverage defect**: after the completed tide errand's menu is reopened, the cozy browser case immediately checks that the payout choice has count0. Choices only appear on the final dialogue beat, so this can pass before the menu reaches its choices even if the payout button would wrongly return. Advance with the existing choices helper before asserting absence, then assert wallet310 remains unchanged. This is not evidence of a duplicate payout in the reducer; pure idempotency already passes. Root notified.

Other inspected integration contracts pass at source level. `work-*` actions map to the correct `cozy-*` conversations and check actual visible NPC proximity, same island and walking mode. Acceptance/hand-in callbacks recheck NPC proximity; beacon completion delegates to its authoritative scenic-distance reducer gate. Reflection similarly requires proximity to Mira and the domain's completed outing/sight gates. Scenic target actions record the correct ID; home and arch retain their previous presentations while recording their new scenic aliases. S reverse passes signed speed unchanged; fishing/dock limits use absolute speed, reverse wake changes side, recovery clears transient gangway/speed/foot velocity.

Persistence validates/defaults the optional cozy extension before returning a detached canonical snapshot. Missing old extension upgrades to defaults, while malformed present progress is protected. Existing world/legacy migration paths remain separate. The solo-Rowan fallback correctly avoids the earlier undefined counterpart without changing real two-speaker layout.

Exploration helper plans only valid sampled foot edges with the production world predicate, then follows them using actual walking keys. It neither mutates state nor bypasses collision. A planner cannot establish actual gameplay by itself; the new browser case actually walks the route, catches both fish, consumes the order, hands in the parcel and tide marks, returns with Mira, shares views, then saves/reloads exact state. Expected wallet progression70→130→250→310 reflects the documented45/60/120/60 rewards without changing the original economy. The prior First Voyage case remains separately discoverable. Browser outcomes are pending the rebuilt matching scene; do not report old-build concurrent runs as proof of this source.

Reviewed hashes:
```
a24a64651fdef01a7c5c7e30be0297dc0f1c7afa024a6927defe5716f28237bc  src/scenes/VoyageScene.ts
5b26cb2e999d54feb985a249b23dcb72a5ed9731d3e0998ae8779b735f46b7fc  src/state/persistence.ts
d69f99a0110b9ff09f021fc43a2cabf5f8687fc6f7f5a1689db63e110f515214  src/ui/dialogue-view.ts
4277f24db9de7fd10d20de5ea4b8fff57d80544fe5886c2d6a683825ca7907e2  tests/browser/cozy.spec.ts
afdc30669a9a1fb22c2e43df28e156174b113c8dea4236e5a6aea524365406ec  tests/browser/explore-input.ts
```

Independent controller reviewer (`state` agent) reported no concrete P0/P1/P2 in movement.ts/tests: signed reverse, collision-checked candidate heading/position, bounded berth alignment and restored rudder reviewed; independently reran10movement tests passing. Browser handling remains coordinator proof, not replaced by self-review.

## UI replay proof and workflow re-review

P2 test-coverage finding **closed**: cozy browser case now advances the reopened tide dialogue with `choices(page)`, asserts wallet310 unchanged, then checks payout choice absence. It therefore observes the real completed menu rather than an intermediate typing beat. The import and assertions match the helper contract.

Workflow delta source review **PASS, no assertion weakening**. Verify job ceiling changes20→35minutes to accommodate the newly added long actual-input exploration journey alongside the existing voyage/resilience cases. This is a finite aggregate job budget, not a skipped assertion, faster game clock, enlarged arrival radius or changed per-test expectation. Hosted timing/success still requires actual run evidence and is not inferred from this increase. The evidence upload remains `if: always()` and now includes the new default `test-results/cozy-activities/` folder as well as checkpoints and HTML report. Verify failure still prevents Pages packaging/deployment through the normal success/needs dependency; deployment permissions/branch restriction/pinned actions remain unchanged.

Final scene/browser readiness remains pending coordinator results for fingerprinted build `Cqrkjwan`; older concurrent debug builds must remain labeled separately. No GPU or game edits during this review.

## Immutable implementation record

Production source reviewed above is committed as b283c17; complete new browser tests as890aa42 (previous baselinea5f8569). Final native default gamebundleCqrkjwan, nestedBI4ZDbSO, assets554. Source/image readiness is distinct from final release check status; full regression and hosted/public verification are recorded in the evidence index/PRchecks. Documentation/evidence follow-ups preserve the same game bytes.

## Hosted picking fixture correction

Final evidence head f591e4c completed **21/22 browser cases** on both hosted runs: push46258016460 (23.6min) and PR46258022862 (21.7min), with73units passing. Both failed the same resilience canvas-click fixture: the legitimate contextual Ellis button intercepted the fixed CSS point350,350 until the90s test limit. Downloaded PR failure PNG independently confirms that precise overlap; it is not a frozen game or boat-control failure. Artifacts retain10original-voyage PNGs,8cozy PNGs and metrics; original wallet195 and cozy wallet310/all3jobs/reflection/errors[] are present. These runs remain FAILED, not relabeled as passing because most cases succeeded.

Independent source review of the test-only correction **PASS**: it selects among five candidate canvas-relative CSS points only when actual DOM hit-testing returns the canvas and visible UI control rectangles have a24px clearance margin. It requires an exposed point, then uses a normal Playwright canvas click; no force click, hidden UI, direct pointer handler, altered game state or timeout increase. Existing finite logical picking, boarding/recovery and remaining assertions stay unchanged. Candidate selection matches the test's intended unobstructed world-picking operation rather than asserting an obsolete arbitrary pixel remains uncovered. Focused repeat results and fresh complete22-case hosted success remain execution gates. Runtime/assets are unchanged by this correction.
