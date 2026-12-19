// Run only against the private, native stage preview, not the Flash player:
//   BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/ \
//   BVN_SCREENSHOT_DIR=/path/to/output CHROMIUM_PATH=/path/to/chromium \
//   node play/html5/tests/original-stage.browser.mjs
// This probe checks verified-ready rendering, not pixel parity with Flash or
// actual phone hardware. Missing fixtures must never produce a screenshot.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const urlArg = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!urlArg) throw new Error("Set BVN_PREVIEW_URL to the native stage preview URL.");
if (!process.env.BVN_SCREENSHOT_DIR) throw new Error("Set BVN_SCREENSHOT_DIR to the screenshot output directory.");
const target = new URL(urlArg);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password,
  "The preview URL must be HTTP(S) with no embedded credentials.");
assert(!target.hash, "The preview URL must not contain a fragment.");
const outDir = resolve(process.env.BVN_SCREENSHOT_DIR);
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "20000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const { chromium } = createRequire(import.meta.url)("playwright");

const flashResource = /(?:\.swf(?:[/?#]|$)|\.spl(?:[/?#]|$)|ruffle|swfobject|shockwave)/i;
const flashMime = /(?:shockwave-flash|futuresplash)/i;
const profiles = [
  { name: "desktop", width: 1280, height: 900, mobile: false },
  { name: "mobile-portrait", width: 390, height: 844, mobile: true },
  { name: "mobile-landscape", width: 844, height: 390, mobile: true },
];

const hex = bytes => createHash("sha256").update(bytes).digest("hex");
const reportPath = url => {
  try { return new URL(url).pathname; }
  catch { return "(invalid URL)"; }
};

async function capture(browser, profile) {
  const { width, height, mobile, name } = profile;
  const context = await browser.newContext({
    viewport: { width, height },
    screen: { width, height },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: "block",
    acceptDownloads: false,
  });
  try {
    const violations = new Set();
    function invalidRequest(raw) {
      const request = new URL(raw);
      // Query flags may legitimately contain names of reference files, so
      // classify the payload path, not arbitrary query values.
      if (request.origin !== target.origin) return "unexpected off-origin request";
      try {
        if (flashResource.test(decodeURIComponent(request.pathname))) return "Flash/Ruffle request";
      } catch {
        return "invalid encoded request path";
      }
      return null;
    }
    await context.route("**/*", async route => {
      const url = route.request().url();
      const reason = invalidRequest(url);
      if (!reason) return route.continue();
      violations.add(reason + ": " + reportPath(url));
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    page.on("request", request => {
      const reason = invalidRequest(request.url());
      if (reason) violations.add(reason + ": " + reportPath(request.url()));
    });
    page.on("response", response => {
      const mime = response.headers()["content-type"] || "";
      const path = reportPath(response.url());
      if (flashMime.test(mime)) violations.add("Flash response MIME type: " + path);
      if (response.status() >= 400 && path !== "/favicon.ico") {
        violations.add("HTTP " + response.status() + ": " + path);
      }
    });
    page.on("pageerror", error => violations.add("Unhandled page error: " + error.name));
    page.on("websocket", () => violations.add("Unexpected WebSocket"));

    const response = await page.goto(target.toString(), { waitUntil: "load", timeout });
    assert(response?.ok(), name + ": could not load the preview page.");
    await page.waitForFunction(() => {
      const canvas = document.querySelector("canvas#duel");
      return /^(?:ready|missing|error|failed|rejected|unavailable)$/.test(canvas?.dataset.assetState || "");
    }, undefined, { timeout });
    assert.equal(await page.locator("canvas#duel").getAttribute("data-asset-state"), "ready",
      name + ": original fixtures are missing or failed verification.");
    await page.waitForFunction(() => Boolean(window.bvnPreviewEvidence), undefined, { timeout });

    const data = await page.evaluate(() => {
      const canvas = document.querySelector("canvas#duel");
      if (canvas.width !== 800 || canvas.height !== 600) throw new Error("Wrong backing canvas dimensions.");
      const evidence = window.bvnPreviewEvidence;
      const box = canvas.getBoundingClientRect();
      const style = getComputedStyle(canvas);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("The #duel element is not a 2D canvas.");
      const bitmap = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const palette = new Set();
      let opaque = 0, sampled = 0;
      for (let y = 0; y < canvas.height; y += 5) {
        for (let x = 0; x < canvas.width; x += 5) {
          const i = 4 * (canvas.width * y + x);
          sampled++;
          if (bitmap[i + 3] === 255) {
            opaque++;
            palette.add((bitmap[i] << 16) | (bitmap[i + 1] << 8) | bitmap[i + 2]);
          }
        }
      }

      return {
        title: document.title,
        assetState: canvas.dataset.assetState,
        source: canvas.dataset.source ?? document.body.dataset.source,
        evidence: {
          renderer: evidence.renderer,
          scene: evidence.scene,
          reference: evidence.reference,
          fighters: Array.isArray(evidence.fighters) ? [...evidence.fighters] : null,
        },
        width: canvas.width, height: canvas.height,
        visible: style.display !== "none" && style.visibility === "visible" && Number(style.opacity) > 0,
        bounds: { x: box.x, y: box.y, right: box.right, bottom: box.bottom, width: box.width, height: box.height },
        viewportWidth: innerWidth, viewportHeight: innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        touchPoints: navigator.maxTouchPoints,
        flashNode: Boolean(document.querySelector("object,embed,applet,param[name='movie' i]")),
        frame: window.frames.length > 0,
        flashGlobal: Boolean(window.RufflePlayer || window.swfobject),
        palette: palette.size, opacity: opaque / sampled,
        png: canvas.toDataURL("image/png"),
      };
    });

    assert.match(data.title, /\bBVN 3\.3\b/, name + ": wrong page title.");
    assert.equal(data.assetState, "ready", name + ": asset state changed during the probe.");
    assert.equal(data.source, "bvn-3.3", name + ": wrong source tag.");
    assert.deepEqual(data.evidence, { renderer: "canvas2d", scene: "xianshi", reference: "BVN 3.3",
      fighters: ["ichigo", "naruto"] }, name + ": unexpected original-scene evidence.");
    assert.deepEqual([data.width, data.height], [800, 600], name + ": wrong backing canvas dimensions.");
    assert(data.visible && data.bounds.width >= 240 && data.bounds.height >= 180, name + ": native canvas is not visibly displayed.");
    assert(Math.abs(data.bounds.width / data.bounds.height - 4 / 3) < 0.02, name + ": canvas CSS is stretched.");
    assert.equal(data.viewportWidth, width, name + ": CSS viewport width is not the expected width.");
    assert.equal(data.viewportHeight, height, name + ": CSS viewport height is not the expected height.");
    assert(data.bounds.x >= -1 && data.bounds.y >= -1 && data.bounds.right <= width + 1 && data.bounds.bottom <= height + 1,
      name + ": the visible canvas clips or overflows the viewport.");
    assert(data.scrollWidth <= width + 1, name + ": horizontal page overflow.");
    assert.equal(data.touchPoints > 0, mobile, name + ": touch emulation is not configured as expected.");
    assert(!data.flashNode && !data.flashGlobal && !data.frame, name + ": plugin player or unexpected frame present.");
    assert(data.palette >= 32 && data.opacity >= 0.6, name + ": backing canvas is transparent, blank or flat.");
    assert.match(data.png, /^data:image\/png;base64,/, name + ": canvas bitmap readback did not produce PNG.");
    const bitmap = Buffer.from(data.png.slice(data.png.indexOf(",") + 1), "base64");
    assert(bitmap.length > 500, name + ": canvas bitmap payload is suspiciously small.");
    assert.deepEqual([...violations], [], name + ": the native preview made a prohibited or failed request.");

    const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
    assert.deepEqual([...violations], [], name + ": the preview made a prohibited or failed request during capture.");
    return {
      name,
      png,
      evidence: {
        profile: name, viewport: [width, height], touchEmulated: mobile,
        canvas: [data.width, data.height], verifiedScene: data.evidence,
        sampledOpaquePaletteSize: data.palette,
        readbackPngSha256: hex(bitmap), screenshotSha256: hex(png),
      },
    };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const captures = [];
try {
  for (const profile of profiles) captures.push(await capture(browser, profile));
} finally {
  await browser.close();
}

// The capture directory is created only after all three profiles pass; no
// partial results should look like an accepted visual checkpoint.
await mkdir(outDir, { recursive: true });
const runDir = await mkdtemp(resolve(outDir, "bvn33-original-stage-"));
try {
  for (const capture of captures) {
    await writeFile(resolve(runDir, capture.name + ".png"), capture.png, { flag: "wx" });
  }
  await writeFile(resolve(runDir, "evidence.json"), JSON.stringify(captures.map(({ evidence }) => evidence), null, 2) + "\n",
    { flag: "wx" });
} catch (error) {
  await rm(runDir, { force: true, recursive: true });
  throw error;
}
console.log("PASS: native stage preview visual evidence (not a Flash pixel-parity comparison).");
console.log(runDir);
