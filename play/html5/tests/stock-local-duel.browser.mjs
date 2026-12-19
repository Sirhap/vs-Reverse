// One fresh native local 2P session per view, with only real browser input.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/?mode=local-duel \
// CHROMIUM_PATH=/path/to/chromium node play/html5/tests/stock-local-duel.browser.mjs
// The host must already have signed every exercised action and the original
// HUD. This probe will neither turn on an unsigned move nor change game state.
// The browser runs in real time by default. A diagnosis-only
// BVN_LOCAL_DUEL_STEP_CLOCK=1 flag steps browser scheduling, never game state.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const rawUrl = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!rawUrl) throw new Error("Set BVN_PREVIEW_URL to the verified local 2P preview.");
const target = new URL(rawUrl);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no embedded credentials or fragment.");
const modes = target.searchParams.getAll("mode");
assert(modes.length === 0 || (modes.length === 1 && modes[0] === "local-duel"), "The preview must use mode=local-duel.");
target.searchParams.set("mode", "local-duel");
const stepClock = process.env.BVN_LOCAL_DUEL_STEP_CLOCK === "1";
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "12000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const { chromium } = createRequire(import.meta.url)("playwright");

const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const seats = Object.freeze(["p1", "p2"]);
const keys = Object.freeze({
  p1: Object.freeze({ left: "KeyA", right: "KeyD", s: "KeyS", j: "KeyJ", k: "KeyK" }),
  p2: Object.freeze({ left: "ArrowLeft", right: "ArrowRight", s: "ArrowDown", j: "Numpad1", k: "Numpad2" }),
});
const requirements = Object.freeze({
  p1: ["walk", "jump", "ground-j1"], p2: ["walk", "jump", "guard"],
});
const near = (actual, expected, label) => assert(Math.abs(actual - expected) <= 1e-6, label + ": " + actual + " !== " + expected);
const atRest = a => !a.left && !a.right && !a.j && !a.s && !a.k && !a.inAir && a.frame === 1 && a.actionState === 0;

function nativeRequest(raw) {
  try {
    const url = new URL(raw);
    return url.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(url.pathname));
  } catch {
    return false;
  }
}

async function observeCanvas(page) {
  await page.addInitScript(() => {
    const seen = new Map();
    const prototype = CanvasRenderingContext2D.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "drawImage");
    Object.defineProperty(prototype, "drawImage", {
      ...descriptor,
      value(image, ...args) {
        const result = Reflect.apply(descriptor.value, this, [image, ...args]);
        if (this.canvas.id === "duel") {
          const w = image?.naturalWidth ?? image?.width;
          const h = image?.naturalHeight ?? image?.height;
          if (Number.isFinite(w) && Number.isFinite(h)) {
            const crop = args.length === 8 ? args.slice(0, 4) : [0, 0, w, h];
            const key = [w, h, ...crop].join(",");
            if (seen.size < 10000 || seen.has(key)) seen.set(key, (seen.get(key) ?? 0) + 1);
          }
        }
        return result;
      },
    });
    Object.defineProperty(window, "__bvnLocalDuelCanvasObservation", {
      configurable: false, get: () => Object.fromEntries(seen),
    });
  });
}

