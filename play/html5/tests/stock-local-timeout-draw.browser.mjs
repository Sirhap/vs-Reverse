// Signed real 2P idle tie. Playwright runs every browser timer/RAF callback
// through the 60-count clock; the only game input is a genuine start gesture.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/ CHROMIUM_PATH=/path/to/chromium \
//   node play/html5/tests/stock-local-timeout-draw.browser.mjs
// Defaults to landscape simulated touch; BVN_RESULT_VIEWPORT=desktop or portrait.
// BVN_ROUND_RESULT_SCREENSHOT_DIR saves actual TIME OVER and DRAW captures
// only after the complete draw and authentic round-two opening have passed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const rawUrl = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!rawUrl) throw new Error("Set BVN_PREVIEW_URL to the signed native timeout/draw preview.");
const target = new URL(rawUrl);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "Preview URL must be HTTP(S) with no embedded credentials or fragment.");
for (const [key, value] of [["mode", "local-duel"], ["opening", "original"], ["result", "original"]]) {
  const found = target.searchParams.getAll(key);
  assert(!found.length || (found.length === 1 && found[0] === value), "Unexpected " + key + " query.");
  target.searchParams.set(key, value);
}
// Software Chromium legitimately takes longer than a simulated minute to
// render all ~4,000 source frames; bound that wall time separately.
const deadlineMs = Number(process.env.BVN_RESULT_TIMEOUT_MS || "300000");
assert(Number.isInteger(deadlineMs) && deadlineMs >= 1000 && deadlineMs <= 600000, "Invalid result timeout.");
const screenshotBase = process.env.BVN_ROUND_RESULT_SCREENSHOT_DIR ? resolve(process.env.BVN_ROUND_RESULT_SCREENSHOT_DIR) : null;
const profileName = process.env.BVN_RESULT_VIEWPORT || "landscape";
const profiles = {
  desktop: { width: 1280, height: 900, mobile: false },
  portrait: { width: 390, height: 844, mobile: true },
  landscape: { width: 844, height: 390, mobile: true },
};
assert(Object.hasOwn(profiles, profileName), "Invalid result test viewport.");
const { width, height, mobile } = profiles[profileName];
const { chromium } = createRequire(import.meta.url)("playwright");
const seq = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => i + first);
const sha = b => createHash("sha256").update(b).digest("hex");
// Canonical approved export hashes from the signed round-result voice pack.
// Both cues are 11025 Hz, mono and 12960 samples: hashes disambiguate them.
const cues = [
  { id: 190, frame: 222, file: "time-over.wav", wavHash: "861b3d8212b3b0fdf284752c9404b30a3a5c51ded9201f8e943d96fed675dc28" },
  { id: 193, frame: 268, file: "draw.wav", wavHash: "5ad0f5fba9a272acb82c19751b356f4deeedbbebbd443b81f70d738f7ea22807" },
];

function nativeRequest(raw) {
  try {
    const u = new URL(raw);
    return u.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(u.pathname));
  } catch { return false; }
}

