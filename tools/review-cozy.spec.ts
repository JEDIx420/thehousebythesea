import { test, expect } from "@playwright/test";
import { begin, state, walk, sail, brake } from "../tests/browser/input";
import { explore } from "../tests/browser/explore-input";
import fs from "node:fs/promises";
test("author visual verification: original garden, south beach and both raised routes", async ({
  page,
}) => {
  test.setTimeout(600000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const out = "docs/evidence/cozy/world-playtest";
  await fs.mkdir(out, { recursive: true });
  const checkpoints: Record<string, unknown> = {};
  async function capture(name: string) {
    await page.screenshot({ path: `${out}/${name}.png` });
    checkpoints[name] = {
      state: await state(page),
      metrics: await page.evaluate(() => (window as any).voyage.getMetrics()),
    };
    await fs.writeFile(
      `${out}/checkpoints.json`,
      JSON.stringify(checkpoints, null, 2),
    );
    console.log("AUTHOR EXPLORATION", name);
  }
  await page.goto("./");
  await begin(page);
  for (const [name, x, z] of [
    ["rose-garden", -84, 67],
    ["south-beach", -43, 92],
    ["woodland", -114, 18],
    ["raised-beacon", -42, -84],
  ] as const) {
    await explore(page, x, z);
    await capture(name);
  }
  await page.keyboard.press("r");
  await explore(page, 55, 0);
  await page.keyboard.press("e");
  await expect.poll(async () => (await state(page)).player.mode).toBe("boat");
  await sail(page, 63, -100);
  await sail(page, 66, -345);
  await brake(page);
  await page.keyboard.press("e");
  await expect
    .poll(async () => (await state(page)).player.island)
    .toBe("saltglass-bay");
  for (const [name, x, z] of [
    ["saltglass-west-pools", -69, -297],
    ["raised-shell-cliff", -2, -393],
  ] as const) {
    await explore(page, x, z);
    await capture(name);
  }
  expect(errors).toEqual([]);
  await fs.writeFile(
    `${out}/result.json`,
    JSON.stringify(
      {
        errors,
        bundle: await page.locator('script[type="module"]').getAttribute("src"),
        final: await state(page),
      },
      null,
      2,
    ),
  );
});