async function readEvidence(page) {
  const evidence = await page.evaluate(() => {
    const e = window.bvnLocalDuelEvidence;
    if (!e) return null;
    const d = Object.getOwnPropertyDescriptor(window, "bvnLocalDuelEvidence");
    const frozen = value => {
      if (!value || typeof value !== "object") return true;
      return Object.isFrozen(value) && Object.values(value).every(frozen);
    };
    const rows = Array.isArray(e.rows) ? e.rows.slice(-128) : [];
    return {
      scope: e.scope, mode: e.mode, scene: e.scene, hud: e.hud, capabilities: e.capabilities, rows,
      ringSize: e.rows?.length,
      readOnly: d?.configurable === false && (d.writable === false || (typeof d.get === "function" && !d.set)),
      frozen: Object.isFrozen(e) && Array.isArray(e.rows) && Object.isFrozen(e.rows) && rows.every(frozen)
        && frozen(e.hud) && frozen(e.capabilities),
    };
  });
  if (!evidence) return null;
  assert.equal(evidence.scope, "stock-local-duel", "Wrong verified preview scope.");
  assert.equal(evidence.mode, 21, "Expected authored local 2P mode, not CPU/training.");
  assert.equal(evidence.scene, "xianshi", "Unexpected original stage.");
  assert(evidence.readOnly && evidence.frozen, "The duel witness must not expose mutable game state.");
  assert(Array.isArray(evidence.rows) && evidence.ringSize <= 720, "Expected a bounded full-world trace.");
  for (const [i, row] of evidence.rows.entries()) {
    assert(Number.isSafeInteger(row.tick) && row.tick >= 0, "Invalid world tick.");
    if (i) assert.equal(row.tick, evidence.rows[i - 1].tick + 1, "Missing or duplicated actual world steps.");
    assert(typeof row.animation === "boolean" && typeof row.frozen === "boolean", "Missing world timing witness.");
    assert(Array.isArray(row.contacts), "Missing immutable contact receipts.");
    for (const seat of seats) {
      const a = row[seat];
      assert.equal(a?.id, seat === "p1" ? "ichigo" : "naruto", "Unexpected first-form fighter for " + seat);
      assert([a.x, a.y, a.hp, a.energy].every(Number.isFinite), "Invalid " + seat + " actor state.");
      assert(a.hp >= 0 && a.hp <= 1000 && a.energy >= 0 && a.energy <= 100, "Invalid raw HP/energy for " + seat);
      assert(Number.isInteger(a.frame) && a.frame >= 1 && Number.isInteger(a.actionState), "Invalid source frame/action.");
      assert(a.facing === 1 || a.facing === -1, "Invalid stock actor facing.");
      for (const k of ["left", "right", "j", "s", "k", "inAir"]) {
        assert.equal(typeof a[k], "boolean", "Missing sampled " + seat + "." + k);
      }
    }
  }
  return evidence;
}

function assertCapabilities(e) {
  for (const seat of seats) {
    const offered = e.capabilities?.[seat];
    assert(Array.isArray(offered), "Host has not published signed " + seat + " capabilities.");
    for (const action of requirements[seat]) {
      assert(offered.includes(action), seat + " " + action + " is not verified/enabled in this host.");
    }
  }
}

async function assertOriginalHud(page, e) {
  assert.equal(e.hud?.source, "BVN 3.3", "HUD is not pinned to the matching original asset source.");
  assert.equal(e.hud?.verified, true, "Original HUD signature/asset verification failed.");
  assert.deepEqual(e.hud.frames, [25], "Expected the pinned stable original HUD root frame.");
  assert(Array.isArray(e.hud.draws) && e.hud.draws.length >= 3, "No independent original HUD canvas crop evidence.");
  const seen = await page.evaluate(() => window.__bvnLocalDuelCanvasObservation);
  const found = [];
  for (const { id, atlasWidth, atlasHeight, sx, sy, sw, sh } of e.hud.draws) {
    assert.equal(typeof id, "string", "Unknown original HUD component.");
    assert([atlasWidth, atlasHeight, sw, sh].every(n => Number.isInteger(n) && n > 0), "Invalid original HUD crop dimensions.");
    assert(sx >= 0 && sy >= 0 && sx + sw <= atlasWidth && sy + sh <= atlasHeight, "Invalid original HUD crop bounds.");
    assert(seen?.[[atlasWidth, atlasHeight, sx, sy, sw, sh].join(",")] > 0, "Signed HUD component did not actually draw: " + id);
    found.push(id);
  }
  const fixed = ["hp-track", "hp-trailing", "hp-live", "hp-border", "timer-wing", "timer-back"];
  for (const id of fixed) assert(found.includes(id), "Missing original HUD component " + id);
  assert(Number.isInteger(e.hud.time) && e.hud.time >= 0, "Missing original battle clock value.");
  const digits = String(e.hud.time).padStart(2, "0");
  for (const digit of digits) assert(found.includes("digit-" + digit), "The original clock digits do not follow the live timer.");
  assert(seen?.["110,70,0,0,110,70"] > 0, "No actual original masked-portrait layer draw.");
  return [...new Set(found.filter(id => !id.startsWith("digit-")))].sort();
}

