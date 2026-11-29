import { describe, expect, it } from "vitest";
import {
  initialState,
  initialCozy,
  cozyProgress,
  validateCozy,
  reduce,
  type GameState,
} from "./game";
import { SCENIC_SITES, type ScenicId } from "../data/content";
import { conversation } from "../game/dialogue";
function at(s: GameState, site: ScenicId): GameState {
  const p = SCENIC_SITES[site];
  return {
    ...s,
    player: {
      ...s.player,
      x: p.x,
      z: p.z,
      island: p.island,
      mode: "walk" as const,
    },
  };
}
describe("optional coastal livelihoods", () => {
  it("defaults omitted old-save extension and strictly rejects present corrupt data", () => {
    expect(validateCozy(undefined)).toEqual(initialCozy());
    const s = initialState();
    delete s.cozy;
    expect(cozyProgress(s)).toEqual(initialCozy());
    for (const raw of [
      null,
      [],
      {},
      { ...initialCozy(), version: [1] },
      {
        ...initialCozy(),
        errands: {
          beacon: ["active"],
          tideNotes: "available",
          marketOrder: "available",
        },
      },
      { ...initialCozy(), sights: ["beacon", "beacon"] },
      { ...initialCozy(), sights: ["future-island"] },
      { ...initialCozy(), tideSurvey: ["tide-pools"] },
      { ...initialCozy(), miraReflection: 1 },
    ])
      expect(validateCozy(raw)).toBeNull();
    const raw = initialCozy();
    const copy = validateCozy(raw)!;
    copy.sights.push("beacon");
    expect(raw.sights).toEqual([]);
  });
  it("pays beacon supplies once only at the beacon ashore, even after restoration", () => {
    let s = reduce(initialState(), { type: "ACCEPT_ERRAND", errand: "beacon" });
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "beacon" })).toBe(s);
    s = at(s, "beacon");
    const sailing = { ...s, player: { ...s.player, mode: "boat" as const } };
    expect(reduce(sailing, { type: "COMPLETE_ERRAND", errand: "beacon" })).toBe(
      sailing,
    );
    s = reduce(s, { type: "COMPLETE_ERRAND", errand: "beacon" });
    expect(s.wallet).toBe(70);
    s = JSON.parse(JSON.stringify(s));
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "beacon" })).toBe(s);
    expect(reduce(s, { type: "ACCEPT_ERRAND", errand: "beacon" })).toBe(s);
  });
  it("requires both fresh tide marks after accepting and returning to Nessa’s island", () => {
    let s = at(initialState(), "tide-pools");
    s = reduce(s, { type: "DISCOVER_SCENIC", site: "tide-pools" });
    s = reduce(s, { type: "ACCEPT_ERRAND", errand: "tideNotes" });
    expect(cozyProgress(s).tideSurvey).toEqual([]);
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "tideNotes" })).toBe(s);
    s = reduce(s, { type: "DISCOVER_SCENIC", site: "tide-pools" });
    expect(cozyProgress(s).tideSurvey).toEqual(["tide-pools"]);
    const again = reduce(s, { type: "DISCOVER_SCENIC", site: "tide-pools" });
    expect(again).toBe(s);
    s = reduce(at(s, "shell-arch"), {
      type: "DISCOVER_SCENIC",
      site: "shell-arch",
    });
    const home = at(s, "quiet-shore");
    expect(reduce(home, { type: "COMPLETE_ERRAND", errand: "tideNotes" })).toBe(
      home,
    );
    s = reduce(s, { type: "COMPLETE_ERRAND", errand: "tideNotes" });
    expect(s.wallet).toBe(85);
    expect(cozyProgress(s).errands.tideNotes).toBe("complete");
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "tideNotes" })).toBe(s);
  });
  it("uses one of each fish atomically, cannot double-pay, and leaves ordinary sales unchanged", () => {
    let s = reduce(initialState(), {
      type: "ACCEPT_ERRAND",
      errand: "marketOrder",
    });
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "marketOrder" })).toBe(
      s,
    );
    s = { ...s, inventory: { sardine: 2, bream: 1 } };
    s = reduce(s, { type: "COMPLETE_ERRAND", errand: "marketOrder" });
    expect(s.wallet).toBe(85);
    expect(s.inventory).toEqual({ sardine: 1, bream: 0 });
    expect(reduce(s, { type: "COMPLETE_ERRAND", errand: "marketOrder" })).toBe(
      s,
    );
    expect(reduce(s, { type: "SELL_FISH" }).wallet).toBe(103);
    expect(
      reduce(
        { ...initialState(), inventory: { sardine: 1, bream: 1 } },
        { type: "SELL_FISH" },
      ).wallet,
    ).toBe(75);
  });
  it("requires actual on-foot site proximity, records without coins and never duplicates sights", () => {
    const s = initialState();
    expect(reduce(s, { type: "DISCOVER_SCENIC", site: "rose-garden" })).toBe(s);
    let next = reduce(at(s, "rose-garden"), {
      type: "DISCOVER_SCENIC",
      site: "rose-garden",
    });
    expect(next.wallet).toBe(25);
    expect(cozyProgress(next).sights).toEqual(["rose-garden"]);
    expect(reduce(next, { type: "DISCOVER_SCENIC", site: "rose-garden" })).toBe(
      next,
    );
    next = { ...next, player: { ...next.player, mode: "boat" } };
    expect(reduce(next, { type: "DISCOVER_SCENIC", site: "rose-garden" })).toBe(
      next,
    );
  });
  it("shares Mira’s independent drawing only after the outing and two quiet views, with no affection purchase", () => {
    let s = initialState();
    expect(reduce(s, { type: "SHARE_SKETCHES" })).toBe(s);
    s.story.outingComplete = true;
    for (const site of ["quiet-cove", "quiet-shore"] as const)
      s = reduce(at(s, site), { type: "DISCOVER_SCENIC", site });
    const wallet = s.wallet;
    s = reduce(s, { type: "SHARE_SKETCHES" });
    expect(cozyProgress(s).miraReflection).toBe(true);
    expect(s.wallet).toBe(wallet);
    expect(reduce(s, { type: "SHARE_SKETCHES" })).toBe(s);
    expect(conversation("cozy-mira", s).paragraphs.join(" ")).toContain(
      "Your boat and my work",
    );
  });
  it("all new dialogue paths use real portrait IDs and preserve the original parcel choice", () => {
    const s = initialState();
    expect(
      conversation("ellis", s).choices.some((c) => c.action === "accept"),
    ).toBe(true);
    for (const id of [
      "cozy-ellis",
      "cozy-nessa",
      "cozy-seller",
      "cozy-mira",
      "scenic-beacon",
      "scenic-tide-pools",
    ]) {
      const d = conversation(id, s);
      expect(d.beats.length).toBeGreaterThan(0);
      expect(
        d.beats.every((b) =>
          ["rowan", "mira", "ellis", "tomas", "nessa"].includes(b.speakerId),
        ),
      ).toBe(true);
    }
  });
});
