# Coastal days — independent root art/input review

Reviewer authored the separate optional livelihood/state/content work; this document reviews only the coordinator's changes, not that own implementation. Batches: three asset files (`assets/source/sprites.mjs`, `tools/generate-assets.mjs`, `tools/check-assets.mjs`), then optional controls + their scene integration (`src/ui/play-controls.ts`, relevant `VoyageScene` hooks). No edits to reviewed implementation, no browser/GPU run or build.

## Asset batch

Independently `npm run assets:check` PASS549frames. Inspected generated contact sheets and source: compact adult silhouettes retain palette/outfits/identities, four facings, twelve distinct gait poses, four idle poses, anchored seated/fishing recipes. Frame size48×72/foot anchor24,64 is stable; opaque adult idle feet end63. New checker derives compact top bounds24..36 and enforces continuous body rows to63 rather than keeping the obsolete tall-body requirement; this is legitimate geometry adaptation, not dropping anatomy checks. Added houses use known footprint/anchor families, and butterfly symmetric return frames are intentional effect cycles. In-engine composition/identity recognition and motion are still browser/creator gates.

**P2 OPEN:** prologue `young-rowan` remains the previous tall recipe, opaque height37px (top7..bottom43) versus new adult35px (top29..bottom63). At shared pixel scale the child is taller than the adult, with the old body proportions. Bring memory-child art into the compact family at a smaller stature; preserve its foot anchor/narrative position.

## Optional visible controls batch

Scene merges visible-pad held keys with ordinary keyboard input, hides/clears controls during modal pause, clears on blur/fishing/cancel/recovery, disposes window listeners, and routes E/F through normal context actions. No teleport, reward/debug state mutation or alternate collision path introduced. Pointer ownership handles multiple pointer IDs per shared direction.

**P2 OPEN — keyboard focus change can latch movement.** Space/Enter keydown stores the focused direction, but keyup removes `event.target.dataset.key`. If Tab moves focus before release, keyup targets a different button and leaves the old key held. Independently CPU-reproduced using the compiled class and a minimal DOM fixture: Space-down on Up, keyup on Right leaves keys `['w']`. Track activation-key ownership/window keyup or clear on focusout; include lost-pointer-capture cleanup. Modal/blur clearing does not cover focus moving among ordinary controls. Need a real keyboard focus/hold/release regression before optional-pad readiness.

Assistive activation and mixed pointer/keyboard ownership should remain consistent; do not fix stuck input with a movement timeout that breaks intentional held control. Actual pointer capture, focus transfer, pause/fishing transitions and release during modal opening remain NOT TESTED in browser by reviewer. No P0/P1 found in these reviewed root changes; both P2s reported directly for correction before signoff.

## Corrective source/CPU follow-up

Both reported P2 source issues are CLOSED: controls clear on focusout and release on lostpointercapture; independently repeated Space-Up/focusout/keyup-Right CPU sequence now leaves an empty held-key set. Memory-child recipe is compact and smaller than adults: independently measured opaque top18..foot43 =26px, preserving anchor16,43 versus adult35px. Actual browser regression is coordinator-owned and pending at this write.

Artifact reproducibility not yet closed: immediately following source correction, independent assets:check correctly reported deterministic atlas mismatch because the old generated atlas had not been rebuilt. Reviewer did not regenerate implementation assets. Await coordinator generation, then repeat read-only exact-byte check before final asset signoff.

## Additional controls-owned boat batch — two files

At controls owner's request independently reviewed `src/player/movement.ts` and `movement.test.ts` signed-speed/reverse/departure-assist delta. No concrete defect found: throttle/rudder remain bounded, reverse speed capped2, S brakes forward motion before backing, every candidate rotation/position still passes canonical hull clearance, assist is limited to narrow pier region and releases steering when16heading samples have turning clearance. No collision bypass or checkpoint/economy change introduced. Independently10movement tests PASS: both islands,20/30/60/120Hz cases, mistaken initial rudder, held turn/throttle, braking and backing off shoreline. This source/unit PASS is not subjective handling/browser proof; actual pier/nearshore driving remains the coordinator's gameplay gate. No implementation edits by reviewer.

## Generated-asset and actual harbour-image follow-up — PASS

After coordinator regeneration, independent assets:check PASS549 exact-byte frames. Previous stale-generated-atlas observation CLOSED; smaller26px memory child now belongs to the compact actor family while retaining its anchor. No reviewer regeneration/implementation edits.