function browserControls(page, cdp, profile) {
  const held = new Map();
  let nextPointer = 1;
  const domKey = key => key.startsWith("Key") ? key.slice(3).toLowerCase() : key;
  async function prepareDown(codes) {
    assert(codes.length > 0 && codes.every(code => !held.has(code)), "Probe attempted to hold a duplicate key.");
    if (!profile.mobile) return async () => {
      for (const code of codes) {
        held.set(code, null);
        await page.keyboard.down(domKey(code));
      }
    };
    for (const code of codes) {
      const b = await page.locator('[data-key="' + code + '"]:visible').boundingBox({ timeout });
      assert(b && b.width >= 36 && b.height >= 36, "Missing or undersized physical touch control: " + code);
      const x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2);
      assert(x > 0 && x < profile.width && y > 0 && y < profile.height, "Touch control clips the viewport: " + code);
      held.set(code, { id: nextPointer++, x, y, radiusX: 5, radiusY: 5 });
    }
    return () => cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [...held.values()] });
  }
  async function release(...codes) {
    if (!held.size) return;
    const wanted = codes.length ? codes.filter(code => held.has(code)) : [...held.keys()].reverse();
    if (!wanted.length) return;
    try {
      if (profile.mobile) {
        // Chromium accepts supplied touchEnd IDs as the pointers being
        // lifted, so an independent defender's finger stays in contact.
        const touchPoints = wanted.length === held.size ? [] : wanted.map(code => held.get(code));
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints });
      } else for (const code of wanted) await page.keyboard.up(domKey(code));
    } finally {
      for (const code of wanted) held.delete(code);
    }
  }
  return {
    async down(...codes) { return (await prepareDown(codes))(); },
    release,
    advanceReleasedClock(ms) { return page.clock.runFor(ms); },
    async tapJ(beforeTick) {
      const dispatch = await prepareDown([keys.p1.j]);
      await dispatch(); // Keydown must reach Chromium before its keyup is sent.
      try {
        if (stepClock) await page.clock.runFor(40);
        else {
          // A cheap in-page RAF observation avoids serializing/revalidating
          // the full witness ring while the short press is still down.
          await Promise.race([
            page.waitForFunction(tick => window.bvnLocalDuelEvidence?.rows?.slice(-4)
              .some(r => r.tick > tick && r.p1.j && r.p1.admitted === 127),
            beforeTick, { polling: "raf", timeout: 250 }).then(handle => handle.dispose()),
            delay(58),
          ]);
        }
      } finally {
        await release(keys.p1.j);
      }
    },
  };
}

async function poll(page, predicate, label) {
  const deadline = performance.now() + timeout;
  do {
    const e = await readEvidence(page);
    if (e && predicate(e.rows, e)) return e;
    if (stepClock) await page.clock.runFor(8);
    await delay(stepClock ? 3 : 12);
  } while (performance.now() < deadline);
  throw new Error(label + ": no matching native 2P trace.");
}

function tailNeutral(rows, after, count = 3) {
  return rows.length >= count && rows.at(-count).tick > after
    && rows.slice(-count).every(r => seats.every(s => atRest(r[s])) && !r.frozen && !r.contacts.length);
}

function directionsMatch(row, plan) {
  return seats.every(s => row[s].left === (plan[s] === -1) && row[s].right === (plan[s] === 1)
    && !row[s].j && !row[s].s && !row[s].k);
}

