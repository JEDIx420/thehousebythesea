# Coastal days — optional livelihood/story contract

Authorised bounded follow-up on the **two existing islands**. No new island or construction system. Original parcel, fish prices, voyage, home target, savings and romance choices remain. New errands are optional; the existing full-voyage wallet195 route is unchanged unless the player deliberately takes extra work. Repeatable fishing/ordinary sales remain the renewable livelihood; finite errands do not mint coins from repeated clicks.

## State/save compatibility

`GameState.cozy?` adds version1 progress, separate from original story flags:

```ts
{ version:1,
  errands:{ beacon:'available'|'active'|'complete', tideNotes: same, marketOrder: same },
  sights: ScenicId[], tideSurvey: ScenicId[], miraReflection:boolean }
```

`initialCozy()` creates fresh defaults. `validateCozy(undefined)` normalizes old saves; a present malformed extension returns null and must protect the save. `validateCozy` clones accepted arrays/records, rejects unknown versions/enums/site IDs/duplicates and invalid survey entries; only tide-pools/shell-arch already included in sights can be survey marks. Root owns persistence integration and normalizes the accepted extension after validation; schema2/worldv2 stay intact. No existing story/coordinate/reward reset. `cozyProgress(state)` provides read defaults for omitted old extension.

Reducer actions:

- `ACCEPT_ERRAND {errand:'beacon'|'tideNotes'|'marketOrder'}` requires issuer island/ashore, available→active only.
- `COMPLETE_ERRAND {errand}` requires active/ashore/correct island and job conditions; complete never pays again.
- `DISCOVER_SCENIC {site}` requires correct island/ashore and radius7 of the shared site. No coin reward; same sight is idempotent. Tide marks record only while notebook active; revisiting a known sight records the fresh survey.
- `SHARE_SKETCHES` requires completed original outing, quiet-shore + quiet-cove seen, home island/ashore. One independent story reflection, no coin/affection purchase.

Root scene must also gate NPC acceptance/turn-in by the current real NPC proximity/context; the pure reducer's island check does not replace spatial interaction. Beacon completion itself checks radius7. Modal choices/queued-input guards still apply.

## Player routes / feedback

**Ellis — A light for the evening:** accept wick/wax supplies at harbour; follow LIGHT signs up the ramp west of post office, through meadow to beacon. Inspect beacon and explicitly leave supplies for45coins once. No return leg required. Completed Ellis conversation acknowledges the working light.

**Nessa — Tide notebook:** accept at Saltglass quay. Inspect tide-pool waterline south of quay and shell-arch high-water mark on raised western cliff; return to Nessa for60coins once. Existing visits before accepting do not invent observations: revisit both while carrying notebook. Journal lists0/2,1/2,2/2. No shell collection or environmental harvesting.

**Tomas — Supper table:** accept at fish market. Bring one sardine + one bream together for60coins once; atomic consumption leaves extras. Normal sales remain18/32; selling first does not complete order, and the next genuine catches can fulfil it. Explicit choice prevents accidental sale/quest conflict.

**Mira — A page with room to breathe:** after the original shared crossing, ask about her guide. Notice quiet shore/home view and Saltglass cove, then share observations. She chooses the finished drawing and keeps her own printer commitment. No mandatory romance grind, gift purchase, currency reward or promise of later-stage expansion. Views can be visited in either order and revisited freely.

Extra rose garden and driftwood beach give deliberate optional moments without coins, inventory extraction or progression gates. Original arch/home interaction IDs stay; scene records their mapped sights when inspected, avoiding duplicate prompts.

## Exact content / action integration

Base NPC conversations append choice actions **work-ellis / work-nessa / work-seller / work-mira**. These open `conversation('cozy-ellis'|'cozy-nessa'|'cozy-seller'|'cozy-mira',state)` respectively. Existing original first choices remain, including parcel acceptance/delivery and ordinary fish sale. Mira submenu is offered after meeting her.

Submenu actions: `accept-beacon`, `accept-tide-notes`, `accept-market-order`, `finish-beacon`, `finish-tide-notes`, `finish-market-order`, `share-sketches`; scene maps to typed reducer actions and gives success/remaining-requirement feedback based on actual state change. Reopen appropriate conversation after completion, not another reward grant.

`conversation('scenic-'+site,state)` produces Rowan's on-site observation with real Rowan portrait beats; beacon active adds its explicit supply drop choice. Opening site inspection dispatches DISCOVER_SCENIC before constructing dialogue. No automatic proximity-only reward/discovery required. All new speaker aliases resolve to shipped Rowan/Mira/Ellis/Tomas/Nessa portraits.

World positions are exported in `SCENIC_SITES`; scene should use them directly rather than duplicate constants. Current world Saltglass offset−340:

| ID | World x,z | Purpose |
|---|---|---|
| beacon |−42,−84|Lantern drop, lighthouse meadow|
| garden |−44,10|Neighbourhood pause|
| rose-garden |−84,67|New southern garden walk|
| driftwood-beach |−43,92|New south beach loop|
| quiet-shore |20,−74|Existing home notice; Mira view|
| tide-pools |22,−302|Notebook mark|
| shell-arch |−2,−393|Existing arch; notebook mark|
| quiet-cove |−32,−322|Mira view|

Root/terrain validate route reachability and unobstructed interaction margins against current authoritative world. Journal now lists jobs, seen places and Mira’s next page. Settings help now states S brakes/reverses, matching updated boat controls.

## Validation

New pure regressions cover omitted/malformed extension, clone independence, once-only beacon/market/survey rewards, correct island/ashore/radius, after-accept observations, duplicate sights, actual fish consumption/normal prices, agency-led reflection with no reward, and real portrait IDs/original parcel choices. Root browser integration must verify acceptance→actual traversal→turn-in, explicit incomplete feedback, save/reload/no replay payout and original voyage baseline. No browser gameplay or deployment claimed by these source notes.
