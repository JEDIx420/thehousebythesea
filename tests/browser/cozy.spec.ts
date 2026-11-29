import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { begin, state, walk, sail, brake, choose, choices, npc } from "./input";
import { explore } from "./explore-input";
import { SCENIC_SITES, type ScenicId } from "../../src/data/content";

test("visible directional buttons move the actual character and release on pause", async ({
  page,
}) => {
  await page.goto("./?controls=1");
  await begin(page);
  const before = (await state(page)).player;
  const up = page.getByRole("button", {
      name: "Move up or sail forward",
      exact: true,
    }),
    box = (await up.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(650);
  await page.mouse.up();
  await page.waitForTimeout(180);
  const after = (await state(page)).player;
  expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(1);
  await page.waitForTimeout(350);
  const still = (await state(page)).player;
  expect(Math.hypot(still.x - after.x, still.z - after.z)).toBeLessThan(0.02);
  await page.mouse.down();
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator("#play-controls")).toBeHidden();
  await page.keyboard.press("Escape");
  await up.focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(200);
  await page.keyboard.press("Tab");
  await page.keyboard.up("Space");
  await page.waitForTimeout(180);
  const resumed = (await state(page)).player;
  await page.waitForTimeout(500);
  expect((await state(page)).player).toEqual(resumed);
});

test("cozy coast: real exploration, all three jobs, Mira reflection and saved notebook", async ({
  page,
}) => {
  test.setTimeout(720000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const output =
    process.env.PIXEL_COZY_EVIDENCE_DIR || "test-results/cozy-activities";
  await fs.mkdir(output, { recursive: true });
  const checkpoints: Record<string, unknown> = {};
  async function shot(name: string) {
    await page.screenshot({ path: `${output}/${name}.png` });
    checkpoints[name] = {
      state: await state(page),
      metrics: await page.evaluate(() => (window as any).voyage.getMetrics()),
    };
    await fs.writeFile(
      `${output}/activities.json`,
      JSON.stringify(checkpoints, null, 2),
    );
    console.log("Cozy checkpoint", name);
  }
  async function close() {
    await page.keyboard.press("Escape");
  }
  async function talk(id: string) {
    await npc(page, id);
    await page.keyboard.press("e");
  }
  async function site(id: ScenicId) {
    const p = SCENIC_SITES[id];
    await explore(page, p.x, p.z);
    await page.keyboard.press("e");
    await expect
      .poll(async () => (await state(page)).cozy?.sights.includes(id))
      .toBe(true);
  }
  await page.goto("./");
  await begin(page);
  await talk("ellis");
  await choose(page, "Take the parcel · 120 coins");
  await talk("ellis");
  await choose(page, "Any work around Havenport?");
  await choose(page, "Carry the lantern supplies · 45 coins");
  await close();
  await explore(page, 32, -12);
  await talk("mira");
  await choose(page, "Tell her about the boat");
  await choose(page, "Invite Mira to Saltglass");
  await choose(page, "Meet you by the boat");
  await site("beacon");
  await choose(page, "Leave the lantern supplies · 45 coins");
  await close();
  expect((await state(page)).wallet).toBe(70);
  await shot("01-lighthouse");
  await site("rose-garden");
  await close();
  await shot("02-rose-garden");
  await site("driftwood-beach");
  await close();
  await shot("03-driftwood-beach");
  await explore(page, 25, 18);
  await talk("seller");
  await choose(page, "Ask about the supper order");
  await choose(page, "Take the supper order · 60 coins");
  await close();
  await explore(page, 55, 0);
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press("f");
    await expect(page.locator("#fishing")).toContainText("A bite!", {
      timeout: 10000,
    });
    await page.keyboard.press("Space");
  }
  expect((await state(page)).inventory).toEqual({ sardine: 1, bream: 1 });
  await explore(page, 25, 18);
  await talk("seller");
  await choose(page, "Ask about the supper order");
  await choose(page, "Supply one sardine and one bream · 60 coins");
  await close();
  expect((await state(page)).wallet).toBe(130);
  await explore(page, 55, 0);
  await page.keyboard.press("e");
  await expect
    .poll(
      () =>
        page.evaluate(() => (window as any).voyage.getMetrics().companionReady),
      { timeout: 20000 },
    )
    .toBe(true);
  await sail(page, 63, -100);
  await sail(page, 66, -345);
  await brake(page);
  await page.keyboard.press("e");
  await talk("nessa");
  await choose(page, "Hand over the parcel");
  await close();
  expect((await state(page)).wallet).toBe(250);
  await talk("nessa");
  await choose(page, "Ask about the tide notebook");
  await choose(page, "Take the tide notebook · 60 coins");
  await close();
  await site("tide-pools");
  await close();
  await shot("04-tide-pools");
  await site("shell-arch");
  await close();
  await shot("05-cliff-overlook");
  await site("quiet-cove");
  await close();
  await shot("06-quiet-cove");
  await explore(page, 44, -337);
  await talk("nessa");
  await choose(page, "Ask about the tide notebook");
  await choose(page, "Share both tide marks · 60 coins");
  await close();
  expect((await state(page)).wallet).toBe(310);
  await talk("nessa");
  await choose(page, "Ask about the tide notebook");
  await choices(page);
  expect((await state(page)).wallet).toBe(310);
  await expect(
    page.getByRole("button", {
      name: "Share both tide marks · 60 coins",
      exact: true,
    }),
  ).toHaveCount(0);
  await close();
  await explore(page, 55, -340);
  await page.keyboard.press("e");
  await sail(page, 63, -368, 4);
  await sail(page, 90, -368, 5);
  await sail(page, 90, -110, 6);
  await sail(page, 66, -3, 7);
  await brake(page);
  await page.keyboard.press("e");
  await site("quiet-shore");
  await close();
  await explore(page, 32, -12);
  await talk("mira");
  await choose(page, "Share the memory of the crossing");
  await choose(page, "See you soon, Mira");
  await talk("mira");
  await choose(page, "Ask about her next page");
  await choose(page, "Share the two quiet views");
  await shot("07-mira-next-page");
  await close();
  const final = await state(page);
  expect(final.cozy?.miraReflection).toBe(true);
  expect(Object.values(final.cozy!.errands)).toEqual([
    "complete",
    "complete",
    "complete",
  ]);
  expect(final.cozy!.sights.length).toBeGreaterThanOrEqual(7);
  await page.keyboard.press("j");
  await expect(page.locator("#panel")).toContainText("A light for the evening");
  await shot("08-notebook");
  await close();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save voyage", exact: true }).click();
  await expect(page.locator("#toast")).toContainText("saved");
  const saved = await state(page);
  await page.reload();
  await begin(page);
  expect(await state(page)).toEqual(saved);
  expect(errors).toEqual([]);
  await fs.writeFile(
    `${output}/result.json`,
    JSON.stringify(
      {
        errors,
        final: saved,
        bundle: await page.locator('script[type="module"]').getAttribute("src"),
      },
      null,
      2,
    ),
  );
});