async function movementCase(api, plan, label) {
  const { page, controls, until } = api;
  const base = (await until(rows => tailNeutral(rows, -1), label + " opening idle")).rows.at(-1);
  const roles = seats.filter(s => plan[s]);
  const startOf = rows => rows.findIndex(r => r.tick > base.tick && directionsMatch(r, plan));
  try {
    await controls.down(...roles.map(seat => keys[seat][plan[seat] < 0 ? "left" : "right"]));
    if (stepClock) {
      await until(rows => {
        const i = startOf(rows);
        return i > 0 && rows.slice(i, i + 5).filter(r => directionsMatch(r, plan)).length === 5;
      }, label + " held input");
    } else {
      // Release promptly in real RAF without serializing the witness ring
      // during held movement. Both actor sources are still checked below.
      const ready = await page.waitForFunction(({ plan, after }) => {
        const tail = window.bvnLocalDuelEvidence?.rows?.slice(-5);
        return tail?.length === 5 && tail.every(r => r.tick > after && ["p1", "p2"].every(seat => {
          const a = r[seat];
          return a.left === (plan[seat] === -1) && a.right === (plan[seat] === 1)
            && !a.j && !a.s && !a.k;
        }));
      }, { plan, after: base.tick }, { polling: "raf", timeout });
      await ready.dispose();
    }
  } finally {
    await controls.release();
  }
  const latest = (await readEvidence(page)).rows;
  const first = latest[startOf(latest)];
  assert(first, "Actual physical movement edge missing after release.");
  const finished = (await until(rows => tailNeutral(rows, first.tick), label + " released-input stop")).rows;
  const start = finished.findIndex(r => r.tick === first.tick);
  const stop = finished.findIndex((r, i) => i > start && directionsMatch(r, {}));
  assert(start > 0 && stop >= start + 5, "Missing inherited idle/movement/release edge.");
  const checks = finished.slice(start, stop + 3);
  assert(checks.slice(0, 5).every(r => directionsMatch(r, plan)), "No five contiguous ticks of genuine simultaneous input.");
  let previous = finished[start - 1];
  const released = new Set();
  for (const row of checks) {
    assert(row.contacts.length === 0 && !row.frozen, "Unexpected combat/freeze during the two-seat movement check.");
    for (const seat of seats) {
      const dir = plan[seat] ?? 0;
      const a = row[seat];
      const p = previous[seat];
      const moving = a.left || a.right;
      assert(!a.j && !a.s && !a.k && (!moving || (a.left === (dir === -1) && a.right === (dir === 1))),
        "Cross-seat or contradictory held input.");
      if (!moving) released.add(seat);
      else assert(!released.has(seat), "A released direction became active again without input.");
      const oldHeld = dir === -1 ? p.left && !p.right : dir === 1 && p.right && !p.left;
      near(a.x - p.x, oldHeld ? dir * (seat === "p1" ? 3 : 4) : 0,
        label + " exact old-velocity " + seat + " @" + row.tick);
      near(row[seat].y, base[seat].y, label + " grounded " + seat);
      assert.equal(row[seat].hp, base[seat].hp, "Movement alone changed HP.");
      if (moving) assert.equal(a.facing, dir, "Wrong actor followed movement input.");
    }
    previous = row;
  }
  return { case: label, firstTick: first.tick, stoppedTick: finished[stop].tick,
    plan, displacement: Object.fromEntries(seats.map(seat => [seat, finished.at(-1)[seat].x - base[seat].x])) };
}

