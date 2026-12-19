// Requires Playwright, Chromium and the verified Ichigo first-J graphics.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/?mode=first-j \
// CHROMIUM_PATH=/path/to/chromium node play/html5/tests/stock-first-j.browser.mjs
// Optional BVN_FIRST_J_SCREENSHOT_DIR saves actual contact frames only after
// all close-position profiles and the out-of-range case fully pass. Set
// BVN_REQUIRE_FIRST_J_FX=1 to also require verified original sparks and audio.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { STOCK_FIRST_J_SOURCE, stockFirstJSourceRect } from "./stock-first-j-source-fixture.mjs";

const urlArg = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!urlArg) throw new Error("Set BVN_PREVIEW_URL to the verified native preview URL.");
const target = new URL(urlArg);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no embedded credentials or fragment.");
const modes = target.searchParams.getAll("mode");
assert(modes.length === 0 || (modes.length === 1 && modes[0] === "first-j"), "The preview must use mode=first-j.");
target.searchParams.set("mode", "first-j");
const plannedRange = target.searchParams.getAll("range");
assert(plannedRange.length <= 1 && (!plannedRange.length || ["close", "miss"].includes(plannedRange[0])),
  "Unexpected first-J range."); // The suite checks both explicitly.
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "9000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const screenshotDir = process.env.BVN_FIRST_J_SCREENSHOT_DIR
  ? resolve(process.env.BVN_FIRST_J_SCREENSHOT_DIR) : null;
const requireFx = process.env.BVN_REQUIRE_FIRST_J_FX === "1";
const { chromium } = createRequire(import.meta.url)("playwright");
const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const F = Object.freeze({ idle: 1, start: 127, firstActive: 131, lastActive: 132, last: 138,
  hurtStart: 1033, hurtEnd: 1040 });
const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const near = (actual, expected, context) => assert(Math.abs(actual - expected) <= 1e-6,
  context + ": " + actual + " !== " + expected);
const sha256 = data => createHash("sha256").update(data).digest("hex");
const maxHp = 1000, damagedHp = 960;

function nativeRequest(raw) {
  try {
    const u = new URL(raw);
    return u.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(u.pathname));
  } catch {
    return false;
  }
}

function sourceContact(row) {
  const [ax, ay, aw, ah] = STOCK_FIRST_J_SOURCE.fighters.ichigo.attack.rect;
  const naruto = STOCK_FIRST_J_SOURCE.fighters.naruto;
  const [nx, ny, nw, nh] = stockFirstJSourceRect(naruto.outerMatrix, naruto.body.idleMatrix);
  // The scene starts with Ichigo facing east and Naruto facing west.
  const attack = { left: row.attackerX + ax, right: row.attackerX + ax + aw,
    top: row.attackerY + ay, bottom: row.attackerY + ay + ah };
  const body = { left: row.targetX - nx - nw, right: row.targetX - nx,
    top: row.targetY + ny, bottom: row.targetY + ny + nh };
  const left = Math.max(attack.left, body.left), top = Math.max(attack.top, body.top);
  const width = Math.min(attack.right, body.right) - left, height = Math.min(attack.bottom, body.bottom) - top;
  return width > 0 && height > 0 ? { x: left, y: top, width, height } : null;
}

