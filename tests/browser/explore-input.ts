import type { Page } from "@playwright/test";
import { state, walk } from "./input";
import { walkable, canStep } from "../../src/world/world";
/** Plans valid foot routes; all travel is still performed by actual held keys. */
export async function explore(page: Page, tx: number, tz: number) {
  const start = (await state(page)).player,
    step = 2;
  const sx = Math.round(start.x / step),
    sz = Math.round(start.z / step),
    goal = [Math.round(tx / step), Math.round(tz / step)];
  const key = (x: number, z: number) => `${x},${z}`;
  const edge = (ax: number, az: number, bx: number, bz: number) => {
    let px = ax,
      pz = az;
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
    for (let i = 1; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n;
      if (!walkable(x, z) || !canStep(px, pz, x, z)) return false;
      px = x;
      pz = z;
    }
    return true;
  };
  const first = key(sx, sz),
    open = [{ x: sx, z: sz, g: 0, f: 0 }],
    cost = new Map([[first, 0]]),
    parent = new Map<string, string>();
  let found: string | undefined;
  for (let count = 0; open.length && count < 35000; count++) {
    let m = 0;
    for (let j = 1; j < open.length; j++) if (open[j].f < open[m].f) m = j;
    const cur = open.splice(m, 1)[0],
      id = key(cur.x, cur.z);
    if (cur.g !== cost.get(id)) continue;
    if (Math.hypot(cur.x * step - tx, cur.z * step - tz) < 2.1) {
      found = id;
      break;
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = cur.x + dx,
        z = cur.z + dz,
        k = key(x, z),
        g = cur.g + Math.hypot(dx, dz);
      if (
        g >= (cost.get(k) ?? Infinity) ||
        !edge(cur.x * step, cur.z * step, x * step, z * step)
      )
        continue;
      cost.set(k, g);
      parent.set(k, id);
      open.push({ x, z, g, f: g + Math.hypot(x - goal[0], z - goal[1]) });
    }
  }
  if (!found)
    throw Error(`No real foot route from${start.x},${start.z} to${tx},${tz}`);
  const path: number[][] = [];
  for (let id: string | undefined = found; id; id = parent.get(id))
    path.push(id.split(",").map((n) => Number(n) * step));
  path.reverse();
  let at = 0;
  while (at < path.length - 1) {
    let next = at + 1;
    for (let j = at + 2; j < path.length; j++) {
      if (
        edge(
          ...(path[at] as [number, number]),
          ...(path[j] as [number, number]),
        )
      )
        next = j;
      else break;
    }
    await walk(page, path[next][0], path[next][1], 0.7);
    at = next;
  }
  const p = (await state(page)).player;
  if (Math.hypot(p.x - tx, p.z - tz) > 4)
    throw Error("Exploration route did not reach its destination");
}