async function jumpCase({ controls, until }, seat) {
  const other = seat === "p1" ? "p2" : "p1";
  let base = (await until(rows => tailNeutral(rows, -1), seat + " quiet jump opening")).rows.at(-1);
  // Xianshi has real raised floors ending near x297 and starting near x712.
  // A walking latency variation can put a player below one; it would then
  // legitimately land early on the roof. Walk back into the central corridor
  // with this player's own classic controls before the *main-floor* test.
  if (base[seat].x < 310 || base[seat].x > 695) {
    const dir = base[seat].x < 310 ? "right" : "left";
    let reached;
    try {
      await controls.down(keys[seat][dir]);
      reached = (await until(rows => {
        const x = rows.at(-1)[seat].x;
        return dir === "right" ? x >= 332 : x <= 670;
      }, seat + " physical move into central main-floor jump lane")).rows.at(-1);
    } finally {
      await controls.release();
    }
    base = (await until(rows => tailNeutral(rows, reached.tick), seat + " quiet main-floor reposition")).rows.at(-1);
  }
  assert(base[seat].x >= 310 && base[seat].x <= 695, seat + ": stationary K was not physically placed in the main-floor corridor.");
  const windup = rows => rows.find(r => r.tick > base.tick && r[seat].k && r[seat].frame === 54);
  let pressed;
  try {
    await controls.down(keys[seat].k);
    pressed = windup((await until(windup, seat + " actual K windup")).rows);
  } finally {
    await controls.release();
  }
  // In stepped mode the already released real input needs only native clock
  // callbacks. Advance the arc in one batch instead of serializing the rolling
  // witness at every 8 ms, which can exhaust the wall-time polling budget.
  if (stepClock) await controls.advanceReleasedClock(1200);
  const all = (await until(rows => {
    const start = rows.find(r => r.tick > pressed.tick && r[seat].frame === 59);
    return start && tailNeutral(rows, start.tick + 60);
  }, seat + " natural jump and actual landing")).rows;
  const launch = all.find(r => r.tick > pressed.tick && r[seat].frame === 59);
  const arc = all.filter(r => r.tick >= launch.tick && r.tick <= launch.tick + 66);
  assert.equal(arc.length, 67, "Incomplete stock jump arc.");
  assert(launch.animation && !launch[seat].inAir, "Source F59 should arm velocity before old-vector displacement.");
  const delayRows = all.filter(r => r.tick >= pressed.tick && r.tick <= launch.tick);
  assert.equal(delayRows.filter(r => r.animation).length, 2, "Wrong source K start delay.");
  assert(arc[1][seat].inAir, "The fighter did not become airborne after original F59.");
  near(arc[1][seat].y, base[seat].y - 7.5, seat + " first real airborne displacement");
  near(arc[30][seat].y, base[seat].y - 116.25, seat + " original apex");
  assert.equal(arc[30][seat].frame, 64, "Original F64 was absent at apex.");
  const landedFirst = arc.find((r, i) => i > 0 && !r[seat].inAir);
  assert(!arc[58][seat].inAir && [74, 75].includes(arc[58][seat].frame),
    seat + " actual original main-floor landing not observed. " + JSON.stringify({
      launch: { tick: launch.tick, x: launch[seat].x, y: launch[seat].y, frame: launch[seat].frame },
      firstGroundAfterLaunch: landedFirst ? { tick: landedFirst.tick, x: landedFirst[seat].x,
        y: landedFirst[seat].y, frame: landedFirst[seat].frame } : null,
      expectedLandingWall: { tick: arc[58].tick, x: arc[58][seat].x,
        y: arc[58][seat].y, frame: arc[58][seat].frame },
      sampledKHeldTicks: arc.filter(r => r[seat].k).map(r => r.tick),
    }));
  near(arc[58][seat].y, base[seat].y, seat + " floor landing");
  assert(atRest(arc[66][seat]), "Original K did not finish at standing F1.");
  for (const row of [...delayRows, ...arc]) {
    const a = row[other];
    near(a.x, base[other].x, other + " must not receive the other seat's K input");
    near(a.y, base[other].y, other + " unaffected ground");
    assert(!a.k && !a.inAir && a.hp === base[other].hp && row.contacts.length === 0,
      "The jump affected the opposing seat or triggered a contact.");
  }
  return { case: "natural-k", seat, inputTick: pressed.tick, launchTick: launch.tick,
    apexY: arc[30][seat].y, height: base[seat].y - arc[30][seat].y, landingTick: arc[58].tick };
}