Independently opened actual `docs/evidence/cozy/before-havenport.png` and `after-havenport.png`. After retains the established warm palette, water/coast, pier/boat anchoring and legible named neighbours while compact sprites leave more visible walking room. Clothing/hair identities remain coherent with portraits; no detached body/feet apparent in the supplied frame. New shore-side sail loft has a distinct roof/door silhouette rather than another repeated box. Optional visible controls sit away from Rowan at lower left and the Ellis prompt remains off the actor. No blocking visual defect found in this harbour comparison. The before frame includes an arrival toast and after does not, and after enables optional controls, so this is not a pixel-identical camera/UI A/B performance measurement. It is a composition/art review only; walking animations, new districts, interaction routes and actual multi-input release still require browser evidence. Character charm/scale preference remains creator judgement.

## Final foliage/decor batch — source PASS554, actual corrected frames pending

Reviewed new `coastalTree(species,frame)` in sprites, generator registration and runtime species/decor selection (three coherent files). Independent assets:check PASS554 after rebuild. Pine tiers and flowering canopies add authored silhouettes while preserving96×128 frame/48,114 ground anchor, deterministic palette/highlight/shadow, existing tree coordinates/collision and cover membership. Driftwood uses original local64×80 prop art at three noncolliding beach points, avoiding a navigation expansion. Species selection is deterministic and reduced decorative motion remains controlled by visual clock. No source blocker found in this final foliage delta; actual final district frames still required because earlier549-frame images cannot prove new554 art.

Bench is now included among foreground covers, checking compact-body point at footY−18; this should preserve actor visibility at the raised beacon, but source-only is not a corrected screenshot.

**Runtime attachment P2 reported:** fishing source rodtip is at footX±16 (w/n left; e/s right) and footY−29−frame, while scene fishing line still begins footX+5/footY−28 for every direction. This leaves an11–21logical-pixel horizontal gap between line and rod tip. Use the actual facing/frame rod-tip offset or show an actual matching frame before closure; atlas reproducibility does not establish runtime attachment parity. No reviewer scene edits or browser run.

## Rod-tip source closure and district image review

Rod-tip P2 CLOSED on source: scene now reads actual visible `rowan-<dir>-fish-<pose>` frame and uses authored tip footX±16/footY−29−pose, matching all source directions/two poses. Actual newest-built fishing-frame evidence remains required; earlier builds cannot prove this attachment fix.

Independently inspected all six actual549-build world-playtest images: raised shell cliff, western Saltglass pools, raised beacon, rose garden, south beach and woodland. Shell arch/raised approach reads clearly and actor remains visible; quiet western loop and new home/garden silhouettes extend exploration coherently. Known repeated round-tree appearance and raised-beacon/south-beach bench occlusion are visible in those historical frames; coordinator's554 foliage and bench-cover corrections supersede them in source but require fresh images. No additional blocking image finding. These image inspections are not route execution; the terrain owner's route/height logs supply separate movement proof. No reviewer GPU run or implementation edits.

## Final actual554-frame visual review — PASS / source findings CLOSED

Independently opened coordinator-captured final `beacon-visible-actor.png`, `beach-visible-actor.png`, `fishing-rod.png`, `rose-garden.png` and `harbour.png`, plus `capture.json`. Exact recorded default bundle `index-Cqrkjwan.js`, WebGL/554assets, empty recorded errors. Beacon/beach benches now fade and Rowan's torso/legs are readable, closing the earlier actual-image occlusion condition. Pine, blossom and original round foliage visibly vary silhouettes while keeping the coastal palette, readable paths and building identity. Harbour remains coherent; optional pad sits away from actor. Fishing line now visually meets the authored rod tip in the supplied frame, consistent with the reviewed direction/pose-derived source fix. **No remaining blocking source/image finding in this assigned batch.**

CPU ffprobe confirms actual `real-controls-music.webm` duration17.150s with VP9video+Opusaudio; this is capture-format/non-silent-stream provenance, not subjective listening approval or direct reviewer input. Recorded metrics are a rolling short sample (p5016.7/p9516.8ms, two>50ms intervals), not a whole-session FPS guarantee. Earlier549route images and optional-job2/2 PASS are separate historical evidence; final22-case554 regression/deployment remains coordinator-owned/pending at this review. Reviewer did not launch a browser/GPU, regenerate assets or edit reviewed implementation. Creator playtest/authorised-scope boundary remains explicit.

## Immutable implementation record

Production source reviewed above is committed as b283c17; complete new browser tests as890aa42 (previous baselinea5f8569). Final native default gamebundleCqrkjwan, nestedBI4ZDbSO, assets554. Source/image readiness is distinct from final release check status; full regression and hosted/public verification are recorded in the evidence index/PRchecks. Documentation/evidence follow-ups preserve the same game bytes.
