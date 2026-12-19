// Requires Playwright, verified original scene plus jump assets, and Chromium.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/?mode=jump CHROMIUM_PATH=/path/to/chromium \
//   node play/html5/tests/stock-jump.browser.mjs
// Optionally set BVN_JUMP_SCREENSHOT_DIR. Files are written only after all
// three profiles complete the entire natural jump and land successfully.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const urlArg = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!urlArg) throw new Error("Set BVN_PREVIEW_URL to the verified native jump preview URL.");
const target = new URL(urlArg);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no embedded credentials or fragment.");
const modes = target.searchParams.getAll("mode");
assert(modes.length === 0 || (modes.length === 1 && modes[0] === "jump"), "The preview must use mode=jump.");
if (!modes.length) target.searchParams.set("mode", "jump");
const screenshotDir = process.env.BVN_JUMP_SCREENSHOT_DIR ? resolve(process.env.BVN_JUMP_SCREENSHOT_DIR) : null;
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "7000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const { chromium } = createRequire(import.meta.url)("playwright");

const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const F = Object.freeze({ idle: 1, windup: 54, launch: 59, midair: 64, drop: 69, land: 74, landEnd: 78 });
const near = (number, expected, where) => assert(Math.abs(number - expected) <= 1e-6,
  where + ": " + number + " !== " + expected);
const sha256 = data => createHash("sha256").update(data).digest("hex");

async function readTrace(page) {
  const snap = await page.evaluate(() => {
    const value = window.bvnJumpEvidence;
    if (!value) return null;
    const d = Object.getOwnPropertyDescriptor(window, "bvnJumpEvidence");
    return {
      scope: value.scope, actor: value.actor, rows: value.rows,
      readOnly: d?.configurable === false && (d.writable === false || (typeof d.get === "function" && !d.set)),
      immutable: Object.isFrozen(value) && Array.isArray(value.rows) && Object.isFrozen(value.rows)
        && value.rows.every(r => Object.isFrozen(r)),
    };
  });
  if (!snap) return null;
  assert.equal(snap.scope, "stock-natural-jump", "Only the controlled natural-jump scope is accepted.");
  assert.equal(snap.actor, "ichigo", "Only first-form Ichigo is accepted.");
  assert(snap.immutable && snap.readOnly, "Jump evidence must be an immutable read-only trace.");
  const { rows } = snap;
  assert(rows.length <= 480, "The diagnostic jump trace must be bounded.");
  for (let i = 0; i < rows.length; ++i) {
    const r = rows[i];
    assert(Number.isSafeInteger(r.tick) && r.tick >= 0, "Invalid jump tick.");
    assert([r.x, r.y, r.vy].every(Number.isFinite), "Non-finite jump position or velocity.");
    assert(Number.isInteger(r.frame) && r.frame > 0, "Invalid source frame.");
    assert(Number.isInteger(r.jumpTimes) && r.jumpTimes >= 0 && r.jumpTimes <= 2, "Invalid stock jump counter.");
    for (const k of ["jump", "inAir", "animation"]) assert.equal(typeof r[k], "boolean", "Missing " + k + " witness.");
    assert(["idle", "walk", "jump", "fall", "land"].includes(r.action), "Invalid stock-jump action.");
    if (i) {
      assert.equal(r.tick, rows[i - 1].tick + 1, "Missing or duplicated world step.");
      assert.notEqual(r.animation, rows[i - 1].animation, "Expected alternating 60 Hz world / 30 Hz animation callbacks.");
    }
  }
  return rows;
}

async function waitTrace(page, condition, label) {
  const deadline = performance.now() + timeout;
  do {
    const rows = await readTrace(page);
    if (rows && condition(rows)) return rows;
    await delay(12);
  } while (performance.now() < deadline);
  throw new Error(label + ": no matching verified jump trace.");
}

function nativeRequest(raw) {
  try {
    const u = new URL(raw);
    return u.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(u.pathname));
  } catch {
    return false;
  }
}

