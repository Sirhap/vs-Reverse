// Requires Playwright and a Chromium executable or installed Playwright browser.
// CHROMIUM_PATH=/path/to/chromium node play/html5/tests/touch-controls.browser.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const executablePath = process.argv.slice(2).find(arg => arg !== "--") || process.env.CHROMIUM_PATH;
const adapter = await readFile(new URL("../core/touch-controls.mjs", import.meta.url));
const fixture = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Touch input fixture</title>
<div id="touch">
  <button id="a" data-key="KeyA" style="width:64px;height:64px">A</button>
  <button id="j" data-key="KeyJ" style="width:64px;height:64px">J</button>
</div>
<script type="module">
import { bindSampledTouchControls } from "/touch.mjs";
window.touch = bindSampledTouchControls(document.querySelector("#touch"));
</script></html>`;

const server = createServer((request, response) => {
  if (request.url === "/touch.mjs") {
    response.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" }).end(adapter);
  } else if (request.url === "/") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(fixture);
  } else {
    response.writeHead(404).end();
  }
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
try {
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ executablePath });
  try {
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        await page.goto(origin);
        await page.waitForFunction(() => Boolean(window.touch));
        const cdp = await context.newCDPSession(page);

        async function dispatch(type, ids) {
          const touchPoints = await Promise.all(ids.map(async id => {
            const box = await page.locator(id === 1 ? "#a" : "#j").boundingBox();
            assert(box, "A touch control must be visible");
            return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 };
          }));
          await cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
        }
        function expectPressed(id, pressed) {
          // Dispatch can be acknowledged before its browser DOM events land.
          return page.locator(id + '[aria-pressed="' + pressed + '"]').waitFor({ state: "attached", timeout: 2500 });
        }
        async function expectSample(...expected) {
          assert.deepEqual(await page.evaluate(() => [...window.touch.sample()].sort()), expected.sort());
        }

        await dispatch("touchStart", [1, 2]);
        await expectPressed("#a", true);
        await expectPressed("#j", true);
        await expectSample("KeyA", "KeyJ");
        await expectSample("KeyA", "KeyJ");

        await dispatch("touchCancel", []);
        await expectPressed("#a", false);
        await expectPressed("#j", false);
        await expectSample();

        await dispatch("touchStart", [2]);
        await expectPressed("#j", true);
        await dispatch("touchEnd", []);
        await expectPressed("#j", false);
        await expectSample("KeyJ");
        await expectSample();

        await dispatch("touchStart", [1]);
        await expectPressed("#a", true);
        await page.evaluate(() => window.touch.setEnabled(false));
        await expectPressed("#a", false);
        await expectSample();
        await dispatch("touchEnd", []);
        console.log(`PASS ${viewport.width}×${viewport.height}: multi-touch, cancellation, one-shot tap, and disabling`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  await new Promise(resolve => server.close(resolve));
}
