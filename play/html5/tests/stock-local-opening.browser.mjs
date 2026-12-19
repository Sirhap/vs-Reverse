// Verifies the signed original ROUND/FIGHT banner rehearsal and its real
// local-duel gates, not the original fighter entrance or round transitions.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/?mode=local-duel\&opening=original \
// CHROMIUM_PATH=/path/to/chromium node play/html5/tests/stock-local-opening.browser.mjs
// BVN_ROUND_OPENING_SCREENSHOT_DIR enables browser-clock stepping to retain
// exactly real F58 captures after every whole opening has passed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const rawUrl = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!rawUrl) throw new Error("Set BVN_PREVIEW_URL to the signed native original-opening rehearsal.");
const target = new URL(rawUrl);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no embedded credentials or fragment.");
for (const [key, expected] of [["mode", "local-duel"], ["opening", "original"]]) {
  const given = target.searchParams.getAll(key);
  assert(given.length === 0 || (given.length === 1 && given[0] === expected), "Unexpected " + key + " query.");
  target.searchParams.set(key, expected);
}
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "12000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const screenshotBase = process.env.BVN_ROUND_OPENING_SCREENSHOT_DIR
  ? resolve(process.env.BVN_ROUND_OPENING_SCREENSHOT_DIR) : null;
const useClock = Boolean(screenshotBase) || process.env.BVN_ROUND_OPENING_STEP_CLOCK === "1";
const { chromium } = createRequire(import.meta.url)("playwright");
const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

function nativeRequest(raw) {
  try {
    const url = new URL(raw);
    return url.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(url.pathname));
  } catch { return false; }
}

async function observeCanvas(page) {
  await page.addInitScript(() => {
    const crops = new Set();
    const started = [];
    const sound = Object.getOwnPropertyDescriptor(AudioBufferSourceNode.prototype, "start");
    Object.defineProperty(AudioBufferSourceNode.prototype, "start", {
      ...sound,
      value(...args) {
        const result = Reflect.apply(sound.value, this, args);
        const buffer = this.buffer;
        started.push({ rate: buffer?.sampleRate ?? null, samples: buffer?.length ?? null,
          channels: buffer?.numberOfChannels ?? null, state: this.context.state });
        return result;
      },
    });
    Object.defineProperty(window, "__bvnOpeningActualAudioStarts", {
      configurable: false, get: () => [...started],
    });
    const proto = CanvasRenderingContext2D.prototype;
    const original = Object.getOwnPropertyDescriptor(proto, "drawImage");
    Object.defineProperty(proto, "drawImage", {
      ...original,
      value(image, ...args) {
        const result = Reflect.apply(original.value, this, [image, ...args]);
        if (this.canvas.id === "duel" && crops.size < 6000) {
          const w = image?.naturalWidth ?? image?.width;
          const h = image?.naturalHeight ?? image?.height;
          const crop = args.length === 8 ? args.slice(0, 4) : [0, 0, w, h];
          crops.add([w, h, ...crop].join(","));
        }
        return result;
      },
    });
    Object.defineProperty(window, "__bvnOpeningObservedCanvasCrops", {
      configurable: false, get: () => [...crops],
    });
  });
}

async function read(page) {
  const evidence = await page.evaluate(() => {
    const v = window.bvnLocalDuelEvidence;
    if (!v) return null;
    const d = Object.getOwnPropertyDescriptor(window, "bvnLocalDuelEvidence");
    const rows = v.rows?.slice(-300) ?? [];
    const frozen = x => !x || typeof x !== "object" || (Object.isFrozen(x) && Object.values(x).every(frozen));
    return {
      scope: v.scope, mode: v.mode, scene: v.scene, hud: v.hud, opening: v.opening, rows,
      immutable: d?.configurable === false && (d.writable === false || (typeof d.get === "function" && !d.set))
        && Object.isFrozen(v) && Object.isFrozen(v.rows) && rows.every(frozen) && frozen(v.hud) && frozen(v.opening),
    };
  });
  if (!evidence?.opening?.verified) return null;
  assert(evidence.immutable, "Opening state must come from immutable actual world/paint receipts.");
  assert.equal(evidence.scope, "stock-local-duel");
  assert.equal(evidence.mode, 21);
  assert.equal(evidence.scene, "xianshi");
  assert.equal(evidence.hud?.source, "BVN 3.3");
  assert.equal(evidence.hud?.verified, true);
  assert.deepEqual(evidence.hud.frames, [25]);
  for (const [i, row] of evidence.rows.entries()) {
    assert(Number.isSafeInteger(row.tick) && row.tick >= 0);
    if (i) assert.equal(row.tick, evidence.rows[i - 1].tick + 1, "Missing world update in opening witness.");
    assert(Array.isArray(row.contacts) && typeof row.animation === "boolean", "Incomplete actual local round world witness.");
    if (!row.opening) continue;
    const o = row.opening;
    assert(Number.isInteger(o.rootFrame) && o.rootFrame >= 10 && o.rootFrame <= 88, "Unexpected original root frame.");
    assert(o.numberFrame === null || Number.isInteger(o.numberFrame), "Invalid original round-number source frame.");
    assert([o.starting, o.actionEnabled, o.timerEnabled, row.p1?.j].every(v => typeof v === "boolean"),
      "Missing actual input/action/timer gates.");
    assert(Number.isInteger(row.clockTime) && row.clockTime >= 0 && row.clockTime <= 60, "Missing original clock witness.");
  }
  return evidence;
}