async function approach({ controls, until }) {
  const before = (await until(rows => tailNeutral(rows, -1), "quiet approach")).rows.at(-1);
  const gap = row => row.p2.x - row.p1.x;
  const walkUntil = async (codes, distance) => {
    let measured;
    try {
      await controls.down(...codes);
      measured = (await until(rows => gap(rows.at(-1)) <= distance, "physical walk to stage range")).rows.at(-1);
    } finally {
      await controls.release();
    }
    return (await until(rows => tailNeutral(rows, measured.tick), "stop before physical J")).rows.at(-1);
  };
  const nudge = async (state, dir) => {
    const pressed = rows => rows.find(r => r.tick > state.tick && r.p1[dir]);
    let sampled;
    try {
      await controls.down(keys.p1[dir]);
      sampled = pressed((await until(pressed, "physical short range-correction step")).rows);
    } finally {
      await controls.release();
    }
    return (await until(rows => tailNeutral(rows, sampled.tick), "settle after short range correction")).rows.at(-1);
  };
  let close = before;
  if (gap(close) > 95) close = await walkUntil([keys.p1.right, keys.p2.left], 95);
  if (gap(close) > 57) close = await walkUntil([keys.p1.right], 57);
  // The signed F131 east-facing stroke spans x-18.6..x+44.19
  // before its lunge; Naruto's west-facing idle/guard body projects more
  // than 12 px toward the attacker. 22–48 is a conservative positive-overlap
  // lab band, not a fabricated original admission distance.
  const safe = row => gap(row) >= 22 && gap(row) <= 48;
  for (let attempt = 0; attempt < 12 && !safe(close); attempt++) {
    close = await nudge(close, gap(close) < 22 ? "left" : "right");
  }
  assert(safe(close), "Failed to reach a safe source contact range by walking: " + gap(close) + " px.");
  near(close.p1.y, 570, "P1 main floor");
  near(close.p2.y, 570, "P2 main floor");
  return close;
}