async function readTrace(page, expectedRange) {
  const witness = await page.evaluate(() => {
    const value = window.bvnFirstJEvidence;
    if (!value) return null;
    const property = Object.getOwnPropertyDescriptor(window, "bvnFirstJEvidence");
    return {
      scope: value.scope, actor: value.actor, target: value.target, range: value.range, rows: value.rows,
      readOnly: property?.configurable === false
        && (property.writable === false || (typeof property.get === "function" && !property.set)),
      immutable: Object.isFrozen(value) && Array.isArray(value.rows) && Object.isFrozen(value.rows)
        && value.rows.every(r => Object.isFrozen(r) && (r.contact === null
          || (Object.isFrozen(r.contact) && Object.isFrozen(r.contact.hitRect)))),
    };
  });
  if (!witness) return null;
  assert.equal(witness.scope, "stock-first-j", "Only the controlled first-J preview is accepted.");
  assert.equal(witness.actor, "ichigo", "Only first-form attacker Ichigo is accepted.");
  assert.equal(witness.target, "naruto", "Only first-form target Naruto is accepted.");
  if (witness.range !== undefined) assert.equal(witness.range, expectedRange, "Wrong controlled starting range.");
  assert(witness.readOnly && witness.immutable, "The witness must not expose writable combat state.");
  assert(witness.rows.length <= 480, "Expected a bounded world trace.");
  for (const [i, row] of witness.rows.entries()) {
    assert(Number.isSafeInteger(row.tick) && row.tick >= 0, "Invalid world tick.");
    if (i) assert.equal(row.tick, witness.rows[i - 1].tick + 1, "Missing or duplicated world steps.");
    assert.equal(typeof row.animation, "boolean", "Expected an animation-time collision flag.");
    assert.equal(typeof row.j, "boolean", "Expected sampled J input.");
    assert(row.admitted === null || row.admitted === F.start, "Invalid first-J source entry receipt.");
    assert.equal(typeof row.frozen, "boolean", "Expected original hitstop witness.");
    assert([row.attackerFrame, row.targetFrame].every(n => Number.isInteger(n) && n > 0), "Invalid actor frame.");
    assert([row.attackerX, row.attackerY, row.targetX, row.targetY].every(Number.isFinite), "Invalid actor position.");
    assert(Number.isInteger(row.targetHp) && row.targetHp > 0 && row.targetHp <= maxHp, "Invalid raw target HP.");
    if (row.contact !== null) {
      assert(row.contact && typeof row.contact === "object" && row.contact.hitRect, "Invalid contact witness.");
      assert(["x", "y", "width", "height"].every(k => Number.isFinite(row.contact.hitRect[k])),
        "Invalid contact-rectangle value.");
    }
  }
  return witness.rows;
}

async function installFxObservers(page) {
  await page.addInitScript(() => {
    const draws = [], audio = [];
    const drawDescriptor = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "drawImage");
    const audioDescriptor = Object.getOwnPropertyDescriptor(AudioBufferSourceNode.prototype, "start");

    Object.defineProperty(CanvasRenderingContext2D.prototype, "drawImage", {
      ...drawDescriptor,
      value(image, ...args) {
        const result = Reflect.apply(drawDescriptor.value, this, [image, ...args]);
        if (this.canvas.id === "duel" && image?.width === 116 && image?.height === 605 && args.length === 8) {
          const transform = this.getTransform();
          draws.push({ args, blend: this.globalCompositeOperation,
            a: transform.a, b: transform.b, c: transform.c, d: transform.d });
        }
        return result;
      },
    });
    Object.defineProperty(AudioBufferSourceNode.prototype, "start", {
      ...audioDescriptor,
      value(...args) {
        const result = Reflect.apply(audioDescriptor.value, this, args);
        const b = this.buffer;
        audio.push({
          sampleRate: b?.sampleRate ?? null, samples: b?.length ?? null,
          channels: b?.numberOfChannels ?? null, state: this.context.state,
        });
        return result;
      },
    });
    Object.defineProperty(window, "__bvnFirstJBrowserObservation", {
      configurable: false,
      get: () => ({ draws: [...draws], audio: [...audio] }),
    });
  });
}

async function readFxObservers(page) {
  return page.evaluate(() => window.__bvnFirstJBrowserObservation);
}

function checkInitialFxDraw(draws, rotation) {
  assert(draws.length > 0, "Source #519 had a witness but did not draw on #duel.");
  const d = draws[0];
  assert.deepEqual(d.args, [1, 1, 114, 119, -57.7, -53.65, 114, 119], "Not the pinned #519 F1 crop.");
  assert.equal(d.blend, "lighter", "Original #519 hit spark requires additive Canvas blending.");
  const renderedDegrees = (Math.atan2(d.b, d.a) * 180 / Math.PI + 360) % 360;
  const separation = Math.abs(renderedDegrees - rotation);
  assert(Math.min(separation, 360 - separation) <= 1e-4, "Canvas did not use the sampled rotation.");
}

