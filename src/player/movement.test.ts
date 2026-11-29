import { it, expect } from "vitest";
import { initialState, reduce, type BoatCheckpoint } from "../state/game";
import { board, disembark, moveFoot, moveVessel } from "./movement";
import {
  MAPS,
  dockFor,
  boatClear,
  walkable,
  groundAt,
  hullPoints,
  buildingFootprint,
} from "../world/world";
it("keeps both docks, canonical hull and recovery checkpoints valid", () => {
  for (const m of MAPS) {
    const d = dockFor(m.id);
    expect(walkable(d.landingX, d.landingZ), m.id).toBe(true);
    expect(walkable(48, m.offsetZ), m.id).toBe(true);
    expect(boatClear({ ...d, heading: 0 }), m.id).toBe(true);
    expect(groundAt(d.x, d.z)).toBe(null);
  }
  const s = initialState();
  expect(board(s.player, s.boat)?.mode).toBe("boat");
  expect(disembark({ ...s.player, mode: "boat" }, s.boat, 0)?.player.x).toBe(
    55,
  );
  expect(disembark({ ...s.player, mode: "boat" }, s.boat, 4)).toBe(null);
});
it("cannot walk into the cove or through the shared building footprint", () => {
  expect(walkable(44, 10)).toBe(false);
  const solid = MAPS[0].landmarks.find(
    (p) => buildingFootprint(p.kind, p.x, p.z).length,
  )!;
  const footprint = buildingFootprint(solid.kind, solid.x, solid.z);
  expect(
    walkable(
      footprint.reduce((n, p) => n + p.x, 0) / 4,
      footprint.reduce((n, p) => n + p.z, 0) / 4,
    ),
  ).toBe(false);
  let p = { ...initialState().player, x: 58, z: 0 };
  for (let i = 0; i < 200; i++) p = moveFoot(p, 1, 0, 0.016);
  expect(walkable(p.x, p.z)).toBe(true);
  expect(p.x).toBeLessThan(60);
  const shape = buildingFootprint("shop", 1, -18);
  expect(shape).toHaveLength(4);
  expect(shape[2]).toEqual({ x: -14, z: -33 });
});
it("normalizes foot travel and keeps stable headings over extended turns", () => {
  const p = { ...initialState().player, x: 24, z: -15 };
  const a = moveFoot(p, 1, 0, 0.05),
    b = moveFoot(p, 1, 1, 0.05);
  expect(Math.hypot(a.x - p.x, a.z - p.z)).toBeCloseTo(
    Math.hypot(b.x - p.x, b.z - p.z),
  );
  let boat = { ...initialState().boat, x: 85, z: -100 },
    speed = 0;
  for (let i = 0; i < 10000; i++) {
    const r = moveVessel(boat, speed, 0, 1, 0.016);
    boat = r.boat;
    speed = r.speed;
  }
  expect(Math.abs(boat.heading)).toBeLessThanOrEqual(Math.PI);
});
it("stops the entire hull at shore and never rotates a stern through the pier", () => {
  let boat = { ...initialState().boat, x: 80, z: 0, heading: -Math.PI / 2 },
    speed = 7;
  for (let i = 0; i < 200; i++) {
    const r = moveVessel(boat, speed, 1, 0, 0.05);
    boat = r.boat;
    speed = r.speed;
  }
  expect(boatClear(boat)).toBe(true);
  expect(boat.x).toBeGreaterThan(60);
  const points = hullPoints(initialState().boat);
  expect(
    Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x)),
  ).toBeCloseTo(7.35);
});
it("preserves money and story while recovering an invalid pixel location", () => {
  const s = initialState();
  s.wallet = 195;
  s.delivery = "complete";
  s.story.metMira = true;
  s.player.x = 999;
  const safe = reduce(s, { type: "RECOVER" });
  expect(boatClear(safe.boat)).toBe(true);
  expect(walkable(safe.player.x, safe.player.z)).toBe(true);
  expect(safe.wallet).toBe(195);
  expect(safe.delivery).toBe("complete");
  expect(safe.story.metMira).toBe(true);
});
it("keeps every painted lane centre clear without weakening building collision", () => {
  for (const m of MAPS)
    for (const [pathIndex, path] of m.paths.entries())
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i],
          b = path[i + 1],
          steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5);
        for (let j = 0; j <= steps; j++) {
          const x = a[0] + ((b[0] - a[0]) * j) / steps,
            z = a[1] + ((b[1] - a[1]) * j) / steps + m.offsetZ;
          expect(walkable(x, z), `${m.id} path${pathIndex}: ${x},${z}`).toBe(
            true,
          );
        }
      }
  expect(walkable(18, -239)).toBe(false);
});