async function observe(page) {
  await page.addInitScript(() => {
    let lastPaint = [];
    const voices = [];
    const targetCanvas = ctx => ctx.canvas.id === "duel";
    const proto = CanvasRenderingContext2D.prototype;
    const clear = Object.getOwnPropertyDescriptor(proto, "clearRect");
    const draw = Object.getOwnPropertyDescriptor(proto, "drawImage");
    Object.defineProperty(proto, "clearRect", {
      ...clear,
      value(...args) {
        const result = Reflect.apply(clear.value, this, args);
        if (targetCanvas(this) && args[0] === 0 && args[1] === 0
          && args[2] === this.canvas.width && args[3] === this.canvas.height) lastPaint = [];
        return result;
      },
    });
    Object.defineProperty(proto, "drawImage", {
      ...draw,
      value(image, ...args) {
        const result = Reflect.apply(draw.value, this, [image, ...args]);
        if (targetCanvas(this)) {
          const w = image?.naturalWidth ?? image?.width;
          const h = image?.naturalHeight ?? image?.height;
          if (lastPaint.length < 1500) {
            lastPaint.push([w, h, ...(args.length === 8 ? args.slice(0, 4) : [0, 0, w, h])]);
          }
        }
        return result;
      },
    });
    const source = AudioBufferSourceNode.prototype;
    const start = Object.getOwnPropertyDescriptor(source, "start");

    function fingerprintDecodedPcm(buffer) {
      // Read (never write) the Float32 samples actually passed to a running
      // browser source. Chromium performs its own PCM decode quantization,
      // so compare with an independent browser decode of pinned WAV bytes.
      const copy = buffer.getChannelData(0).slice();
      return crypto.subtle.digest("SHA-256", copy.buffer)
        .then(raw => Array.from(new Uint8Array(raw), v => v.toString(16).padStart(2, "0")).join(""));
    }

    Object.defineProperty(source, "start", {
      ...start,
      value(...args) {
        const result = Reflect.apply(start.value, this, args);
        const buffer = this.buffer;
        if (buffer && buffer.numberOfChannels === 1 && buffer.sampleRate === 11025 && buffer.length === 12960) {
          const row = window.bvnLocalDuelEvidence?.rows?.at(-1);
          const note = { rate: buffer.sampleRate, frames: buffer.length, channels: buffer.numberOfChannels,
            state: this.context.state, precedingCard: row?.result?.card ?? null, hash: null };
          voices.push(note);
          void fingerprintDecodedPcm(buffer).then(hash => { note.hash = hash; }, () => { note.hash = "error"; });
        }
        return result;
      },
    });
    Object.defineProperty(window, "__bvnTimeoutObservation", {
      configurable: false,
      get: () => ({ draws: lastPaint.map(row => [...row]), voices: voices.map(note => ({ ...note })) }),
    });
  });
}

async function verifyReferenceVoiceBuffers(page) {
  const verified = [];
  for (const cue of cues) {
    const asset = new URL("original-assets/round-result-audio/" + cue.file, target);
    const response = await fetch(asset, { redirect: "error" });
    assert(response.ok, "Could not independently read the pinned original voice " + cue.id);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(sha(bytes), cue.wavHash, "Independent original WAV pin mismatch for source " + cue.id);
    verified.push(bytes.toString("base64"));
  }
  // Decode verified reference buffers in unused offline contexts. No actual
  // result context, audible graph, runtime cue or game state is affected.
  return page.evaluate(async encoded => {
    const hashes = [];
    for (const value of encoded) {
      const wasmFreeBytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
      const ctx = new OfflineAudioContext(1, 1, 11025);
      const b = await ctx.decodeAudioData(wasmFreeBytes.buffer);
      if (b.numberOfChannels !== 1 || b.sampleRate !== 11025 || b.length !== 12960) {
        throw new Error("Unexpected independent original voice buffer dimensions.");
      }
      const hash = await crypto.subtle.digest("SHA-256", b.getChannelData(0).slice().buffer);
      hashes.push(Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2, "0")).join(""));
    }
    return hashes;
  }, verified);
}