function checkFxTimeline(rows, hit, initialDraw) {
  if (!hit) {
    assert(rows.every(row => row.fx === null), "A whiff emitted a hit effect.");
    return null;
  }
  const at = rows.findIndex(row => row.tick === hit.tick);
  assert(rows.slice(0, at).every(row => row.fx === null), "A hit spark appeared before a committed contact.");
  assert.equal(hit.fx?.source, 519, "The real contact must spawn source effect #519.");
  assert.equal(hit.fx?.frame, 1, "The real contact must start source #519 at F1.");
  const rotation = hit.fx.rotation;
  assert(Number.isInteger(rotation) && rotation >= 0 && rotation <= 359, "Hit rotation was not a sampled integer angle.");
  checkInitialFxDraw(initialDraw, rotation);

  let age = 0;
  for (const r of rows.slice(at)) {
    if (r.tick > hit.tick && r.animation) age++;
    const expected = age <= 8 ? { source: 519, frame: Math.max(age, 1), rotation } : null;
    assert.deepEqual(r.fx, expected, "Original #519 timeline/expiry at world " + r.tick);
  }
  assert(age > 8, "Effect expiry was not observed before the test settled.");
  return { source: 519, entryFrame: 1, sampledRotation: rotation, visibleFrames: 8 };
}

async function checkAudioStarts(page, startRange, label) {
  const swing = { sampleRate: 44100, samples: 8064, channels: 1, state: "running" };
  const impact = { sampleRate: 22050, samples: 7423, channels: 1, state: "running" };
  const expected = startRange === "close" ? [swing, impact] : [swing];
  const deadline = performance.now() + Math.min(2500, timeout);
  let observed;
  // The actual audio rendering thread isn't tied to the virtual game clock.
  // Allow trusted-gesture AudioContext.resume() to settle without stepping
  // combat or invoking any app audio methods from the test.
  do {
    observed = await readFxObservers(page);
    if (observed.audio.length >= expected.length) break;
    await delay(25);
  } while (performance.now() < deadline);
  assert.deepEqual(observed.audio, expected, label + ": unexpected actual WebAudio starts.");
  if (startRange === "miss") assert.deepEqual(observed.draws, [], label + ": whiff drew the original hit atlas.");
  return expected.map((sound, i) => ({ source: i ? 27 : 73, ...sound }));
}

async function pump(page, expectedRange, until, label) {
  const end = performance.now() + timeout;
  do {
    const rows = await readTrace(page, expectedRange);
    if (rows && until(rows)) return rows;
    // Only the browser scheduling clock is stepped. No game state, input log
    // or hit callback is ever written by the test. Sub-RAF steps prevent a
    // short-lived contact frame from being skipped before screen capture.
    await page.clock.runFor(8);
    await delay(4);
  } while (performance.now() < end);
  throw new Error(label + ": no matching verified first-J trace.");
}

function validateRecordedContact(row) {
  assert(row.animation, "First J must make contact on the source animation callback.");
  assert.equal(row.attackerFrame, F.firstActive,
    "The controlled close scenario should hit on the very first original active frame.");
  assert.equal(row.targetFrame, F.hurtStart, "Actual target did not enter Naruto's audited hurt pose on hit.");
  assert.equal(row.targetHp, damagedHp, "Normal first J did not apply source raw damage 1000→960.");
  const contact = row.contact;
  assert.equal(contact.id, "k1");
  assert.equal(contact.hitType, 1);
  assert.equal(contact.rawDamage, 40);
  assert.equal(contact.hpBefore, maxHp);
  assert.equal(contact.hpAfter, damagedHp);
  const wanted = sourceContact(row);
  assert(wanted, "Attacker's authored rectangle does not overlap the standing Naruto target.");
  for (const k of ["x", "y", "width", "height"]) near(contact.hitRect[k], wanted[k], "Source contact rectangle " + k);
}