async function contactCase(api, guard) {
  const { controls, until } = api;
  const base = await approach(api);
  const caseName = guard ? "p2-guard-p1-j" : "p1-unguarded-j";
  let contact;
  let stableGuard;
  try {
    if (guard) {
      await controls.down(keys.p2.s);
      const stable = r => r.p2.s && !r.p1.s && r.p2.frame === 1018 && r.p2.actionState === 20;
      stableGuard = (await until(rows => rows.length >= 2 && rows.slice(-2).every(stable),
        "P2's own S / ArrowDown holds authored Naruto F1018")).rows.at(-1);
    }
    const after = stableGuard?.tick ?? base.tick;
    // A real short press covers an input poll but ends before the source
    // combo grant. Retain the already-held P2 guard while lifting only J.
    await controls.tapJ(after);
    const selected = rows => rows.find(r => r.tick > after
      && r.contacts.some(c => c.attacker === "p1" && c.target === "p2" && c.id === "k1"));
    const hitRows = (await until(rows => selected(rows) || rows.at(-1).tick > after + 36,
      "P1 source J contacts P2 in the same local duel")).rows;
    contact = selected(hitRows);
    if (!contact) {
      const diagnostics = hitRows.filter(r => r.tick > after && (r.p1.j || r.p1.admitted !== null
        || [127, 131, 132, 135].includes(r.p1.frame) || r.contacts.length))
        .map(r => ({ tick: r.tick, j: r.p1.j, frame: r.p1.frame, admitted: r.p1.admitted,
          positions: [r.p1.x, r.p2.x], p2frame: r.p2.frame, s: r.p2.s, hp: r.p2.hp, contacts: r.contacts.length }));
      throw new Error(caseName + " did not reach an actual receipt; starting gap " + (base.p2.x - base.p1.x)
        + "; observed " + JSON.stringify(diagnostics));
    }
    const admitted = hitRows.find(r => r.tick > after && r.tick <= contact.tick && r.p1.j && r.p1.admitted === 127);
    assert(admitted && !admitted.p2.j, "Physical short P1 J did not generate a source F127 admission.");
    if (guard) assert(hitRows.filter(r => r.tick >= stableGuard.tick && r.tick <= contact.tick).every(r => r.p2.s && !r.p1.s),
      "P2 guard was not continuously held through the separate P1 J release/contact.");
  } finally {
    await controls.release();
  }
  const actual = contact.contacts[0];
  assert.equal(contact.contacts.length, 1, "One J produced multiple simultaneous contact receipts.");
  assert(!contact.p2.j, "Contact was contaminated by a P2 attack input.");
  assert(contact.p1.frame === 131 || contact.p1.frame === 132, "P1 connected outside the verified first-J source frames.");
  assert(contact.animation, "Contact did not occur on an actual actor animation poll.");
  assert.equal(actual.sourceFrame, contact.p1.frame, "The committed HP receipt did not name the source damage frame.");
  assert.equal(actual.kind, guard ? "block" : "hit", "Contact was not the expected authentic guard/unguarded branch.");
  assert.equal(actual.hpBefore, base.p2.hp);
  assert.equal(actual.hpAfter, base.p2.hp - (guard ? 2 : 40));
  assert.equal(contact.p2.hp, actual.hpAfter, "Raw HP receipt not applied to P2.");
  assert.equal(contact.p1.hp, base.p1.hp, "Wrong seat was damaged.");
  if (guard) {
    assert(contact.p2.s && !contact.p1.s && contact.p2.frame === 1018 && contact.p2.actionState === 20,
      "Guard contact did not use P2's independent held S and original guard pose.");
    assert.deepEqual([actual.energyBefore, actual.energyAfter, contact.p2.energy], [100, 92, 92],
      "Wrong original guard stamina cost.");
  } else {
    assert(!contact.p2.s && contact.p2.frame === 1033, "Unguarded P2 did not display the original hurt entry.");
  }

  if (stepClock) await controls.advanceReleasedClock(900);
  const settled = (await until(rows => tailNeutral(rows, contact.tick + 12),
    "both local seats return to standing after one physical J")).rows;
  const thereafter = settled.filter(r => r.tick >= contact.tick);
  assert.deepEqual(thereafter.flatMap(r => r.contacts).map(c => c.id), ["k1"], "One physical J emitted an extra contact.");
  assert(thereafter.every(r => r.p2.hp === actual.hpAfter && r.p1.hp === base.p1.hp), "HP changed again without a second attack.");
  const grant = thereafter.find(r => r.p1.frame === 135);
  assert(grant && !grant.p1.j, "The physical short J must be released before the original continuation grant, not turned into held K2.");
  if (guard) {
    assert(thereafter.some(r => r.tick > contact.tick && r.p2.frame === 1021 && !r.p2.s), "No original released-guard recovery F1021.");
    assert(thereafter.every(r => r.p2.frame < 1033), "Guard path displayed unguarded hurt.");
  }
  return { case: caseName, guardTick: stableGuard?.tick ?? null, contactTick: contact.tick,
    role: [actual.attacker, actual.target], frame: contact.p1.frame, targetFrame: contact.p2.frame,
    targetHp: actual.hpAfter, targetEnergy: contact.p2.energy };
}

