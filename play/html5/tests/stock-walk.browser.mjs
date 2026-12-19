// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/ CHROMIUM_PATH=/path/to/chromium \
//   node play/html5/tests/stock-walk.browser.mjs
// Needs the verified stock-ground-walk preview and Playwright. This script
// sends actual browser key/touch input. The private witness is read-only; no
// game clock mocking, positioning, RNG changes or synthetic art are permitted.
// Set BVN_WALK_SCREENSHOT_DIR to also retain screenshots from verified active
// rightward movement. No screenshot files are written unless every profile passes.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const urlArg = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!urlArg) throw new Error("Set BVN_PREVIEW_URL to the verified native walk preview URL.");
const target = new URL(urlArg);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no private credentials or fragment.");
const modes = target.searchParams.getAll("mode");
assert(modes.length === 0 || (modes.length === 1 && modes[0] === "walk"), "The preview must use mode=walk.");
if (!modes.length) target.searchParams.set("mode", "walk");
const screenshotDir = process.env.BVN_WALK_SCREENSHOT_DIR ? resolve(process.env.BVN_WALK_SCREENSHOT_DIR) : null;
const sha256 = data => createHash("sha256").update(data).digest("hex");
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "7000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const { chromium } = createRequire(import.meta.url)("playwright");

const speed = 3; // Stock Ichigo, source moveLeft/moveRight without secondary input.
const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const neutral = row => !row.left && !row.right;
const pressing = (row, direction) => direction === 1 ? row.right && !row.left : row.left && !row.right;
const almost = (value, target, label) => assert(Math.abs(value - target) <= 1e-6, label + ": " + value + " !== " + target);

async function readWalkRows(page) {
  const snap = await page.evaluate(() => {
    const value = window.bvnWalkEvidence;
    if (!value) return null;
    const descriptor = Object.getOwnPropertyDescriptor(window, "bvnWalkEvidence");
    return {
      scope: value.scope,
      actor: value.actor,
      globalReadOnly: descriptor?.configurable === false
        && (descriptor.writable === false || (typeof descriptor.get === "function" && !descriptor.set)),
      immutable: Object.isFrozen(value) && Array.isArray(value.rows) && Object.isFrozen(value.rows)
        && value.rows.every(row => Object.isFrozen(row)),
      rows: value.rows,
    };
  });
  if (!snap) return null;
  assert.equal(snap.scope, "stock-ground-walk", "Wrong witness scope.");
  assert.equal(snap.actor, "ichigo", "This test is for first-form Ichigo, not a substitute actor.");
  assert(snap.globalReadOnly && snap.immutable, "The browser evidence must not expose writable state.");
  assert(Array.isArray(snap.rows), "The walk witness lacks its bounded tick trace.");
  for (let i = 0; i < snap.rows.length; ++i) {
    const r = snap.rows[i];
    assert(Number.isSafeInteger(r.tick) && r.tick >= 0, "Invalid walk tick.");
    if (i) assert.equal(r.tick, snap.rows[i - 1].tick + 1, "Missing or duplicated steps in the walk trace.");
    assert([r.x, r.y, r.vx].every(Number.isFinite), "Non-finite walk state.");
    assert(r.facing === -1 || r.facing === 1, "Invalid walk facing.");
    assert(Number.isInteger(r.frame) && r.frame > 0, "Invalid authored frame marker.");
    assert(typeof r.left === "boolean" && typeof r.right === "boolean", "The witness lacks sampled input flags.");
  }
  return snap.rows;
}

async function untilRows(page, ready, label) {
  const deadline = performance.now() + timeout;
  do {
    const rows = await readWalkRows(page);
    if (rows && ready(rows)) return rows;
    await delay(16);
  } while (performance.now() < deadline);
  throw new Error(label + ": no matching verified walk trace.");
}