async function run(browser, { name, width, height, mobile }, startRange) {
  const label = name + " " + startRange;
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const problems = new Set();
    await context.route("**/*", async route => {
      if (nativeRequest(route.request().url())) return route.continue();
      problems.add("Flash/Ruffle or off-origin request");
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    if (requireFx) await installFxObservers(page);
    page.on("request", request => { if (!nativeRequest(request.url())) problems.add("Flash/Ruffle or off-origin request"); });
    page.on("response", response => {
      if (/(?:shockwave-flash|futuresplash)/i.test(response.headers()["content-type"] || "")) problems.add("Flash response MIME");
      const path = new URL(response.url()).pathname;
      const status = response.status();
      const allowedOptionalFxMiss = !requireFx && status === 404
        && /\/original-assets\/effects\/(?:first-j-manifest\.json|ichigo-j-hit\.png|ichigo-j-(?:swing|hit)\.wav)$/.test(path);
      if (status >= 400 && path !== "/favicon.ico" && !allowedOptionalFxMiss) problems.add("HTTP " + status + " " + path);
    });
    page.on("pageerror", error => problems.add("Unhandled page error: " + error.name));
    page.on("websocket", () => problems.add("Unexpected WebSocket"));

    const time = Date.UTC(2026, 0, 1);
    await page.clock.install({ time });
    await page.clock.pauseAt(time + 1000);
    const url = new URL(target);
    url.searchParams.set("range", startRange);
    assert((await page.goto(url.toString(), { waitUntil: "load", timeout }))?.ok(), label + ": preview navigation failed.");
    const initialIdle = row => !row.j && row.attackerFrame === F.idle && row.targetFrame === F.idle && row.targetHp === maxHp;
    const prime = await pump(page, startRange, rows => rows.length >= 2 && rows.slice(-2).every(initialIdle),
      label + ": original first-J add-on missing or opening idle not established");
    const before = prime.at(-1);

    const layout = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight],
      touch: navigator.maxTouchPoints > 0,
      native: document.querySelector("#duel")?.dataset.assetState === "ready"
        && document.querySelector("#duel")?.dataset.renderer === "native-html5"
        && window.bvnPreviewEvidence?.renderer === "canvas2d" && window.bvnPreviewEvidence?.scene === "xianshi"
        && window.bvnPreviewEvidence?.reference === "BVN 3.3",
      plugin: Boolean(document.querySelector("object,embed,applet"))
        || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
    }));
    assert.deepEqual(layout.viewport, [width, height], label + ": wrong viewport.");
    assert.equal(layout.touch, mobile, label + ": incorrect input emulation.");
    assert(layout.native && !layout.plugin, label + ": not the verified native Xianshi preview.");
    const startDistance = before.targetX - before.attackerX;
    assert(startDistance > 0, label + ": target not to the right of the attacker.");
    near(before.attackerY, 570, label + " attacker ground");
    near(before.targetY, 570, label + " target ground");
    assert.equal(Boolean(sourceContact(before)), startRange === "close",
      label + ": opening range is not supported by the source hit and idle-body rectangles.");

    const cdp = mobile ? await context.newCDPSession(page) : null;
    async function down() {
      if (!mobile) return page.keyboard.down("j");
      const control = page.locator('[data-key="KeyJ"]:visible');
      const box = await control.boundingBox({ timeout });
      assert(box && box.width >= 36 && box.height >= 36, label + ": missing or undersized J touch control.");
      const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
      assert(x > 0 && x < width && y > 0 && y < height, label + ": touch control outside viewport.");
      return cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart", touchPoints: [{ id: 1, x, y, radiusX: 5, radiusY: 5 }],
      });
    }
    const up = () => mobile ? cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }) : page.keyboard.up("j");
    const readCanvas = () => page.locator("#duel").evaluate(canvas => canvas.toDataURL("image/png"));
    const idleBitmap = screenshotDir && startRange === "close" ? await readCanvas() : null;
    if (requireFx) {
      assert.deepEqual(await readFxObservers(page), { draws: [], audio: [] },
        label + ": idle unexpectedly drew FX or started audio.");
    }
    const acceptedInput = rows => rows.find(r => r.tick > before.tick && r.j && r.admitted === F.start
      && (r.attackerFrame === F.start || (r.attackerFrame === F.start + 1 && r.animation)));
    let input;
    try {
      await down();
      const armed = await pump(page, startRange, acceptedInput, label + ": J did not reach its authored startup");
      input = acceptedInput(armed);
    } finally {
      await up();
    }

    let screenshot = null;
    let initialFxDraw = null;
    if (startRange === "close") {
      const readContact = rows => rows.find(r => r.tick >= input.tick && r.contact !== null);
      const hit = await pump(page, startRange, readContact, label + ": no first-J damage receipt");
      const applied = readContact(hit);
      validateRecordedContact(applied);
      if (requireFx) {
        assert.equal(applied.fx?.source, 519, label + ": exact FX pack not loaded or no contact spark.");
        assert.equal(applied.fx.frame, 1, label + ": contact spark skipped F1.");
        initialFxDraw = (await readFxObservers(page)).draws;
        checkInitialFxDraw(initialFxDraw, applied.fx.rotation);
      }
      if (screenshotDir) {
        const current = hit.at(-1);
        assert.equal(current.tick, applied.tick, label + ": missed the actual damage/hurt render tick.");
        const bitmap = await readCanvas();
        assert(bitmap.startsWith("data:image/png;base64,") && bitmap !== idleBitmap,
          label + ": hit/hurt sprite render did not change the visible canvas.");
        const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
        assert.equal((await readTrace(page, startRange))?.at(-1).tick, applied.tick,
          label + ": screenshot escaped the exact damage tick.");
        screenshot = { png, tick: applied.tick, attackerFrame: applied.attackerFrame,
          targetFrame: applied.targetFrame, sha256: sha256(png) };
      }
    }

    const expectedHp = startRange === "close" ? damagedHp : maxHp;
    const settled = row => row.attackerFrame === F.idle && row.targetFrame === F.idle
      && row.targetHp === expectedHp && row.contact === null && !row.j;
    const all = await pump(page, startRange, rows => rows.length >= 6
      && rows.at(-6).tick > input.tick + 15 && rows.slice(-6).every(settled),
    label + ": attack/hurt did not finish and settle");
    const first = all.findIndex(r => r.tick === input.tick);
    assert(first > 0 && initialIdle(all[first - 1]), label + ": missing actual idle-to-J input edge.");
    const actionRows = all.slice(first);
    const lastAttack = actionRows.findIndex(row => row.attackerFrame === F.idle);
    assert(lastAttack > 0, label + ": attack did not return to idle.");
    const authored = actionRows.slice(0, lastAttack);
    assert.deepEqual([...new Set(authored.map(r => r.attackerFrame))],
      range(input.attackerFrame, F.last), label + ": skipped or unsupported first-J source frame.");
    assert(authored.every((r, i) => !i || [0, 1].includes(r.attackerFrame - authored[i - 1].attackerFrame)),
      label + ": first-J source frames ran backwards or skipped within the action.");
    assert.deepEqual(actionRows.filter(r => r.admitted !== null).map(r => r.tick), [input.tick],
      label + ": there must be exactly one initial J admission and no buffered follow-up.");
    assert(actionRows.slice(lastAttack).every(r => r.attackerFrame === F.idle && !r.j),
      label + ": accidental repeat or held J after the completed action.");
    assert(authored.some(row => row.attackerFrame === F.firstActive) && authored.some(row => row.attackerFrame === F.lastActive),
      label + ": no complete first-J active window.");
    for (const r of actionRows) {
      near(r.attackerY, before.attackerY, label + " attacker grounded Y");
      near(r.targetY, before.targetY, label + " target grounded Y");
    }

    const contacts = actionRows.filter(r => r.contact !== null);
    assert.equal(contacts.length, startRange === "close" ? 1 : 0, label + ": repeated hit or an out-of-range hit.");
    const applied = contacts[0];
    if (applied) {
      validateRecordedContact(applied);
      const hitAt = actionRows.findIndex(r => r.tick === applied.tick);
      assert(actionRows.slice(0, hitAt).every(r => r.targetHp === maxHp && r.targetFrame === F.idle),
        label + ": target was hurt or damaged before the active marker registered.");
      assert(actionRows.slice(hitAt).every(r => r.targetHp === damagedHp), label + ": HP changed again within one J.");
      assert(applied.frozen, label + ": source hitstop did not start at contact.");
      for (const row of actionRows.slice(hitAt + 1, hitAt + 3)) {
        assert(row.frozen && row.contact === null && row.attackerFrame === applied.attackerFrame
          && row.targetFrame === applied.targetFrame, label + ": source hitstop did not hold both actors for two callbacks.");
        near(row.attackerX, applied.attackerX, label + " freeze attacker X");
        near(row.targetX, applied.targetX, label + " freeze victim X");
      }
      assert(!actionRows[hitAt + 3].frozen, label + ": hitstop did not thaw on the third following callback.");
      const recover = actionRows.findIndex((row, i) => i > hitAt && row.targetFrame === F.idle);
      assert(recover > hitAt, label + ": target never recovered.");
      assert.deepEqual([...new Set(actionRows.slice(hitAt, recover).map(row => row.targetFrame))],
        range(F.hurtStart, F.hurtEnd), label + ": wrong Naruto source hurt-frame sequence.");
      assert(actionRows.slice(recover).every(r => r.targetFrame === F.idle), label + ": target re-entered hurt without another hit.");
    } else {
      assert(actionRows.every(r => r.targetHp === maxHp && r.targetFrame === F.idle && !r.frozen),
        label + ": a whiff changed HP, hurt art or time.");
      assert(authored.filter(r => r.attackerFrame >= F.firstActive && r.attackerFrame <= F.lastActive)
        .every(r => sourceContact(r) === null), label + ": the whiff range had positive authored overlap.");
    }

    const fx = requireFx ? {
      hitEffect: checkFxTimeline(actionRows, applied, initialFxDraw),
      audioStarts: await checkAudioStarts(page, startRange, label),
    } : null;
    assert.deepEqual([...problems], [], label + ": native preview resource or runtime errors.");
    return {
      profile: name, range: startRange, viewport: [width, height],
      input: mobile ? "Chromium simulated touch" : "browser keyboard",
      startDistance, inputTick: input.tick, finalAttackFrame: authored.at(-1).attackerFrame,
      hitTick: applied?.tick ?? null, hitFrame: applied?.attackerFrame ?? null,
      hurtEntryFrame: applied?.targetFrame ?? null, contactCount: contacts.length,
      rangeHitRect: applied?.contact.hitRect ?? null, targetHp: all.at(-1).targetHp, screenshot,
      ...(requireFx ? { verifiedFx: fx } : {}),
    };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const passes = [];
try {
  for (const profile of profiles) passes.push(await run(browser, profile, "close"));
  passes.push(await run(browser, profiles[0], "miss"));
} finally {
  await browser.close();
}

const report = {
  result: "pass", scope: "first-form Ichigo first J against grounded standing first-form Naruto only",
  clock: "stepped browser scheduling only; actual DOM keyboard and Chromium touch input",
  profiles: passes.map(({ screenshot, ...result }) => {
    if (!screenshot) return result;
    const { png: _png, ...proof } = screenshot;
    return { ...result, screenshot: proof };
  }),
};
if (screenshotDir) {
  const captures = passes.filter(p => p.range === "close");
  assert(captures.every(pass => pass.screenshot) && !passes.some(pass => pass.range === "miss" && pass.screenshot),
    "Unexpected missing close capture or unverified miss capture.");
  await mkdir(screenshotDir, { recursive: true });
  const runDir = await mkdtemp(resolve(screenshotDir, "bvn33-stock-first-j-"));
  try {
    for (const { profile, screenshot } of captures) {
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