async function read(page) {
  const e = await page.evaluate(() => {
    const v = window.bvnLocalDuelEvidence;
    if (!v) return null;
    const d = Object.getOwnPropertyDescriptor(window, "bvnLocalDuelEvidence");
    const source = v.rows ?? [];
    const lock = d?.configurable === false && (d.writable === false || (typeof d.get === "function" && !d.set));
    const immutable = lock && Object.isFrozen(v) && Object.isFrozen(source)
      && source.every(r => Object.isFrozen(r) && (!r.result || (Object.isFrozen(r.result)
        && (!r.result.card || Object.isFrozen(r.result.card)) && (!r.result.outcome || Object.isFrozen(r.result.outcome)))));
    return {
      scope: v.scope, scene: v.scene, mode: v.mode, hud: v.hud, opening: v.opening, paint: v.result, immutable,
      rows: source.map(r => ({
        tick: r.tick, clockTime: r.clockTime, round: r.round ?? 1, opening: r.opening,
        result: r.result ?? null, animation: r.animation, contacts: r.contacts?.length,
        p1: { hp: r.p1.hp, frame: r.p1.frame,
          input: r.p1.j || r.p1.s || r.p1.k || r.p1.left || r.p1.right, admitted: r.p1.admitted },
        p2: { hp: r.p2.hp, frame: r.p2.frame,
          input: r.p2.j || r.p2.s || r.p2.k || r.p2.left || r.p2.right, admitted: r.p2.admitted },
      })),
    };
  });
  if (!e) return null;
  assert(e.immutable, "Result evidence must not expose mutable actual game rows.");
  assert.equal(e.scene, "xianshi");
  assert.equal(e.mode, 21);
  assert.equal(e.scope, "stock-local-duel");
  assert.equal(e.hud?.source, "BVN 3.3");
  assert.equal(e.hud?.verified, true);
  assert.deepEqual(e.hud.frames, [25]);
  for (let i = 1; i < e.rows.length; i++) assert.equal(e.rows[i].tick, e.rows[i - 1].tick + 1, "Missing source world updates.");
  return e;
}

function crop(d) {
  assert([d.atlasWidth, d.atlasHeight, d.sw, d.sh].every(n => Number.isInteger(n) && n > 0), "Invalid signed result crop.");
  assert(Number.isInteger(d.sx) && Number.isInteger(d.sy) && d.sx >= 0 && d.sy >= 0
    && d.sx + d.sw <= d.atlasWidth && d.sy + d.sh <= d.atlasHeight, "Signed result crop outside atlas bounds.");
  return [d.atlasWidth, d.atlasHeight, d.sx, d.sy, d.sw, d.sh];
}

