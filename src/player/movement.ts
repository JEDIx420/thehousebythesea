import type { PlayerCheckpoint, BoatCheckpoint } from "../state/game";
import { walkDirection, project } from "../world/projection";
import {
  walkable,
  boatClear,
  dockFor,
  reachableDock,
  groundAt,
  canStep,
} from "../world/world";
export function facing(x: number, z: number): "n" | "s" | "e" | "w" {
  const p = project(x, z);
  return Math.abs(p.x) > Math.abs(p.y)
    ? p.x > 0
      ? "e"
      : "w"
    : p.y > 0
      ? "s"
      : "n";
}
export function moveFoot(
  player: PlayerCheckpoint,
  h: number,
  v: number,
  dt: number,
): PlayerCheckpoint {
  const d = walkDirection(h, v),
    total = Math.max(0, Math.min(dt, 0.15)) * 5.2,
    steps = Math.max(1, Math.ceil(total / 0.25));
  let { x, z } = player;
  for (let i = 0; i < steps; i++) {
    const nextX = x + (d.x * total) / steps,
      nextZ = z + (d.z * total) / steps;
    if (canStep(x, z, nextX, z)) x = nextX;
    if (canStep(x, z, x, nextZ)) z = nextZ;
  }
  return {
    ...player,
    x,
    z,
    heading: h || v ? Math.atan2(d.x, -d.z) : player.heading,
    island: groundAt(x, z) ?? player.island,
  };
}
/** A narrow berth needs the hull aligned until its stern has cleared the pier. */
function departureAlignment(boat: BoatCheckpoint): number | null {
  const nearPier = [dockFor("havenport"), dockFor("saltglass-bay")].some(
    (dock) => Math.abs(boat.x - dock.x) < 8 && Math.abs(boat.z - dock.z) < 20,
  );
  if (!nearPier) return null;
  // Once the full hull has turning room, immediately restore the held rudder.
  if (
    Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).every((heading) =>
      boatClear({ ...boat, heading }),
    )
  )
    return null;
  return Math.cos(boat.heading) >= 0 ? 0 : Math.PI;
}
export function moveVessel(
  boat: BoatCheckpoint,
  speed: number,
  forward: number,
  turn: number,
  dt: number,
): {
  boat: BoatCheckpoint;
  speed: number;
  blocked: boolean;
  assisted: boolean;
} {
  const time = Math.max(0, Math.min(Number.isFinite(dt) ? dt : 0, 0.15)),
    steps = Math.max(1, Math.ceil(time / 0.025)),
    slice = time / steps,
    throttle = Math.max(-1, Math.min(1, forward)),
    rudder = Math.max(-1, Math.min(1, turn));
  let next = { ...boat },
    velocity = Number.isFinite(speed) ? Math.max(-2, Math.min(7.6, speed)) : 0,
    blocked = false,
    assisted = false;
  for (let i = 0; i < steps; i++) {
    const target =
        throttle > 0 ? 7.6 * throttle : throttle < 0 ? 2 * throttle : 0,
      braking =
        (throttle < 0 && velocity > 0) || (throttle > 0 && velocity < 0),
      accel = braking ? 6 : throttle < 0 ? 1.8 : throttle > 0 ? 1.4 : 1.15;
    velocity += Math.max(
      -accel * slice,
      Math.min(accel * slice, target - velocity),
    );
    const alignment = throttle !== 0 ? departureAlignment(next) : null;
    let angle = rudder * slice * (0.7 + 0.07 * Math.abs(velocity));
    if (alignment !== null) {
      const difference = Math.atan2(
        Math.sin(alignment - next.heading),
        Math.cos(alignment - next.heading),
      );
      angle = Math.max(-1.8 * slice, Math.min(1.8 * slice, difference));
      assisted = true;
    }
    const heading = Math.atan2(
      Math.sin(next.heading + angle),
      Math.cos(next.heading + angle),
    );
    if (boatClear({ ...next, heading })) next.heading = heading;
    else blocked = true;
    const x = next.x + Math.sin(next.heading) * velocity * slice,
      z = next.z - Math.cos(next.heading) * velocity * slice;
    if (boatClear({ ...next, x, z })) {
      next = {
        ...next,
        x,
        z,
        docked: Math.abs(velocity) > 0.05 ? null : next.docked,
      };
    } else {
      velocity = 0;
      blocked = true;
    }
  }
  return { boat: next, speed: velocity, blocked, assisted };
}
export function board(player: PlayerCheckpoint, boat: BoatCheckpoint) {
  if (player.mode !== "walk" || boat.docked !== player.island) return null;
  const d = dockFor(player.island);
  if (
    Math.hypot(player.x - d.landingX, player.z - d.landingZ) > 7 ||
    Math.hypot(boat.x - d.x, boat.z - d.z) > 1
  )
    return null;
  return {
    ...player,
    x: boat.x,
    z: boat.z,
    heading: boat.heading,
    mode: "boat" as const,
  };
}
export function disembark(
  player: PlayerCheckpoint,
  boat: BoatCheckpoint,
  speed: number,
) {
  const island = reachableDock(boat, speed);
  if (player.mode !== "boat" || !island) return null;
  const d = dockFor(island);
  return {
    player: {
      x: d.landingX,
      z: d.landingZ,
      heading: 0,
      mode: "walk" as const,
      island,
    },
    boat: { x: d.x, z: d.z, heading: 0, docked: island },
  };
}