async function until(page, test, label) {
  const end = performance.now() + timeout;
  do {
    const e = await read(page);
    if (e && test(e)) return e;
    if (useClock) await page.clock.runFor(8);
    await delay(useClock ? 3 : 12);
  } while (performance.now() < end);
  throw new Error(label + ": no matching actual original-opening evidence.");
}

function drawKey(d) {
  assert([d.atlasWidth, d.atlasHeight, d.sw, d.sh].every(n => Number.isInteger(n) && n > 0), "Invalid signed atlas dimensions.");
  assert(Number.isInteger(d.sx) && Number.isInteger(d.sy) && d.sx >= 0 && d.sy >= 0
    && d.sx + d.sw <= d.atlasWidth && d.sy + d.sh <= d.atlasHeight, "Wrong signed source crop bounds.");
  return [d.atlasWidth, d.atlasHeight, d.sx, d.sy, d.sw, d.sh].join(",");
}

async function acceptFightPaint(page, e, label) {
  assert.equal(e.opening.draw?.rootFrame, 58, label + ": the visible opening was not authentic F58 FIGHT.");
  const actual = new Set(await page.evaluate(() => window.__bvnOpeningObservedCanvasCrops));
  assert(actual.has(drawKey(e.opening.draw)), label + ": signed F58 graphic was not actually drawn to the native canvas.");
  assert.equal(e.hud.time, 60, label + ": original HUD timer started before F88.");
  assert.equal(e.hud.p1Hp, 1000);
  assert.equal(e.hud.p2Hp, 1000);
  assert(e.hud.draws?.length > 5, label + ": no original HUD draw receipts alongside FIGHT.");
  for (const draw of e.hud.draws) assert(actual.has(drawKey(draw)), label + ": original HUD crop did not paint: " + draw.id);
}

function verifySourceTimeline(rows, openTick, hitTick) {
  const rawStart = rows.findIndex(r => r.opening?.rootFrame === 10);
  const trace = rows.slice(rawStart).filter(r => r.tick < openTick && r.opening);
  assert(rawStart >= 0 && trace.length >= 155, "Missing actual source opening history.");
  assert.deepEqual([...new Set(trace.map(r => r.opening.rootFrame))], seq(10, 88),
    "The authored root skipped or synthesized a ROUND/FIGHT frame.");
  for (let i = 1; i < trace.length; i++) {
    assert([0, 1].includes(trace[i].opening.rootFrame - trace[i - 1].opening.rootFrame),
      "The authored root went backwards or skipped.");
  }
  assert(trace.every(r => r.opening.starting && !r.opening.actionEnabled && !r.opening.timerEnabled
    && r.clockTime === 60 && r.contacts.length === 0 && r.p1.admitted === null && r.p1.frame === 1),
  "The actual locked ROUND/FIGHT world admitted a fighter action, contact, or time decrement.");
  assert(trace.some(r => r.p1.j && r.opening.rootFrame < 55) && trace.at(-1).p1.j,
    "The test never held a physical J while the source opening was still locked.");

  const markers = frame => trace.filter(r => r.opening.rootFrame === frame);
  assert.equal(markers(27)[0].opening.numberFrame, 10, "Original independent round-one number missing on F27.");
  assert.equal(markers(28)[0].opening.numberFrame, 10, "Original number failed the same-source F28 reset.");
  assert(trace.some(r => r.opening.rootFrame > 28 && r.opening.rootFrame < 55 && r.opening.numberFrame === 17),
    "Original number child did not advance to its source stop frame.");
  assert(markers(55).every(r => r.opening.numberFrame === null), "F55 did not remove the number MovieClip.");
  const finalLocked = trace.at(-1);
  assert.equal(finalLocked.opening.rootFrame, 88);
  assert.equal(finalLocked.tick + 1, openTick, "Actions did not unlock on the next actual world after F88.");
  assert.equal(hitTick, openTick, "Already-held P1 J did not consume the first genuinely opened world.");
  const moved = rows.find(r => r.tick === openTick);
  assert(moved.opening.rootFrame === 88 && !moved.opening.starting && moved.opening.actionEnabled
    && moved.opening.timerEnabled && moved.clockTime === 60 && [127, 128].includes(moved.p1.frame),
  "Actual first open world did not use the released F88 gates and source first-J entry.");
  return {
    startTick: trace[0].tick, numberInitialTick: markers(27)[0].tick, numberResetTick: markers(28)[0].tick,
    fightInTick: markers(55)[0].tick, fightTick: markers(58)[0].tick,
    finalLockedTick: finalLocked.tick, firstOpenTick: moved.tick, firstJFrame: moved.p1.frame,
  };
}