function flashPath(url) {
  try { return /(?:\.swf(?:\/|$)|\.spl(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(new URL(url).pathname)); }
  catch { return true; }
}

async function run(browser, { name, width, height, mobile }) {
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const problems = new Set();
    const classify = raw => new URL(raw).origin !== target.origin || flashPath(raw);
    await context.route("**/*", async route => {
      if (!classify(route.request().url())) return route.continue();
      problems.add("Flash/Ruffle or off-origin request");
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    page.on("request", req => { if (classify(req.url())) problems.add("Flash/Ruffle or off-origin request"); });
    page.on("response", response => {
      if (/(?:shockwave-flash|futuresplash)/i.test(response.headers()["content-type"] || "")) {
        problems.add("Flash response MIME");
      }
      // A missing optional walk pack should instead produce a clear readiness
      // error below. In a passing walk, requests other than favicon must succeed.
      const path = new URL(response.url()).pathname;
      if (response.status() >= 400 && path !== "/favicon.ico") problems.add("HTTP " + response.status() + " " + path);
    });
    page.on("pageerror", error => problems.add("Unhandled page error: " + error.name));
    page.on("websocket", () => problems.add("Unexpected WebSocket"));

    const response = await page.goto(target.toString(), { waitUntil: "load", timeout });
    assert(response?.ok(), name + ": preview failed to load.");
    await page.waitForFunction(() => {
      const canvas = document.querySelector("canvas#duel");
      const state = canvas?.dataset.assetState;
      return /^(?:ready|not-ready|missing|failed|error)$/.test(state || "");
    }, undefined, { timeout });
    assert.equal(await page.locator("canvas#duel").getAttribute("data-asset-state"), "ready", name + ": base scene art is unverified.");
    const layout = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight], hasTouch: navigator.maxTouchPoints > 0,
      native: document.querySelector("#duel")?.dataset.renderer === "native-html5"
        && window.bvnPreviewEvidence?.renderer === "canvas2d"
        && window.bvnPreviewEvidence?.scene === "xianshi"
        && window.bvnPreviewEvidence?.reference === "BVN 3.3",
      plugin: Boolean(document.querySelector("object,embed,applet")) || Boolean(window.RufflePlayer || window.swfobject),
    }));
    assert.deepEqual(layout.viewport, [width, height], name + ": wrong viewport.");
    assert.equal(layout.hasTouch, mobile, name + ": wrong Chromium input emulation.");
    assert(layout.native && !layout.plugin, name + ": not the verified native Xianshi preview.");

    const quiet = rows => rows.length >= 2 && rows.slice(-2).every(r => neutral(r) && r.vx === 0);
    let before = (await untilRows(page, quiet, name + ": no walk add-on or neutral opening")).at(-1);
    const groundY = before.y;
    const cdp = mobile ? await context.newCDPSession(page) : null;
    const movement = [];
    let current;
    let screenshot = null;
    const canvasReadback = () => page.locator("#duel").evaluate(canvas => canvas.toDataURL("image/png"));

    async function down(direction) {
      const key = direction === 1 ? "d" : "a";
      if (mobile) {
        const button = page.locator('[data-key="Key' + key.toUpperCase() + '"]:visible');
        const box = await button.boundingBox({ timeout });
        assert(box && box.width >= 36 && box.height >= 36, name + ": missing or undersized movement control.");
        const x = Math.round(box.x + box.width / 2);
        const y = Math.round(box.y + box.height / 2);
        assert(x > 0 && x < width && y > 0 && y < height, name + ": movement control outside the viewport.");
        current = key;
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart", touchPoints: [{ id: 1, x, y, radiusX: 5, radiusY: 5 }],
        });
      } else {
        current = key;
        await page.keyboard.down(key);
      }
    }

    async function up() {
      if (!current) return;
      if (mobile) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      else await page.keyboard.up(current);
      current = undefined;
    }

    for (const direction of [1, -1]) {
      const firstPress = rows => rows.findIndex(r => r.tick > before.tick && pressing(r, direction));
      const releaseIndex = rows => {
        const idx = firstPress(rows);
        return idx > 0 ? rows.findIndex((r, i) => i > idx && neutral(r)) : -1;
      };
      let held;
      const captureThisLeg = screenshotDir && direction === 1;
      const idleBitmap = captureThisLeg ? await canvasReadback() : null;
      try {
        await down(direction);
        held = await untilRows(page, rows => {
          const start = firstPress(rows);
          return start > 0 && rows.slice(start, start + 5).filter(r => pressing(r, direction)).length === 5;
        }, name + ": movement input did not reach five game ticks");
        if (captureThisLeg) {
          const active = held.at(-1);
          assert(pressing(active, direction) && active.frame >= 10 && active.frame <= 25,
            name + ": no active authored walk frame before screenshot.");
          const movingBitmap = await canvasReadback();
          assert(movingBitmap.startsWith("data:image/png;base64,") && movingBitmap !== idleBitmap,
            name + ": backing canvas did not paint a change for verified movement.");
          const png = await page.screenshot({ fullPage: false, animations: "disabled", timeout });
          const after = (await readWalkRows(page))?.at(-1);
          assert(after && pressing(after, direction) && after.frame >= 10 && after.frame <= 25,
            name + ": movement did not remain active through screenshot capture.");
          screenshot = { png, fromTick: active.tick, toTick: after.tick, sha256: sha256(png) };
        }
      } finally {
        await up();
      }
      const firstHeld = held[firstPress(held)];
      const complete = await untilRows(page, rows => {
        const released = releaseIndex(rows);
        return released > 0 && rows.length >= released + 3;
      }, name + ": release did not reach three game ticks");
      const start = firstPress(complete);
      assert(start > 0 && complete[start].tick === firstHeld.tick, name + ": the trace lost the actual input edge.");
      const cut = releaseIndex(complete);
      const previous = complete[start - 1];
      const walking = complete.slice(start, cut);
      const released = complete.slice(cut, cut + 3);
      assert(neutral(previous) && previous.vx === 0 && walking.length >= 5, name + ": no clean idle-to-walk transition.");

      // The original physics applies the preceding tick's velocity, then
      // samples movement and stores the next velocity. This catches immediate
      // displacement at first input and stale velocity after release.
      const trace = [...walking, ...released];
      let prior = previous;
      for (const row of trace) {
        almost(row.x - prior.x, prior.vx, name + " old-velocity displacement @tick " + row.tick);
        almost(row.y, groundY, name + " ground Y @tick " + row.tick);
        assert.equal(row.facing, direction, name + ": source facing did not follow this walk.");
        prior = row;
      }
      for (const row of walking) {
        assert(pressing(row, direction), name + ": foreign input within this walk.");
        almost(row.vx, direction * speed, name + ": authored walk speed");
        assert(row.frame === 1 || (row.frame >= 10 && row.frame <= 25), name + ": unexpected first-form walk source frame.");
      }
      assert(walking.some(r => r.frame >= 10 && r.frame <= 25), name + ": movement was not painted with authored walk frames.");
      for (const row of released) {
        assert(neutral(row), name + ": release did not clear the sampled input.");
        almost(row.vx, 0, name + ": velocity retained after release");
      }
      movement.push({
        direction: direction === 1 ? "right" : "left", firstInputTick: walking[0].tick,
        releaseTick: released[0].tick, startX: previous.x, endX: released.at(-1).x,
        groundY, sampledWalkFrames: [...new Set(walking.map(row => row.frame))],
      });
      before = released.at(-1);
    }

    assert.deepEqual([...problems], [], name + ": unexpected resource or runtime errors.");
    return { profile: name, viewport: [width, height], input: mobile ? "Chromium simulated touch" : "browser keyboard",
      movement, screenshot };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const passes = [];
try {
  for (const profile of profiles) passes.push(await run(browser, profile));
} finally {
  await browser.close();
}
const report = {
  result: "pass", scope: "first-form Ichigo ground walking only",
  profiles: passes.map(({ screenshot, ...record }) => ({
    ...record,
    ...(screenshot ? { screenshot: { fromTick: screenshot.fromTick, toTick: screenshot.toTick,
      sha256: screenshot.sha256 } } : {}),
  })),
};
if (screenshotDir) {
  assert(passes.every(pass => pass.screenshot), "No screenshot files may be written for an incomplete capture.");
  await mkdir(screenshotDir, { recursive: true });
  const runDir = await mkdtemp(resolve(screenshotDir, "bvn33-stock-walk-"));
  try {
    for (const { profile, screenshot } of passes) {
      await writeFile(resolve(runDir, profile + ".png"), screenshot.png, { flag: "wx" });
    }
    report.captureDirectory = runDir;
    await writeFile(resolve(runDir, "evidence.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(runDir, { force: true, recursive: true });
    throw error;
  }
}
console.log(JSON.stringify(report, null, 2));