async function run(browser, { name, width, height, mobile }) {
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const problems = new Set();
    await context.route("**/*", async route => {
      if (nativeRequest(route.request().url())) return route.continue();
      problems.add("Flash/Ruffle release or off-origin request");
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    page.on("request", request => {
      if (!nativeRequest(request.url())) problems.add("Flash/Ruffle release or off-origin request");
    });
    page.on("response", response => {
      if (/(?:shockwave-flash|futuresplash)/i.test(response.headers()["content-type"] || "")) {
        problems.add("Flash MIME response");
      }
      const path = new URL(response.url()).pathname;
      if (response.status() >= 400 && path !== "/favicon.ico") problems.add("HTTP " + response.status() + " " + path);
    });
    page.on("pageerror", error => problems.add("Unhandled page error: " + error.name));
    page.on("websocket", () => problems.add("Unexpected WebSocket"));

    assert((await page.goto(target.toString(), { waitUntil: "load", timeout }))?.ok(), name + ": preview navigation failed.");
    await page.waitForFunction(() => /^(?:ready|not-ready|missing|failed|error)$/.test(
      document.querySelector("canvas#duel")?.dataset.assetState || ""), undefined, { timeout });
    assert.equal(await page.locator("canvas#duel").getAttribute("data-asset-state"), "ready", name + ": base original assets failed.");
    const pageEvidence = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight],
      touch: navigator.maxTouchPoints > 0,
      native: document.querySelector("#duel")?.dataset.renderer === "native-html5"
        && window.bvnPreviewEvidence?.renderer === "canvas2d"
        && window.bvnPreviewEvidence?.scene === "xianshi"
        && window.bvnPreviewEvidence?.reference === "BVN 3.3",
      plugin: Boolean(document.querySelector("object,embed,applet"))
        || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
    }));
    assert.deepEqual(pageEvidence.viewport, [width, height], name + ": wrong viewport.");
    assert.equal(pageEvidence.touch, mobile, name + ": wrong Chromium input emulation.");
    assert(pageEvidence.native && !pageEvidence.plugin, name + ": not the original-assets native Xianshi preview.");

    const groundedIdle = row => row.action === "idle" && row.frame === F.idle
      && !row.inAir && !row.jump && row.vy === 0 && row.jumpTimes === 2;
    const old = (await waitTrace(page, rows => rows.length >= 2 && rows.slice(-2).every(groundedIdle),
      name + ": jump add-on missing or idle not established")).at(-1);
    near(old.x, 374.1, name + " Ichigo opening X");
    near(old.y, 570, name + " Xianshi main-floor Y");

    const cdp = mobile ? await context.newCDPSession(page) : null;
    async function down() {
      if (!mobile) return page.keyboard.down("k");
      const button = page.locator('[data-key="KeyK"]:visible');
      const box = await button.boundingBox({ timeout });
      assert(box && box.width >= 36 && box.height >= 36, name + ": missing or undersized K touch control.");
      const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
      assert(x > 0 && x < width && y > 0 && y < height, name + ": K touch control outside the viewport.");
      return cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart", touchPoints: [{ id: 1, x, y, radiusX: 5, radiusY: 5 }],
      });
    }
    const release = () => mobile
      ? cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
      : page.keyboard.up("k");
    const readCanvas = () => page.locator("#duel").evaluate(canvas => canvas.toDataURL("image/png"));
    const idleBitmap = screenshotDir ? await readCanvas() : null;
    const input = rows => rows.find(r => r.tick > old.tick && r.jump && r.frame === F.windup);
    let press;
    try {
      await down();
      const afterPress = await waitTrace(page, input, name + ": K never reached F54");
      press = input(afterPress);
    } finally {
      await release(); // A held K may legitimately take the source double-jump branch.
    }

    const airborne = rows => rows.find(r => r.tick > press.tick && r.inAir && r.frame === F.midair && r.y <= old.y - 100);
    let capture = null;
    if (screenshotDir) {
      const ready = await waitTrace(page, rows => airborne(rows) && rows.at(-1).inAir
        && rows.at(-1).frame === F.midair && rows.at(-1).y <= old.y - 100,
      name + ": authentic F64 jump frame never reached for capture");
      const before = ready.at(-1);
      const bitmap = await readCanvas();
      assert(bitmap.startsWith("data:image/png;base64,") && bitmap !== idleBitmap,
        name + ": active jump did not change the verified visible canvas.");
      const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
      const after = (await readTrace(page))?.at(-1);
      assert(after && after.inAir && after.frame === F.midair && after.y < old.y - 70,
        name + ": airborne original frame did not remain visible through screenshot capture.");
      capture = { png, startTick: before.tick, endTick: after.tick, frame: F.midair, sha256: sha256(png) };
    }

    const idleAgain = rows => {
      const launch = rows.find(r => r.tick > press.tick && r.frame === F.launch);
      return !!launch && rows.some(r => r.tick >= launch.tick + 66 && groundedIdle(r));
    };
    const all = await waitTrace(page, idleAgain, name + ": no completed landing and idle recovery");
    const start = all.findIndex(r => r.tick === press.tick);
    assert(start > 0 && groundedIdle(all[start - 1]), name + ": trace lost the idle-to-K input edge.");
    const launchIndex = all.findIndex((r, idx) => idx > start && r.frame === F.launch);
    assert(launchIndex > start, name + ": source launch was not reached.");
    const launch = all[launchIndex];
    assert(launch.animation, name + ": F59 was not entered on an animation callback.");
    const pre = all.slice(start, launchIndex);
    assert(pre.every(r => r.frame === F.windup && r.action === "jump" && !r.inAir && r.jumpTimes === 2 && r.vy === 0),
      name + ": F54 windup moved, spent an early jump or had the wrong action.");
    assert.equal([...pre, launch].filter(r => r.animation).length, 2, name + ": wrong F54-to-F59 delay.");
    const arc = all.slice(launchIndex, launchIndex + 67);
    assert.equal(arc.length, 67, name + ": missed part of the arc after launch.");
    for (const r of [...pre, ...arc]) near(r.x, old.x, name + " stationary X @tick " + r.tick);
    for (const r of [...pre, launch]) near(r.y, old.y, name + " stationary pre-launch Y @tick " + r.tick);
    assert(!launch.inAir && launch.jumpTimes === 1, name + ": launch must spend one jump before becoming airborne.");
    near(launch.vy, -15, name + " raw launch Y velocity");
    assert(arc.slice(1, 58).every(r => r.inAir && r.jumpTimes === 1), name + ": arc was interrupted or triggered a second jump.");
    assert(arc.slice(5).every(r => !r.jump), name + ": K was not released in time for a first-jump-only test.");

    // Independent original velocity sequence: at 60 Hz each step spends half
    // the old raw velocity, then subtracts 0.5 from its ascending magnitude.
    for (let n = 1; n <= 30; ++n) {
      const wantY = old.y - 7.5 * n + 0.125 * n * (n - 1);
      near(arc[n].y, wantY, name + " rising world " + n + " position");
      near(arc[n].vy, -15 + 0.5 * n, name + " rising world " + n + " raw velocity");
      assert.equal(arc[n].frame, n < 20 ? F.launch : F.midair, name + ": wrong authored ascent frame at world " + n);
    }
    const apex = arc[30];
    near(old.y - apex.y, 116.25, name + " original apex height");
    let descentY = apex.y;
    for (let n = 1; n <= 27; ++n) {
      descentY += Math.min(0.6 * n, 12) / 2;
      const r = arc[30 + n];
      near(r.y, descentY, name + " descending world " + n + " position");
      near(r.vy, 0, name + " descending raw primary velocity");
      assert.equal(r.frame, F.midair, name + ": natural descent uses F64, not the ledge-drop F69.");
    }

    const landed = arc[58];
    near(landed.y, old.y, name + " actual main-floor landing");
    assert(!landed.inAir && landed.action === "land" && landed.vy === 0 && landed.jumpTimes === 2,
      name + ": floor contact did not restore the source landing action and jump count.");
    assert.equal(landed.frame, F.land + Number(landed.animation), name + ": missing F74/same-world F75 landing start.");
    for (let n = 59; n <= 65; ++n) {
      const r = arc[n], prior = arc[n - 1];
      near(r.y, old.y, name + " landing animation ground position");
      assert(!r.inAir && r.action === "land", name + ": became airborne again during landing animation.");
      assert.equal(r.frame, Math.min(F.landEnd, prior.frame + Number(r.animation)),
        name + ": landing animation skipped an original frame.");
    }
    assert.equal(arc[65].frame, F.landEnd, name + ": no verified F78 before the return to idle.");
    assert(groundedIdle(arc[66]), name + ": F79 callback did not return to idle F1.");
    if (capture) assert(capture.startTick > launch.tick && capture.endTick < landed.tick,
      name + ": screenshot was not captured within the verified airborne interval.");
    assert.deepEqual([...problems], [], name + ": native preview resource or runtime errors.");

    return {
      profile: name, viewport: [width, height], input: mobile ? "Chromium simulated touch" : "browser keyboard",
      pressTick: press.tick, launchTick: launch.tick, firstAirTick: arc[1].tick, apexTick: apex.tick,
      x: old.x, groundY: old.y, apexY: apex.y, height: old.y - apex.y,
      landingTick: landed.tick, landingFrame: landed.frame, idleTick: arc[66].tick,
      sourceFrames: [...new Set([...pre, ...arc].map(r => r.frame))],
      capture,
    };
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
  result: "pass", scope: "first-form Ichigo first natural K jump on the main floor only",
  profiles: passes.map(({ capture, ...result }) => {
    if (!capture) return result;
    const { png: _png, ...screenshot } = capture;
    return { ...result, screenshot };
  }),
};
if (screenshotDir) {
  assert(passes.every(pass => pass.capture), "Not all profiles have a verified active capture.");
  await mkdir(screenshotDir, { recursive: true });
  const runDir = await mkdtemp(resolve(screenshotDir, "bvn33-stock-jump-"));
  try {
    for (const { profile, capture } of passes) {
      await writeFile(resolve(runDir, profile + ".png"), capture.png, { flag: "wx" });
    }
    report.captureDirectory = runDir;
    await writeFile(resolve(runDir, "evidence.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(runDir, { force: true, recursive: true });
    throw error;
  }
}
console.log(JSON.stringify(report, null, 2));
