import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const port = 18000 + Math.floor(Math.random() * 10000);
const url = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, ["server.mjs"], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Startup failed");
    }),
  ]);
  browser = await chromium.launch(
    process.env.BROWSER_PATH
      ? { executablePath: process.env.BROWSER_PATH }
      : { channel: "msedge" },
  );
  const page = await browser.newPage({ viewport: { width: 1320, height: 870 } });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (id) => page.click("#" + id);
  const fill = (id, text) => page.fill("#" + id, text);
  const read = (id) => page.innerText("#" + id);
  await page.goto(url);

  if (process.env.CAPTURE === "1") await page.screenshot({ path: "preview.png", fullPage: true });
  await click("rotate");
  assert.match(await read("size"), /1000 × 1600/);
  await page.selectOption("#crop", "1");
  assert.match(await read("size"), /1000 × 1000/);
  await click("undo");
  assert.match(await read("size"), /1000 × 1600/);
  const file = await page.locator("#canvas").screenshot();
  await page.setInputFiles("#upload", { name: "local.png", mimeType: "image/png", buffer: file });
  await page.getByText("local.png").waitFor();
  const d = page.waitForEvent("download");
  await click("download");
  assert.equal((await d).suggestedFilename(), "PixelForge.png");
  await page.setViewportSize({ width: 390, height: 840 });
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    "Mobile overflow",
  );
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser?.close();
  server.kill();
}
