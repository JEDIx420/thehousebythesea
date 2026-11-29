# Cozy two-island world revision

29 November 2026. Creator-authorised refinement of the existing two First Voyage islands, retaining warm original pixel art. This is implementation/evidence notes, not creator approval or a claim that the new atlas has been browser-tested. No new islands or gameplay-state changes.

## Authored changes

Havenport gains a western rose-garden loop, shaded woodland return and southern beach/meadow promenade. Saltglass gains a western shore/pool loop, net-working cottages and a heath-coloured upper cliff. Both extend only west/south; existing docks, landings, targets, NPC staging, heights, ramp connectors and offset coordinates are retained. An additional rose cottage anchors the garden rather than leaving the acreage empty. New trees frame routes instead of blocking their centres.

Three original building recipes provide clearly different profiles at consistent pixel density:

| Frame | Recipe | Canvas / anchor | Logical footprint |
| --- | --- | --- | --- |
| rose-cottage | roseCottage() |160×200 / (80,171)|15×15|
| sail-loft | sailLoft() |160×200 / (80,171)|15×15|
| fisher-cottage | fisherCottage() |144×176 / (72,155)|12×12|

The rose cottage has a low red sweeping gable, blue dormer, flower box and rose porch; the sail loft has a long slate roof, timber loading doors, hoist and canvas awning; the fisher cottage has a split salt-blue roof, chimney, net porch and tub. Replaced building kinds keep their previous authored footprints. Root owns atlas registration/regeneration and scene occlusion integration.

Ground now uses authored landscape polygons for planted gardens, flower meadow, woodland floor, heath and market paving. Paths take precedence over beds and flowers. Broad continuous colour fields replace a rejected blocky/checker noise experiment. Small flower clusters follow intentional beds; this is not an indiscriminate increase in random dots. Directional cast shadows extend from actual building footprints/trees using a common upper-left sun direction, with opaque palette shade variants rather than a full-scene dark wash. Shadow fields use the same sampled height as the painted surface. Raised surfaces reuse the landscape/lighting painter. Saltglass cliff faces now have broken strata/fissures; Havenport retains garden masonry. All wall/top geometry still derives from existing collision-height data.

## Routes and checks

Optional reachable sites, local logical coordinates:

- Havenport rose garden (-84,67), southern beach (-43,92), woodland turn (-114,18).
- Saltglass western pool walk (-69,43); with current offset -340 this is world (-69,-297).

Shared landmarks remain reachable: beacon (-42,-84), home (20,-74), Saltglass shell arch local (-2,-53), existing pool local (22,38), quiet cove local (-32,18). Radius-seven scenic prompts can use these without moving original quest targets. All new sites were exact reachable cells in a dock-origin CPU BFS; all painted segment centres passed canStep at approximately 0.2-world-unit spacing. The first garden loop crossed the existing rock at (-91,-8); rerouted its tail via (-106,-3)→(-105,-18)→(-88,-22)→(-70,-20), preserving the rock/collision.

Reproducible audited command (no GPU/build):

```sh
node tools/audit-p15-world.mjs --baseline=a5f85695ed76535fe46f791ec2b15d2a18531e61 --output=docs/evidence/cozy
```

Added optional baseline/output arguments; original defaults remain unchanged. Evidence: `docs/evidence/cozy/world-audit.json`, `district-map.svg`. Against prior implementation HEAD, radius0.7 / grid0.25:

| Island | Usable area | Increase | Blocked painted samples |
| --- | ---: | ---: | ---: |
| Havenport |26364.4375|29.94%|0|
| Saltglass |14422.875|32.33%|0|

An additional one-unit old-shore containment sample found zero previously inside shore samples removed on either island. Stable save target locations retain valid surfaces. These are sampled logical measures, not a claim that every historic arbitrary coordinate has been tested. Current schema and gameplay state were not edited.

CPU-rendered both ground maps, all three house recipes and raised face sets into `/tmp` for inspection; no generated project atlas/source PNGs were overwritten by this agent. Both source modules pass `node --check`. Root coordinates asset regeneration, actual gameplay captures, collision/save regressions and final approval. Exact appearance, depth ordering and runtime lighting require the new actual in-engine composition review, particularly with the independently redrawn smaller characters. Stop before later islands/Stage 2.