function vesselRun(
  start: ReturnType<typeof initialState>["boat"],
  hz: number,
  seconds: number,
  input: { forward: number; turn: number },
  initialSpeed = 0,
) {
  let boat = { ...start },
    speed = initialSpeed,
    assisted = false;
  for (let i = 0; i < Math.ceil(hz * seconds); i++) {
    const result = moveVessel(boat, speed, input.forward, input.turn, 1 / hz);
    boat = result.boat;
    speed = result.speed;
    assisted ||= result.assisted;
    expect(boatClear(boat)).toBe(true);
  }
  return { boat, speed, assisted };
}

it("recovers a mistaken initial rudder and sails clear of both piers at 30/60Hz", () => {
  for (const m of MAPS)
    for (const hz of [30, 60])
      for (const turn of [-1, 1]) {
        const dock = dockFor(m.id),
          start = { ...initialState().boat, ...dock, docked: m.id };
        const tilted = vesselRun(start, hz, 1, { forward: 0, turn });
        const departing = vesselRun(tilted.boat, hz, 6, {
          forward: 1,
          turn: 0,
        });
        expect(departing.assisted).toBe(true);
        expect(departing.boat.z).toBeLessThan(dock.z - 18);
        expect(departing.speed).toBeGreaterThan(4);
      }
});

it("held throttle plus either rudder exits the narrow berth before restoring steering", () => {
  for (const m of MAPS)
    for (const hz of [20, 60, 120])
      for (const turn of [-1, 1]) {
        const dock = dockFor(m.id);
        let boat: BoatCheckpoint = {
          ...initialState().boat,
          ...dock,
          docked: m.id,
        };
        let speed = 0,
          escaped = false;
        for (let i = 0; i < hz * 10; i++) {
          const r = moveVessel(boat, speed, 1, turn, 1 / hz);
          boat = r.boat;
          speed = r.speed;
          expect(boatClear(boat)).toBe(true);
          if (
            boat.z < dock.z - 12 &&
            Math.abs(boat.heading) > 0.1 &&
            speed > 1
          ) {
            escaped = true;
            break;
          }
        }
        expect(escaped, `${m.id} ${hz}Hz rudder${turn}`).toBe(true);
        const steering = vesselRun(boat, hz, 0.5, { forward: 1, turn }, speed);
        expect(Math.abs(steering.boat.heading)).toBeGreaterThan(0.05);
      }
});

it("S brakes and reverses away from either dock without changing the saved geometry", () => {
  for (const m of MAPS) {
    const dock = dockFor(m.id),
      start = { ...initialState().boat, ...dock, docked: m.id };
    const reverse = vesselRun(start, 60, 3, { forward: -1, turn: 1 });
    expect(reverse.boat.z).toBeGreaterThan(dock.z + 3);
    expect(reverse.speed).toBeCloseTo(-2);
    expect(reverse.boat.docked).toBe(null);
    const braking = vesselRun(
      { ...start, x: 100, z: dock.z - 50, docked: null },
      60,
      1.5,
      { forward: -1, turn: 0 },
      7.6,
    );
    expect(Math.abs(braking.speed)).toBeLessThan(0.5);
  }
});

it("a hull stopped against shore can back away instead of remaining trapped", () => {
  const start = {
    ...initialState().boat,
    x: 0,
    z: 115,
    heading: 0,
    docked: null,
  };
  const contact = vesselRun(start, 60, 9, { forward: 1, turn: 0 }, 7);
  expect(contact.speed).toBeLessThan(0.1);
  const reverse = vesselRun(contact.boat, 60, 4, { forward: -1, turn: 0 });
  expect(reverse.boat.z).toBeGreaterThan(contact.boat.z + 4);
  expect(reverse.speed).toBeCloseTo(-2);
});
