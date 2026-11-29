import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  testMatch: "capture-cozy.spec.ts",
  workers: 1,
  use: {
    baseURL:
      process.env.PIXEL_TEST_BASE_URL ||
      "http://localhost:4190/thehousebythesea/",
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    trace: "off",
    video: "off",
  },
  reporter: [["list"]],
});