async function run(browser, profile) {
  const { name, width, height, mobile } = profile;
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const errors = new Set();
    await context.route("**/*", async r => {
      if (nativeRequest(r.request().url())) return r.continue();
      errors.add("Flash/Ruffle or off-origin request");
      return r.abort("blockedbyclient");
    });
    const page = await context.newPage();
    await observeCanvas(page);
    page.on("request", r => { if (!nativeRequest(r.url())) errors.add("Flash/Ruffle or off-origin request"); });
    page.on("response", r => {
      const path = new URL(r.url()).pathname;
      if (r.status() >= 400 && path !== "/favicon.ico") errors.add("HTTP " + r.status() + " " + path);
      if (/(?:shockwave-flash|futuresplash)/i.test(r.headers()["content-type"] || "")) errors.add("Flash MIME response");
    });
    page.on("pageerror", e => errors.add("Unhandled page error: " + e.name));
    page.on("websocket", () => errors.add("Unexpected WebSocket"));
    if (stepClock) {
      const t = Date.UTC(2026, 0, 1);
      await page.clock.install({ time: t });
      await page.clock.pauseAt(t + 1000);
    }
    assert((await page.goto(target.toString(), { waitUntil: "load", timeout }))?.ok(), name + ": navigation failed.");
    const until = (predicate, label) => poll(page, predicate, name + " " + label);
    const initial = await until(rows => tailNeutral(rows, -1), "no signed local-duel runtime at two real birth points");
    assertCapabilities(initial);
    const surface = await page.evaluate(() => {
      const canvas = document.querySelector("canvas#duel");
      const b = canvas?.getBoundingClientRect();
      return {
        viewport: [innerWidth, innerHeight], touch: navigator.maxTouchPoints > 0,
        native: canvas?.dataset.assetState === "ready" && canvas.dataset.renderer === "native-html5"
          && window.bvnPreviewEvidence?.renderer === "canvas2d",
        onscreen: !!b && b.width > 0 && b.height > 0 && b.left >= -1 && b.top >= -1
          && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1,
        plugin: Boolean(document.querySelector("object,embed,applet"))
          || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
      };
    });
    assert.deepEqual(surface.viewport, [width, height], name + ": wrong viewport.");
    assert(surface.native && surface.onscreen && !surface.plugin && surface.touch === mobile,
      name + ": verified native local duel did not fit this viewport.");
    const start = initial.rows.at(-1);
    near(start.p1.x, 374.1, "P1 original Xianshi birth X");
    near(start.p2.x, 637.1, "P2 original Xianshi birth X");
    for (const s of seats) {
      near(start[s].y, 570, s + " original birth ground");
      assert.equal(start[s].hp, 1000, s + " opening raw HP");
    }
    const hud = await assertOriginalHud(page, initial);
    const controls = browserControls(page, mobile ? await context.newCDPSession(page) : null, profile);
    const api = { page, controls, until };
    const cases = [];
    cases.push(await movementCase(api, { p1: -1 }, "p1-outward-only"));
    cases.push(await movementCase(api, { p2: 1 }, "p2-outward-only"));
    cases.push(await movementCase(api, { p1: 1, p2: 1 }, "independent-simultaneous-right"));
    cases.push(await jumpCase(api, "p1"));
    cases.push(await jumpCase(api, "p2"));
    cases.push(await contactCase(api, true));
    cases.push(await contactCase(api, false));
    const final = await readEvidence(page);
    assert.deepEqual(await assertOriginalHud(page, final), hud, "Original HUD component set changed in the local duel.");
    if (final.hud.p1Hp !== undefined || final.hud.p2Hp !== undefined) {
      assert.deepEqual([final.hud.p1Hp, final.hud.p2Hp], [1000, 958], "HUD HP does not follow the actual two-seat raw HP.");
    }
    assert.deepEqual([...errors], [], name + ": unexpected native preview resource or runtime errors.");
    return { profile: name, viewport: [width, height], input: mobile ? "Chromium simulated same-device touch" : "browser keyboard",
      hud, capabilities: initial.capabilities, cases };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const result = [];
try {
  for (const profile of profiles) result.push(await run(browser, profile));
} finally {
  await browser.close();
}
console.log(JSON.stringify({
  result: "pass", scope: "native mode 21; stock first forms, verified signed subset of local two-player actions",
  clock: stepClock ? "stepped browser scheduling only" : "real browser scheduling",
  engineStateInjection: false, profiles: result,
}, null, 2));
