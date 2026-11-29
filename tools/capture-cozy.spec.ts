import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { begin, state, walk } from "../tests/browser/input";
import { explore } from "../tests/browser/explore-input";
// @ts-ignore original local capture utility
import { installAudioCapture, record } from "./record-browser.mjs";
test("native cozy controls, actual audio and updated compact-art scene evidence", async ({
  page,
}) => {
  test.setTimeout(300000);
  const dir = "docs/evidence/cozy/final";
  await fs.mkdir(dir, { recursive: true });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await installAudioCapture(page);
  await page.goto("./?controls=1");
  await begin(page);
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${dir}/harbour.png` });
  const stop = await record(page, `${dir}/real-controls-music`);
  const right = page.getByRole("button", {
      name: "Move right or steer right",
      exact: true,
    }),
    r = (await right.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1000);
  await page.mouse.up();
  await walk(page, 55, 0);
  await page
    .getByRole("button", { name: "Interact or board", exact: true })
    .click();
  await page.waitForTimeout(600);
  expect((await state(page)).player.mode).toBe("boat");
  await page.keyboard.press("a", { delay: 900 });
  await page.keyboard.press("w", { delay: 7000 });
  expect((await state(page)).boat.z).toBeLessThan(-14);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${dir}/safe-departure.png` });
  await page.keyboard.press("r");
  await walk(page, 55, 0);
  await page
    .getByRole("button", { name: "Cast or put away rod", exact: true })
    .click();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${dir}/fishing-rod.png` });
  await page.keyboard.press("f");
  const video = await stop();
  expect(video.audio).toBe(true);
  await explore(page, -42, -84);
  await page.screenshot({ path: `${dir}/beacon-visible-actor.png` });
  await explore(page, -84, 67);
  await page.screenshot({ path: `${dir}/rose-garden.png` });
  await explore(page, -43, 92);
  await page.screenshot({ path: `${dir}/beach-visible-actor.png` });
  expect(errors).toEqual([]);
  await fs.writeFile(
    `${dir}/capture.json`,
    JSON.stringify(
      {
        errors,
        video,
        bundle: await page.locator('script[type="module"]').getAttribute("src"),
        state: await state(page),
        metrics: await page.evaluate(() => (window as any).voyage.getMetrics()),
      },
      null,
      2,
    ),
  );
});