async function run(browser, profile) {
  const { name, width, height, mobile } = profile;
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const problems = new Set();
    await context.route("**/*", async route => {
      if (nativeRequest(route.request().url())) return route.continue();
      problems.add("Flash/Ruffle or off-origin request");
      return route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    await observeCanvas(page);
    page.on("request", r => { if (!nativeRequest(r.url())) problems.add("Flash/Ruffle or off-origin request"); });
    page.on("response", r => {
      const path = new URL(r.url()).pathname;
      if (r.status() >= 400 && path !== "/favicon.ico") problems.add("HTTP " + r.status() + " " + path);
      if (/(?:shockwave-flash|futuresplash)/i.test(r.headers()["content-type"] || "")) problems.add("Flash response MIME");
    });
    page.on("pageerror", e => problems.add("Unhandled page error: " + e.name));
    page.on("websocket", () => problems.add("Unexpected WebSocket"));
    if (useClock) {
      const t = Date.UTC(2026, 0, 1);
      await page.clock.install({ time: t });
      await page.clock.pauseAt(t + 1000);
    }
    assert((await page.goto(target.toString(), { waitUntil: "load", timeout }))?.ok(), name + ": preview navigation failed.");

    // A visible outside-canvas start gesture belongs only to the rehearsal.
    // It is not offered as a recreation of the original selection flow.
    const trigger = page.locator("[data-round-start]:visible");
    if (useClock) {
      const deadline = performance.now() + timeout;
      while (!(await trigger.isVisible()) && performance.now() < deadline) {
        await page.clock.runFor(8);
        await delay(5);
      }
      assert(await trigger.isVisible(), name + ": no trusted start control for verified opening.");
    } else await trigger.waitFor({ state: "visible", timeout });
    assert.deepEqual(await page.evaluate(() => window.__bvnOpeningActualAudioStarts), [],
      name + ": opening voice played before the actual user gesture.");
    const surface = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight],
      touch: navigator.maxTouchPoints > 0,
      native: document.querySelector("#duel")?.dataset.renderer === "native-html5"
        && window.bvnPreviewEvidence?.reference === "BVN 3.3",
      plugin: Boolean(document.querySelector("object,embed,applet"))
        || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
    }));
    assert.deepEqual(surface.viewport, [width, height]);
    assert(surface.native && !surface.plugin && surface.touch === mobile, name + ": wrong native opening surface.");
    const cdp = mobile ? await context.newCDPSession(page) : null;

    // Dispatch genuine browser gesture without a Playwright animation-stable
    // wait, so the exact same control works with a paused scheduling clock.
    const clickPoint = async locator => {
      const rect = await locator.boundingBox({ timeout });
      assert(rect && rect.width > 0 && rect.height > 0, name + ": missing visible start/J control.");
      const point = { x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) };
      assert(point.x >= 0 && point.x < width && point.y >= 0 && point.y < height, name + ": control clipped.");
      return point;
    };
    const start = await clickPoint(trigger);
    if (mobile) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id: 1, ...start }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } else await page.mouse.click(start.x, start.y);

    let snapshot = null;
    let open;
    let readyHandle;
    try {
      if (mobile) {
        const j = await clickPoint(page.locator('[data-key="KeyJ"]:visible'));
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id: 2, ...j }] });
      } else await page.keyboard.down("j");

      let fight;
      if (useClock) {
        fight = await until(page, e => e.opening.draw?.rootFrame === 58, name + " original F58 Canvas paint");
      } else {
        // Real RAF keeps F58 for only two walls. Sample the actual paint
        // in-page so serializing the large immutable history can't skip it.
        const h = await page.waitForFunction(() => {
          const e = window.bvnLocalDuelEvidence;
          return e?.opening?.verified && e.opening.draw?.rootFrame === 58 ? { opening: e.opening, hud: e.hud } : null;
        }, undefined, { polling: "raf", timeout });
        fight = await h.jsonValue();
        await h.dispose();
      }
      await acceptFightPaint(page, fight, name);
      if (screenshotBase) {
        const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
        assert.equal((await read(page))?.opening.draw?.rootFrame, 58, name + ": screenshot escaped exact original F58.");
        snapshot = { png, frame: 58, clock: 60, sha256: sha(png) };
      }

      if (useClock) {
        open = (await until(page, e => e.rows.some(r => r.opening?.actionEnabled && r.p1.admitted === 127),
          name + " held P1 J on the actual first open world")).rows;
      } else {
        readyHandle = await page.waitForFunction(() => window.bvnLocalDuelEvidence?.rows?.slice(-12)
          .some(r => r.opening?.actionEnabled && r.p1.admitted === 127),
        undefined, { polling: "raf", timeout });
      }
    } finally {
      // Do not leave physical J held while transferring the whole witness:
      // the normal authored K1 F135 could otherwise consume it for K2.
      if (mobile) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      else await page.keyboard.up("j");
      await readyHandle?.dispose();
    }
    open ??= (await read(page))?.rows ?? [];

    const opened = open.find(r => r.opening?.actionEnabled);
    const firstJ = open.find(r => r.p1.admitted === 127);
    assert(opened && firstJ, name + ": no actual held action/world unlock evidence.");
    const final = await until(page, e => e.rows.some(r => r.tick >= opened.tick && r.clockTime === 59),
      name + " first real original timer decrement");
    const results = verifySourceTimeline(final.rows, opened.tick, firstJ.tick);
    const firstSecond = final.rows.find(r => r.tick >= opened.tick && r.clockTime === 59);
    const playing = final.rows.filter(r => r.tick >= opened.tick && r.tick <= firstSecond.tick);
    assert.equal(playing.filter(r => r.animation && r.opening?.timerEnabled).length, 31,
      name + ": timer decremented after the wrong number of newly eligible 30 Hz callbacks.");
    assert(playing.slice(0, -1).every(r => r.clockTime === 60), name + ": clock changed before the first official decrement.");
    assert(playing.every(r => r.p1.admitted !== 144 && r.contacts.length === 0), name + ": J stayed held into J2 or fired unexpected damage.");
    const nativeAudio = await page.evaluate(() => window.__bvnOpeningActualAudioStarts);
    const voices = nativeAudio.filter(s => s.rate === 11025);
    const expectedAudio = [{ id: 143, samples: 6656 }, { id: 150, samples: 5984 }, { id: 165, samples: 7984 }];
    assert.deepEqual(voices, expectedAudio.map(({ samples }) => ({ rate: 11025, samples, channels: 1, state: "running" })),
      name + ": actual WebAudio did not start the three signed round-one cues exactly once and in order.");
    assert.deepEqual([...problems], [], name + ": opening had prohibited or failed resources.");
    return { profile: name, viewport: [width, height], input: mobile ? "Chromium simulated touch" : "browser keyboard",
      ...results, firstClock59Tick: firstSecond.tick, openingAudio: expectedAudio.map((r, i) => ({ ...r, ...voices[i] })), snapshot };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const results = [];
try {
  for (const profile of profiles) results.push(await run(browser, profile));
} finally {
  await browser.close();
}
const report = {
  result: "pass", scope: "signed source ROUND/FIGHT rehearsal and first local-mode action/time gates only",
  clock: useClock ? "browser scheduling stepped for exact frame audit; genuine browser controls" : "real browser scheduling",
  profiles: results.map(({ snapshot, ...r }) => {
    if (!snapshot) return r;
    const { png: _png, ...photo } = snapshot;
    return { ...r, screenshot: photo };
  }),
};
if (screenshotBase) {
  assert(results.every(r => r.snapshot), "Verified F58 capture missing for one profile.");
  await mkdir(screenshotBase, { recursive: true });
  const runDir = await mkdtemp(resolve(screenshotBase, "bvn33-original-round-opening-"));
  try {
    for (const r of results) await writeFile(resolve(runDir, r.profile + ".png"), r.snapshot.png, { flag: "wx" });
    report.captureDirectory = runDir;
    await writeFile(resolve(runDir, "evidence.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(runDir, { force: true, recursive: true });
    throw error;
  }
}
console.log(JSON.stringify(report, null, 2));
