import { test, expect } from "@playwright/test";
import { begin, state, walk, sail, brake } from "./input";
import { navigation } from "../../src/data/navigation";

test("new sailors can leave both piers after accidental rudder input and back away safely", async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await begin(page);
  async function boardAtPier() {
    const p = (await state(page)).player;
    const n = navigation(p.island);
    await walk(page, n.landing.x, n.landing.z);
    await page.keyboard.press("e");
    await expect.poll(async () => (await state(page)).player.mode).toBe("boat");
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).voyage.getMetrics().gangway),
      )
      .toBeNull();
    return n;
  }
  async function accidentalDeparture(
    kind: "tilt" | "combined",
    turn: "a" | "d",
  ) {
    const n = await boardAtPier();
    if (kind === "tilt") await page.keyboard.press(turn, { delay: 900 });
    try {
      if (kind === "combined") await page.keyboard.down(turn);
      await page.keyboard.down("w");
      await expect
        .poll(async () => (await state(page)).boat.z, { timeout: 12000 })
        .toBeLessThan(n.dock.z - 14);
    } finally {
      await page.keyboard.up("w");
      await page.keyboard.up(turn);
    }
    expect((await state(page)).wallet).toBe(25);
    await page.keyboard.press("r");
    expect((await state(page)).player.mode).toBe("walk");
  }
  for (const turn of ["a", "d"] as const)
    await accidentalDeparture("tilt", turn);
  for (const turn of ["a", "d"] as const)
    await accidentalDeparture("combined", turn);
  let n = await boardAtPier();
  await page.keyboard.press("s", { delay: 2200 });
  expect((await state(page)).boat.z).toBeGreaterThan(n.dock.z + 1);
  await page.keyboard.press("r");
  await boardAtPier();
  // Reach the second dock through actual continuous sailing, without seeded saves.
  await sail(page, 63, -100);
  n = navigation("saltglass-bay");
  await sail(page, n.dock.x + 3, n.dock.z - 5);
  await brake(page);
  await page.keyboard.press("e");
  expect((await state(page)).player.island).toBe("saltglass-bay");
  expect((await state(page)).player.mode).toBe("walk");
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).voyage.getMetrics().gangway),
    )
    .toBeNull();
  await accidentalDeparture("tilt", "a");
  await accidentalDeparture("combined", "d");
  expect((await state(page)).wallet).toBe(25);
  expect(errors).toEqual([]);
});