async function checkRealPaint(page, e, kind, frame) {
  assert.equal(e.paint?.kind, kind, "Wrong rendered original result card.");
  assert.equal(e.paint?.frame, frame, "Wrong original result source frame.");
  assert.equal(e.hud.time, 0, "The original HUD timer was not at zero during the real result art.");
  assert.deepEqual([e.hud.p1Hp, e.hud.p2Hp], [1000, 1000], "Original HUD did not show the genuine raw-HP tie.");
  const media = await page.evaluate(() => window.__bvnTimeoutObservation);
  const expected = crop(e.paint);
  const key = expected.join(",");
  assert(media.draws.some(r => r.join(",") === key), "Signed result crop did not actually paint onto #duel.");
  for (const d of e.hud.draws) assert(media.draws.some(r => r.join(",") === crop(d).join(",")),
    "Missing real original HUD draw behind result: " + d.id);
  return expected.slice(0, 2);
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const snapshots = [];
let report;
try {
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  const problems = new Set();
  await context.route("**/*", route => nativeRequest(route.request().url()) ? route.continue() : route.abort("blockedbyclient"));
  const page = await context.newPage();
  await observe(page);
  page.on("request", r => { if (!nativeRequest(r.url())) problems.add("Flash/Ruffle or off-origin request"); });
  page.on("response", r => {
    const path = new URL(r.url()).pathname;
    if (r.status() >= 400 && path !== "/favicon.ico") problems.add("HTTP " + r.status() + " " + path);
    if (/(?:shockwave-flash|futuresplash)/i.test(r.headers()["content-type"] || "")) problems.add("Flash response MIME");
  });
  page.on("pageerror", e => problems.add("Unhandled page error: " + e.name));
  page.on("websocket", () => problems.add("Unexpected WebSocket"));

  const t = Date.UTC(2026, 0, 1);
  await page.clock.install({ time: t });
  await page.clock.pauseAt(t + 1000);
  assert((await page.goto(target.toString(), { waitUntil: "load", timeout: 20000 }))?.ok(), "Native result preview navigation failed.");
  const expectedVoicePcm = await verifyReferenceVoiceBuffers(page);
  assert.notEqual(expectedVoicePcm[0], expectedVoicePcm[1], "Original TIME OVER and DRAW decoded to identical content.");
  const startControl = page.locator("[data-round-start]:visible");
  const realEnd = performance.now() + deadlineMs;
  let virtualMs = 0;
  let clockMilestone = 50;
  let lastCardKind = null;
  const rows = new Map();
  async function sample() {
    const e = await read(page);
    if (e) {
      for (const row of e.rows) rows.set(row.tick, row);
      const latest = e.rows.at(-1);
      if (latest?.round === 1 && latest.clockTime <= clockMilestone) {
        process.stderr.write("Observed idle clock " + latest.clockTime + " at actual wall " + latest.tick + "\n");
        clockMilestone -= 10;
      }
      if (e.paint?.kind && lastCardKind !== e.paint.kind) {
        lastCardKind = e.paint.kind;
        process.stderr.write("Observed result " + e.paint.kind + " F" + e.paint.frame + " at actual wall " + latest.tick + "\n");
      }
    }
    return e;
  }
  async function advance(ms) {
    assert(performance.now() < realEnd, "Timed out waiting for the signed native result rehearsal.");
    virtualMs += ms;
    assert(virtualMs < 82000, "Unexpected time budget: no genuine original draw within one natural round.");
    await page.clock.runFor(ms);
    return sample();
  }
  async function until(predicate, ms, label) {
    let e = await sample();
    while (!e || !predicate(e)) {
      if (performance.now() >= realEnd || virtualMs >= 81000) throw new Error(label + ": no matching signed result evidence at virtual " + virtualMs + "ms.");
      e = await advance(ms);
    }
    return e;
  }

  async function nearWorldTick(goal) {
    let e = await sample();
    while (e && e.rows.at(-1).tick < goal - 12) {
      const remaining = goal - e.rows.at(-1).tick;
      // Run, not fast-forward, every callback. Coarse polling stays far
      // below the trace ring length and stops well before the exact frame.
      e = await advance(Math.min(2600, Math.floor((remaining - 9) * 16)));
    }
    return e;
  }

  while (!(await startControl.isVisible()) && performance.now() < realEnd && virtualMs < 5000) {
    await page.clock.runFor(8);
    await delay(8);
  }
  assert(await startControl.isVisible(), "No authentic local result start gesture: both signed pins are required.");
  const box = await startControl.boundingBox();
  assert(box && box.width > 0 && box.height > 0, "Start control missing or clipped.");
  const p = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
  const view = await page.evaluate(() => ({
    viewport: [innerWidth, innerHeight], touch: navigator.maxTouchPoints > 0,
    native: document.querySelector("#duel")?.dataset.renderer === "native-html5",
    plugin: Boolean(document.querySelector("object,embed,applet"))
      || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
  }));
  assert.deepEqual(view.viewport, [width, height]);
  assert(view.native && !view.plugin && view.touch === mobile, "Wrong native result viewport.");
  if (mobile) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id: 1, ...p }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else await page.mouse.click(p.x, p.y);

  const active = await until(e => e.rows.some(r => r.result?.phase === "round-active"), 80, "Original first opening never finished");
  const opened = active.rows.find(r => r.result?.phase === "round-active");
  assert(opened?.opening?.actionEnabled && opened.clockTime === 60, "A genuine first battle never opened with the original sixty.");

  // Each chunk runs all callbacks, never fastForward or a timer-specific
  // shortcut. Chunks are far smaller than the host's retained row ring.
  await nearWorldTick(opened.tick + 60 * 62 - 1);

  const timeOver = await until(e => e.paint?.kind === "timeOver" && e.paint.frame === 222,
    8, "Native TIME OVER F222");
  const atlas = await checkRealPaint(page, timeOver, "timeOver", 222);
  async function capture(kind, frame, filename) {
    if (!screenshotBase) return;
    const current = await sample();
    if (current.paint?.kind === kind) {
      await nearWorldTick(current.rows.at(-1).tick + 2 * (frame - current.paint.frame));
    }
    const exact = await until(e => e.paint?.kind === kind && e.paint.frame === frame, 8, "Exact capture at " + kind + " F" + frame);
    await checkRealPaint(page, exact, kind, frame);
    const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout: 15000 });
    const safe = await sample();
    assert(safe.paint?.kind === kind && safe.paint.frame === frame, "Capture escaped its signed painted card.");
    snapshots.push({ file: filename, kind, frame, tick: safe.rows.at(-1).tick, sha256: sha(png), png });
  }
  await capture("timeOver", 235, "time-over.png");

  await nearWorldTick(timeOver.rows.at(-1).tick + (263 - 222) * 2);
  const blank = await until(e => e.paint?.kind === "draw" && e.paint.frame === 267, 8, "Source blank DRAW F267");
  assert.equal(blank.paint.blank, true, "DRAW root F267 is an actual blank callback, not a fallback card.");
  assert(!(await page.evaluate(() => window.__bvnTimeoutObservation.draws))
    .some(r => r[0] === atlas[0] && r[1] === atlas[1]), "A result atlas was still drawn during authored DRAW blank F267.");
  const draw = await until(e => e.paint?.kind === "draw" && e.paint.frame === 268, 8, "Actual source DRAW F268");
  await checkRealPaint(page, draw, "draw", 268);
  await capture("draw", 275, "draw.png");

  await nearWorldTick(draw.rows.at(-1).tick + (309 - 268) * 2);
  const next = await until(e => e.rows.at(-1)?.round === 2 && e.rows.at(-1)?.opening?.rootFrame === 10,
    8, "Round-two original opening did not start after DRAW");
  const intro = next.rows.at(-1);
  assert(intro.opening.starting && !intro.opening.actionEnabled && !intro.opening.timerEnabled,
    "Next round did not re-enter source opening locks.");
  assert.deepEqual([intro.p1.hp, intro.p2.hp, intro.clockTime, next.hud.p1Hp, next.hud.p2Hp, next.hud.time],
    [1000, 1000, 60, 1000, 1000, 60], "Draw did not restart a fresh round at raw HP1000 each and clock60.");
  assert.deepEqual([intro.result.p1Wins, intro.result.p2Wins], [0, 0], "Draw awarded a win mark.");

  const ordered = [...rows.values()].sort((a, b) => a.tick - b.tick);
  assert(ordered.length >= 3900, "The browser did not naturally simulate the complete idle local round.");
  for (let i = 1; i < ordered.length; i++) assert.equal(ordered[i].tick, ordered[i - 1].tick + 1, "Observed history skipped a real callback.");
  const activeClock = ordered.filter(r => r.round === 1 && r.tick >= opened.tick);
  assert.deepEqual([...new Set(activeClock.map(r => r.clockTime))], seq(0, 60).reverse(),
    "Clock did not visit every original count 60→0 in order.");
  const timeout = activeClock.find(r => r.clockTime === 0);
  assert.equal(timeout.tick, opened.tick + 60 * 62 - 1, "Actual timer elapsed after the wrong number of source callbacks.");
  for (const r of ordered) {
    assert.deepEqual([r.p1.hp, r.p2.hp, r.contacts], [1000, 1000, 0], "Idle tie was not an untouched raw-HP tie.");
    assert(!r.p1.input && !r.p2.input && r.p1.admitted === null && r.p2.admitted === null,
      "An unrequested action or input was accepted during the actual idle round.");
    if (r.result) {
      assert.deepEqual([r.result.p1Wins, r.result.p2Wins], [0, 0], "The idle tie incorrectly advanced wins.");
      if (r.result.outcome) assert.deepEqual(r.result.outcome,
        { cause: "time-over", winner: null, loser: null, draw: true }, "Not a real tied raw-HP timeout.");
    }
  }
  const timeRows = ordered.filter(r => r.result?.card?.kind === "timeOver");
  const drawRows = ordered.filter(r => r.result?.card?.kind === "draw");
  assert.deepEqual([...new Set(timeRows.map(r => r.result.card.frame))], seq(220, 262), "TIME OVER skipped an actual authored visible frame.");
  assert.deepEqual([...new Set(drawRows.map(r => r.result.card.frame))], seq(267, 308), "DRAW skipped a source blank/visible frame.");
  assert.equal(timeRows[0].tick, timeout.tick, "TIME OVER should start on the actual zero-clock world.");
  assert.equal(drawRows[0].tick, timeRows.at(-1).tick + 1, "F263 completion did not switch to DRAW blank F267.");
  assert.equal(ordered.find(r => r.round === 2).tick, drawRows.at(-1).tick + 1,
    "F309 completion did not restart the next round at once.");
  assert(ordered.some(r => r.result?.outcome?.draw === true), "No source timeout-draw receipt was observed.");

  let voices;
  const endAudio = performance.now() + 2500;
  do {
    voices = (await page.evaluate(() => window.__bvnTimeoutObservation)).voices;
    if (voices.length >= 2 && voices.every(v => v.hash !== null)) break;
    await delay(20);
  } while (performance.now() < endAudio);
  assert.deepEqual(voices.map(v => [v.hash, v.state, v.rate, v.frames, v.channels]),
    expectedVoicePcm.map(hash => [hash, "running", 11025, 12960, 1]),
    "Actual decoded WebAudio PCM did not contain exactly source #190 then #193.");
  assert.deepEqual(voices.map(v => v.precedingCard?.frame), cues.map(c => c.frame - 1),
    "Original #190/#193 actually started on the wrong source transition.");
  assert.deepEqual([...problems], [], "Native result preview made a prohibited or failed resource request.");

  report = {
    result: "pass", scope: "native 2P idle raw-HP tie; original TIME OVER/DRAW and next round intro only",
    clock: "stepped real Chromium scheduling, no game-state injection or timer shortcut",
    profile: profileName, viewport: [width, height], start: mobile ? "Chromium simulated touch gesture" : "browser mouse gesture",
    firstOpenTick: opened.tick, zeroClockTick: timeout.tick, timeOverFrameRange: [220, 263],
    timeOverCompletionPaint: "F263 callback switches directly to DRAW blank F267",
    drawFrameRange: [267, 309], drawBlankTick: blank.rows.at(-1).tick,
    nextRound2OpeningTick: intro.tick, hp: [intro.p1.hp, intro.p2.hp], wins: [0, 0], clockTime: intro.clockTime,
    cues: cues.map((c, i) => ({ id: c.id, pinnedWavSha256: c.wavHash,
      verifiedDecodedPcmSha256: voices[i].hash, sourceFrame: c.frame })),
    screenshots: snapshots.map(({ png: _png, ...photo }) => photo),
  };
  await context.close();
} finally {
  await browser.close();
}
if (screenshotBase) {
  assert(snapshots.length === 2, "Only the two real outcome-card captures are accepted.");
  await mkdir(screenshotBase, { recursive: true });
  const runDir = await mkdtemp(resolve(screenshotBase, "bvn33-idle-timeout-draw-"));
  try {
    for (const item of snapshots) await writeFile(resolve(runDir, item.file), item.png, { flag: "wx" });
    report.captureDirectory = runDir;
    await writeFile(resolve(runDir, "evidence.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(runDir, { force: true, recursive: true });
    throw error;
  }
}
console.log(JSON.stringify(report, null, 2));
