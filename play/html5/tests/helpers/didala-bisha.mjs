import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";

// R-didala-X ground bisha (F478 bs/bs2) regression on default Mode40 practice.
// Only real keyboard (Numpad5, directions, Numpad1) and CDP touch (super2 Numpad5) inputs are used.
export async function exerciseDidalaBisha({p, c}) {
  const read = () => p.evaluate(() => bvnStockTrainingFightEvidence.rows.at(-1));
  const spanRows = (from, to) => p.evaluate(([a, b]) => bvnStockTrainingFightEvidence.rows.filter(r => r.tick >= a && r.tick <= b), [from, to]);
  const observed = () => p.evaluate(() => ({
    ...window.didalaObserved,
    pcm: window.didalaObserved.pcm.map(a => [...a]),
  }));
  async function tick(ms = 22) {
    await p.clock.runFor(ms);
    await sleep(2);
  }
  async function wait(pred, label, maxIter = 1000) {
    for (let i = 0; i < maxIter; i++) {
      const r = await read();
      if (pred(r)) return r;
      await tick(22);
    }
    throw new Error(`${label} timeout: ${JSON.stringify(await read())}`);
  }
  const pcmCount = (pcm, hz, ch, len) => pcm.filter(a => a[0] === hz && a[1] === ch && a[2] === len).length;
  const PCM = {cut8: [11025, 1, 13248], s338: [11025, 1, 6557], s339: [11025, 1, 14112], s347: [11025, 1, 9523], s279: [11025, 1, 16288], hit3: [22050, 1, 16128], fire15: [22050, 1, 51350], flyVoice: [22050, 1, 11635]};
  const pcmDelta = (after, before) => after.pcm.slice(before.pcm.length);
  const countTuple = (pcm, key) => pcmCount(pcm, ...PCM[key]);
  const idlePred = r => r.p2.active === "move" && r.p2.pose === "idle" && r.p2.frame === 1 && r.p2.actionState === 0 &&
    r.p1.pose === "idle" && r.p1.actionState === 0;
  const fullIdle = () => wait(r => idlePred(r) && r.p1.hp === 1000 && r.p2.qi === 300, "full idle hp=1000 qi=300");
  async function releaseAll() {
    for (const k of ["KeyJ", "Numpad2", "Numpad4", "Numpad5", "Numpad1", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyA", "KeyD"]) {
      await p.keyboard.up(k).catch(() => {});
    }
  }

  try {
    // 0. Initial state and super2 button admission (Mode40 training-initialize patches Qi to 300).
    const r0 = await fullIdle();
    assert.equal(r0.p2.qi, 300, "Mode40 initial training Qi is 300");
    const btn = await p.locator('#local-duel-controls .p2 button[data-key="Numpad5"]').evaluate(b => {
      const r = b.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      return {hidden: b.hidden, text: b.textContent, aria: b.getAttribute("aria-label"), visible: r.width > 0 && r.height > 0 && (hit === b || b.contains(hit)), x: cx, y: cy};
    });
    assert.equal(btn.hidden, false);
    assert.equal(btn.text, "必");
    assert.equal(btn.aria, "二号必杀，向上加必杀为上必杀");
    assert(btn.visible, `super2 touch button visible and hittable: ${JSON.stringify(btn)}`);

    // Pure-module Qi>=100 threshold check (no live battle state touched or injected).
    const gate = await p.evaluate(async () => {
      const m = await import(new URL("./core/stock-didala-bisha.mjs", location.href).href);
      const l = await import(new URL("./core/original-stock-didala.mjs", location.href).href);
      const pack = await l.loadOriginalDidalaBisha();
      const base = {id: "didala", actorSymbol: 524, slot: "p2", alive: true, grounded: true, inAir: false, active: "move", pose: "idle", frame: 1, actionState: 0, x: 400, y: 570, facing: -1};
      const run = (qi, input = {super: true}, a = {}) => {
        const actor = {...base, qi, ...a};
        const s = m.enterDidalaBisha(pack, actor, input);
        return {entered: !!s, inputQi: qi, frame: s?.frame ?? null, qi: s?.qi ?? null, qiDelta: s?.qiDelta ?? null, actorQi: actor.qi};
      };
      return {q0: run(0), q99: run(99), q995: run(99.5), q100: run(100), up: run(200, {super: true, up: true}), down: run(200, {super: true, down: true})};
    });
    for (const k of ["q0", "q99", "q995"]) {
      assert.equal(gate[k].entered, false, `${k} Qi<100 rejected`);
      assert.equal(gate[k].qi, null, `${k} rejected returns no bisha state`);
      assert.equal(gate[k].actorQi, gate[k].inputQi, `${k} rejected actor Qi unchanged`);
    }
    assert.deepEqual(gate.q100, {entered: true, inputQi: 100, frame: 478, qi: 0, qiDelta: -100, actorQi: 100}, "Qi=100 enters F478 with Qi->0");
    assert.equal(gate.up.entered, false, "super+up rejected");
    assert.equal(gate.down.entered, false, "super+down rejected");

    // 1. Down+Numpad5 remains unimplemented, while true Up+Numpad5 is now tested independently in upper-bisha.
    const directionCases = [];
    for (const dirKey of ["ArrowDown"]) {
      const pre = await fullIdle();
      const obs0 = await observed(), t0 = pre.tick + 1;
      await p.keyboard.down(dirKey);
      await tick(50);
      await p.keyboard.down("Numpad5");
      for (let i = 0; i < 14; i++) await tick(22);
      await p.keyboard.up("Numpad5");
      await tick(34);
      await p.keyboard.up(dirKey);
      const post = await fullIdle();
      const rs = await spanRows(t0, post.tick);
      assert(rs.length >= 15 && rs[0]?.tick === t0 && rs.at(-1)?.tick === post.tick && rs.every((r, i) => r.tick === t0 + i), `${dirKey}+Numpad5 window complete (len ${rs.length}, t0 ${t0}, post ${post.tick})`);
      assert(rs.some(r => r.p2.super), "direction plus super sampled");
      assert(rs.every(r => r.p2.active !== "didala-bisha" && r.p2.frame !== 478), `${dirKey}+Numpad5 never enters F478`);
      assert(rs.every(r => r.p2.qi === 300), `${dirKey}+Numpad5 never spends Qi`);
      assert(rs.every(r => r.contacts.every(h => h.attacker !== "p2")), `${dirKey}+Numpad5 produces no P2 attacks`);
      const dpcm = pcmDelta(await observed(), obs0);
      for (const key of Object.keys(PCM)) assert.equal(countTuple(dpcm, key), 0, `${dirKey}+Numpad5 plays no bisha PCM ${key}`);
      assert.equal(post.didalaBisha.starts.length, 0, `${dirKey}+Numpad5 leaves starts empty`);
      directionCases.push({dir: dirKey, rows: rs.length, qi: post.p2.qi});
    }

    // Mode40 starts full and restores after 120 world ticks. Interrupt actual
    // casts before the cut-in so a neutral low-Qi input can fit in that window.
    const allContacts = rows => rows.flatMap(r => r.contacts.map(h =>
      [h.attacker, h.target, h.kind, h.id, h.sourceFrame, h.hpBefore, h.hpAfter]));
    async function windowAfter(pre, end) {
      const rows = await spanRows(pre.tick + 1, end.tick);
      assert.equal(rows.length, end.tick - pre.tick);
      assert(rows.every((r, i) => r.tick === pre.tick + i + 1), "unbroken input-to-recovery trace");
      return rows;
    }
    async function approach(gap = 31) {
      const r = await read();
      if (Math.abs(r.p1.x - r.p2.x) > gap) {
        const key = r.p1.x > r.p2.x ? "ArrowRight" : "ArrowLeft";
        await p.keyboard.down(key);
        await wait(r => Math.abs(r.p1.x - r.p2.x) <= gap, "approach");
        await p.keyboard.up(key);
      }
      return wait(idlePred, "settle");
    }
    async function interrupt() {
      const pre = await approach();
      await p.keyboard.down("KeyJ");
      await wait(r => r.p1.frame === 129, "Ichigo pre-impact", 15);
      await p.keyboard.up("KeyJ");
      await p.keyboard.down("Numpad5");
      await tick();
      await p.keyboard.up("Numpad5");
      const end = await wait(idlePred, "recover from interruption", 80);
      const rows = await windowAfter(pre, end);
      const cast = rows.find(r => r.p2.active === "didala-bisha");
      assert(cast && cast.p2.frame === 478 && cast.p2.super && cast.p2.qi === pre.p2.qi - 100);
      assert.deepEqual(allContacts(rows), [["p1", "p2", "hit", "k1", 131, pre.p2.hp, pre.p2.hp - 40]]);
      const hit = rows.find(r => r.contacts.length);
      assert.equal(hit.p2.frame, 907);
      assert.equal(hit.p2.active, "candidate-hurt");
      assert.equal(hit.p2.qi, cast.p2.qi + 40 * .08);
      assert.equal(end.p2.qi, hit.p2.qi);
      assert(rows.every(r => r.didalaBisha.cut === null && r.didalaBisha.starts.length === pre.didalaBisha.starts.length));
      return {world: cast.world, qi: end.p2.qi, hp: end.p2.hp};
    }
    const preDrain = await fullIdle(), drainAudio = await observed(), spent = [];
    for (let i = 0; i < 3; i++) spent.push(await interrupt());
    const low = await read();
    assert.deepEqual(spent.map(s => s.hp), [960, 920, 880]);
    assert(low.p2.qi < 100 && Math.abs(low.p2.qi - 9.6) < 1e-10);
    await p.keyboard.down("Numpad5");
    await tick(60);
    await p.keyboard.up("Numpad5");
    await tick(35);
    const refused = await read(), rejection = await windowAfter(low, refused);
    assert(rejection.some(r => r.actionEnabled && r.worldRan && r.p2.super), "live low-Qi button sampled");
    assert(rejection.every(r => idlePred(r) && r.p2.qi === low.p2.qi && !r.contacts.length));
    assert.deepEqual(refused.didalaBisha.starts, preDrain.didalaBisha.starts);
    assert.equal(countTuple(pcmDelta(await observed(), drainAudio), "cut8"), 0);
    const recovered = await wait(r => idlePred(r) && r.p2.qi === 300 && r.p2.hp === 1000, "natural restore");
    const drainRows = await windowAfter(preDrain, recovered);
    assert.deepEqual(allContacts(drainRows), [1000, 960, 920].map(hp => ["p1", "p2", "hit", "k1", 131, hp, hp - 40]));
    assert.deepEqual(drainRows.flatMap(r => r.restore.patches.filter(q => q.key === "qi").map(q =>
      [r.world - spent[0].world, q.seat, q.before, q.after, q.reason])), [[120, "p2", low.p2.qi, 300, "training-restore"]]);

    // Each throw needs its own deficit. Waiting for both actors to recover
    // allows the training timer to expire, so account for its write separately.
    const throws = [];
    for (const [key, frame, catchId, finishId, finish, damage, gain] of [
      ["Numpad1", 411, "sh1", "sh12", 419, 50, 10],
      ["Numpad4", 433, "sh2", "sh22", 448, 150, 20],
    ]) {
      const interrupted = await interrupt();
      await approach(29);
      await tick(100);
      const pre = await read(), dir = pre.p1.x > pre.p2.x ? "ArrowRight" : "ArrowLeft";
      assert.equal(pre.p2.qi, 203.2);
      await p.keyboard.down(dir);
      await p.keyboard.down(key);
      await wait(r => r.p2.frame === frame || r.p2.frame === frame + 1, "throw", 15);
      await p.keyboard.up(key);
      await p.keyboard.up(dir);
      const end = await fullIdle(), rows = await windowAfter(pre, end);
      assert.deepEqual(allContacts(rows), [
        ["p2", "p1", "hit", catchId, frame + 1, 1000, 1000],
        ["p2", "p1", "hit", finishId, finish, 1000, 1000 - damage],
      ]);
      const captured = pre.p2.qi + gain, landed = captured + Math.min(15, damage * .17);
      const changes = rows.filter((r, i) => r.p2.qi !== (rows[i - 1] ?? pre).p2.qi);
      assert.deepEqual(changes.map(r => [r.p2.frame, r.p2.qi]), [[frame + 1, captured], [finish, landed], [1, 300]]);
      assert.equal(changes[2].world - interrupted.world, 120);
      assert.deepEqual(rows.flatMap(r => r.restore.patches.filter(q => q.key === "qi").map(q =>
        [q.seat, q.before, q.after, q.reason])), [["p2", landed, 300, "training-restore"]]);
      throws.push({key, qi: [pre.p2.qi, captured, landed, end.p2.qi], contacts: allContacts(rows)});
    }
    console.log("interrupted casts and throws", JSON.stringify({spent, rejectedQi: low.p2.qi, throws}));

    // 2. Close positive cast via real keyboard Numpad5.
    // Leave room behind Ichigo so the dash and explosion stay visible in the captures.
    await p.keyboard.down("KeyD");
    await p.keyboard.down("ArrowRight");
    await wait(r => r.p1.x >= 670, "walk away from left edge");
    await p.keyboard.up("ArrowRight");
    await p.keyboard.up("KeyD");
    await wait(idlePred, "settle after walking right");
    await approach(29);
    const closePre = await wait(r => idlePred(r) && r.p1.hp === 1000 && r.p2.qi === 300 &&
      Math.abs(r.p2.x - r.p1.x) <= 62 && r.p2.facing === (r.p1.x > r.p2.x ? 1 : -1), "close approach settled");
    const Q0 = closePre.p2.qi;
    assert.equal(Q0, 300);
    const closeGap = Math.abs(closePre.p2.x - closePre.p1.x);

    const obsBefore = await observed(), startsBefore = closePre.didalaBisha.starts.length;
    const startTick = closePre.tick + 1;
    await p.keyboard.down("Numpad5");
    try {
      await wait(r => r.p2.active === "didala-bisha", "close bisha starts");

      // Cut-in visible at 481..499: capture screenshot while world is frozen.
      const cutRow = await wait(r => r.p2.active === "didala-bisha" && r.p2.frame >= 484 && r.p2.frame <= 495 && r.didalaBisha.cut !== null, "cut-in active window");
      assert(cutRow.didalaBisha.cut !== null);
      if (process.env.BVN_CAPTURE) await p.screenshot({path: process.env.BVN_CAPTURE + "-cutin.png"});

      // Mid-combo Numpad1 cannot self-cancel F478-F569.
      await wait(r => r.p2.active === "didala-bisha" && r.p2.frame >= 512, "mid bisha before Numpad1");
      await p.keyboard.down("Numpad1");
      await tick(34);
      await p.keyboard.up("Numpad1");
      await tick(34);
      const afterJ1 = await read();
      assert.equal(afterJ1.p2.active, "didala-bisha", "Numpad1 at mid-bisha does not cancel");

      // Action screenshot with bs hit effects / shadows on canvas.
      await wait(r => r.p2.active === "didala-bisha" && r.p2.frame >= 519 && r.p2.frame <= 530, "attack showcase frame");
      if (process.env.BVN_CAPTURE) await p.screenshot({path: process.env.BVN_CAPTURE + "-bisha.png"});

      await wait(r => r.didalaBisha.hitEffects.some(e => e.source === 825), "bs2 explosion");
      if (process.env.BVN_CAPTURE) await p.screenshot({path: process.env.BVN_CAPTURE + "-explosion.png"});

      // F546 endAct (actionState=40 FREEZE) still cannot be cancelled by Numpad1 before F570 idle.
      await wait(r => r.p2.active === "didala-bisha" && r.p2.actionState === 40 && r.p2.frame >= 546, "endAct actionState 40 reached");
      await p.keyboard.down("Numpad1");
      await tick(34);
      await p.keyboard.up("Numpad1");
      const afterEndActJ = await read();
      assert.equal(afterEndActJ.p2.active, "didala-bisha", "after endAct F546 Numpad1 still cannot cancel before F570");
      assert.equal(afterEndActJ.p2.actionState, 40);
    } finally {
      await p.keyboard.up("Numpad5");
      await p.keyboard.up("Numpad1");
    }

    const closeEnd = await fullIdle();
    const win = await spanRows(startTick, closeEnd.tick);
    // Allow any queued audio microtasks / sources to flush after window rows are safely copied.
    await p.clock.runFor(90);
    await sleep(30);
    const obsAfter = await observed();

    assert(win.length === closeEnd.tick - startTick + 1 && win.every((r, i) => r.tick === startTick + i), "close window rows contiguous and un-evicted");
    assert.equal(win[0].p2.active, "didala-bisha");
    assert.equal(win[0].p2.frame, 478, "entry row is F478");
    assert.equal(win[0].p2.qi, Q0 - 100, `entry Qi exact Q0-100=${Q0 - 100}`);
    assert.equal(win[0].p2.actionState, 12);
    assert(win.every(r => r.p2.hp === 1000), "P2 HP never lost during bisha");

    const bRows = win.filter(r => r.p2.active === "didala-bisha");
    assert.deepEqual([...new Set(bRows.map(r => r.p2.frame))], Array.from({length: 92}, (_, i) => 478 + i), "bisha frames continuous F478-F569 then F570 idle");
    assert(bRows.every(r => r.p2.pose === "bisha"));
    assert(bRows.every(r => r.p2.actionState === (r.p2.frame >= 546 ? 40 : 12)), "actionState 12 before F546, endAct 40 from F546");
    const cues = [[481, 8], [501, 338], [501, 339], [533, 347], [539, 279]];
    for (const r of bRows) {
      const f = r.p2.frame;
      assert.equal(r.p2.cachedBodyFrame, f <= 480 || f >= 546 ? f : null, "bdmn F" + f);
      assert.equal(r.p2.vecX, f >= 501 && f < 539 ? 14 * r.p2.facing : 0, "velocity F" + f);
      assert.deepEqual(r.didalaBisha.starts.slice(startsBefore), cues.filter(([at]) => f >= at).map(([, id]) => id));
    }
    const bLastIdx = win.indexOf(bRows.at(-1));
    const idleRow = win[bLastIdx + 1];
    assert(idleRow && idleRow.p2.active === "move" && idleRow.p2.pose === "idle" && idleRow.p2.frame === 1 && idleRow.p2.actionState === 0, "F570 idle() lands on standing F1 immediately after F569");

    // Cut-in freeze (F481 start -> F500 endBisha) and P1 world freeze.
    const firstCut = bRows.find(r => r.p2.frame === 481), firstEnd = bRows.find(r => r.p2.frame === 500);
    assert(firstCut && firstEnd, "F481 and F500 rows exist");
    assert.equal(firstCut.didalaBisha.flash, 0);
    assert.equal(firstEnd.didalaBisha.flash, null);
    assert(bRows.filter(r => r.p2.frame < 501).every(r => r.didalaBisha.shine === 0));
    assert.equal(firstCut.worldRan, true, "F481 transition row still ran world");
    assert(firstCut.didalaBisha.cut !== null, "#926 cut-in active at F481");
    assert.equal(firstEnd.worldRan, false, "F500 endBisha transition row is last casterOnly held row");
    assert.equal(firstEnd.didalaBisha.cut, null, "cut-in cleared at endBisha F500");
    const cutFrames = bRows.filter(r => r.p2.frame >= 481 && r.p2.frame < 500);
    assert(cutFrames.length > 0 && cutFrames.every(r => typeof r.didalaBisha.cut === "number"), "cut-in shown across F481-F499");
    assert(bRows.filter(r => r.p2.frame >= 500).every(r => r.didalaBisha.cut === null), "no cut-in from F500 onward");
    const frozen = win.filter(r => r.tick > firstCut.tick && r.tick <= firstEnd.tick);
    assert.equal(frozen.length, 38, "19 cut-in animation frames at two outer ticks each");
    for (const r of frozen) {
      assert.equal(r.worldRan, false, `world held at cut-in frame F${r.p2.frame}`);
      assert.equal(r.world, firstCut.world, "world clock frozen during cut-in");
      assert.deepEqual([r.p1.x, r.p1.y, r.p1.frame, r.p1.hp, r.p1.actionState], [firstCut.p1.x, firstCut.p1.y, firstCut.p1.frame, firstCut.p1.hp, firstCut.p1.actionState], `P1 frozen during cut-in F${r.p2.frame}`);
      assert.deepEqual([r.p2.x, r.p2.hp], [firstCut.p2.x, firstCut.p2.hp], "caster position/HP held during cut-in");
      assert.equal(r.contacts.length, 0, "no contacts during cut-in");
    }
    assert.equal(win[win.indexOf(firstEnd) + 1].worldRan, true, "world resumes immediately after F500 endBisha");

    // Complete p2->p1 contact list (unfiltered, every row in window included).
    const contactRows = win.filter(r => r.contacts.length > 0);
    const contacts = win.flatMap(r => r.contacts);
    assert(contactRows.length === 11 && contactRows.every(r => r.contacts.length === 1), `expected 11 single-contact rows, got ${JSON.stringify(contactRows.map(r => r.contacts.length))}`);
    const bsFrames = [501, 505, 509, 513, 517, 521, 525, 529, 533, 537];
    const expectedContacts = [
      ...bsFrames.map((f, i) => ["bs", f, 2, 20, 1000 - i * 20, 980 - i * 20]),
      ["bs2", 541, 7, 100, 800, 700],
    ];
    assert.deepEqual(contacts.map(h => [h.id, h.sourceFrame, h.hitType, h.hitVO.power, h.hpBefore, h.hpAfter]), expectedContacts, "exact 10 bs + 1 bs2 contact sequence and HP transitions");
    for (const h of contacts) {
      assert.equal(h.attacker, "p2");
      assert.equal(h.target, "p1");
      assert.equal(h.kind, "hit");
      assert.equal(h.didalaBisha, true);
      assert.equal(h.hitVO.isBisha, true);
      assert.equal(h.hitVO.hitx, 12);
      assert.equal(h.hitVO.hity, 0);
      assert.equal(h.hitVO.isBreakDef, false);
      assert(h.hitRect && h.hitRect.width > 0 && h.hitRect.height > 0, "non-empty intersection rect on hit");
    }
    for (let i = 0; i < contactRows.length; i++) {
      const r = contactRows[i], isBs = i < 10;
      assert.equal(r.p2.qi, Q0 - 100, `contact row Qi stays Q0-100 (attacker isBisha no qi gain) at ${r.p2.frame}`);
      assert(r.didalaBisha.hitEffects.some(e => e.source === (isBs ? 662 : 825)), `${isBs ? "#662" : "#825"} impact effect live on contact row F${r.p2.frame}`);
      if (isBs) assert.equal(r.didalaBisha.shine, 0, "bs hit_2 has no white shine on contact row");
      else assert(Math.abs(r.didalaBisha.shine - 0.2) < 1e-6, "bs2 hit_7 flash(0.2) active on contact row");
    }
    assert.equal(contacts[10].hitVO.hurtType, 1);
    assert(contacts.slice(0, 10).every(h => h.hitVO.hurtType === 0 && h.hitVO.hurtTime === 500));

    // Training Qi recovery happens once via training-restore after bs2, never attacker hit refund.
    for (const r of win) {
      assert.equal(r.p2.qi, r.world - win[0].world < 120 ? Q0 - 100 : 300, "exact training Qi at tick " + r.tick);
    }
    const qiPatches = win.flatMap(r => (r.restore?.patches ?? []).filter(p => p.key === "qi").map(p => ({...p, f2: r.p2.frame})));
    assert.deepEqual(qiPatches.map(p => [p.seat, p.before, p.after, p.reason]), [["p2", 200, 300, "training-restore"]], "single training-restore Qi 200->300");
    assert(qiPatches[0].f2 > 541, `Qi restored after bs2 (at F${qiPatches[0].f2})`);
    assert.equal(closeEnd.p2.qi, 300);
    assert.equal(closeEnd.p1.hp, 1000);

    // PCM and internal media witness counts (exact).
    const dpcm = pcmDelta(obsAfter, obsBefore);
    const pcmEvidence = {};
    for (const key of ["cut8", "s338", "s339", "s347", "s279", "hit3", "fire15"]) {
      pcmEvidence[key] = countTuple(dpcm, key);
      assert.equal(pcmEvidence[key], {cut8: 1, s338: 1, s339: 1, s347: 1, s279: 1, hit3: 10, fire15: 1}[key], `PCM count ${key}`);
    }
    pcmEvidence.flyVoice = countTuple(dpcm, "flyVoice");
    assert.equal(pcmEvidence.flyVoice, 1, "bs2 zhao3 victim fly voice played");
    assert.deepEqual(closeEnd.didalaBisha.starts.slice(startsBefore), [8, 338, 339, 347, 279], "exact cut-in and timeline sound start sequence (#8 cut-in, #338/#339 F501, #347 F533, #279 F539)");
    assert.deepEqual(closeEnd.didalaBisha.hitCues, [...Array(10).fill(3), 15], "impact track cue witness 10x type2 #3 + 1x type7 #15");
    assert.equal(closeEnd.didalaBisha.hitEffects.length, 0, "all hit effects expired by full recovery");
    assert(Math.max(...win.map(r => r.didalaBisha.shadowCaptures)) > 0, "F501-F538 gray shadows captured");
    for (const [k, v] of [["bishaAtlas", "bisha bisha actor atlas"], ["bishaFace", "cut-in face"], ["bishaBanner", "#926 banner"], ["bishaFlash", "#842 XG_bs flash"], ["shadow", "drawn shadows"], ["hit662", "#662"], ["fire825", "#825"], ["fire73", "#73"]]) {
      assert(obsAfter[k] > obsBefore[k], `drawn ${v} (${k}: ${obsBefore[k]} -> ${obsAfter[k]})`);
    }

    // 3. Remote whiff negative case via real CDP touch on super2 (Numpad5): >=700px separation, exact Qi-100, zero hits.
    // If the knockback left Ichigo on the left, jump over him before separating.
    if (closeEnd.p2.x >= closeEnd.p1.x) {
      await approach();
      await p.keyboard.down("Numpad2");
      await wait(r => r.p2.y < 480, "jump above Ichigo");
      await p.keyboard.up("Numpad2");
    }
    // The camera constrains both edges. Measure separation, not an unreachable stage coordinate.
    await p.keyboard.down("KeyD");
    await p.keyboard.down("ArrowLeft");
    await wait(r => r.p1.x - r.p2.x >= 750, "open 750px gap for remote cast");
    await p.keyboard.up("KeyD");
    await p.keyboard.up("ArrowLeft");
    const remotePre = await wait(r => idlePred(r) && r.p1.hp === 1000 && r.p2.qi === 300 &&
      r.p1.x - r.p2.x >= 700 && r.p2.facing === 1, "remote positions settled facing right (gap >=700)");
    const remoteGap = remotePre.p1.x - remotePre.p2.x;

    const robsBefore = await observed(), rStartsBefore = remotePre.didalaBisha.starts.length, rHitCuesBefore = remotePre.didalaBisha.hitCues.length;
    const rStartTick = remotePre.tick + 1;
    const session = await c.newCDPSession(p);
    await session.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{id: 7, x: btn.x, y: btn.y}]});
    let rEntered = false;
    try {
      const rr = await wait(r => r.p2.active === "didala-bisha", "remote touch Numpad5 enters bisha");
      assert.equal(rr.p2.qi, remotePre.p2.qi - 100, "remote touch entry Qi deducts 100");
      rEntered = true;
    } finally {
      await session.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
    }
    assert(rEntered);

    const remoteEnd = await fullIdle();
    const rwin = await spanRows(rStartTick, remoteEnd.tick);
    await p.clock.runFor(90);
    await sleep(30);
    const robsAfter = await observed();

    assert(rwin.length === remoteEnd.tick - rStartTick + 1 && rwin.every((r, i) => r.tick === rStartTick + i), "remote window rows contiguous and un-evicted");
    assert.equal(rwin[0].p2.active, "didala-bisha");
    assert.equal(rwin[0].p2.frame, 478);
    assert(rwin.every(r => r.p2.qi === (r.world - rwin[0].world < 120 ? 200 : 300)), "exact remote Qi across all ticks");
    assert.equal(rwin[0].p2.qi, remotePre.p2.qi - 100, "remote entry row Qi = Q-100");
    assert(rwin.every(r => r.contacts.length === 0), "remote whiff has zero contacts across all rows");
    assert(rwin.every(r => r.p1.hp === 1000 && r.p1.pose !== "hurt"), "remote whiff leaves P1 HP and pose untouched");
    assert(rwin.every(r => r.didalaBisha.hitEffects.every(e => e.source !== 662 && e.source !== 825)), "remote whiff spawns zero #662/#825 impact effects");
    for (const key of ["hit662", "fire825", "fire73"]) assert.equal(robsAfter[key], robsBefore[key], "no remote " + key);
    const rB = rwin.filter(r => r.p2.active === "didala-bisha");
    assert.deepEqual([...new Set(rB.map(r => r.p2.frame))], Array.from({length: 92}, (_, i) => 478 + i), "remote bisha also runs full F478-F569 to F570 idle");
    const back = rwin[rwin.indexOf(rB.at(-1)) + 1].p2;
    assert.deepEqual([back.active, back.frame, back.pose, back.actionState], ["move", 1, "idle", 0]);
    const rMin501 = Math.min(...rB.filter(r => r.p2.frame >= 501 && r.p2.frame <= 538).map(r => Math.abs(r.p1.x - r.p2.x)));
    const rMin539 = Math.min(...rB.filter(r => r.p2.frame >= 539 && r.p2.frame <= 545).map(r => Math.abs(r.p1.x - r.p2.x)));
    assert(rMin501 > 150 && rMin539 > 150, `remote dash stops well short of P1 (min distances bs=${rMin501}, bs2=${rMin539})`);

    const rQp = rwin.flatMap(r => (r.restore?.patches ?? []).filter(p => p.key === "qi"));
    assert.deepEqual(rQp.map(p => [p.seat, p.before, p.after, p.reason]), [["p2", 200, 300, "training-restore"]], "remote Qi only restored by training-restore");
    assert.deepEqual(remoteEnd.didalaBisha.starts.slice(rStartsBefore), [8, 338, 339, 347, 279], "remote whiff still plays cut-in and timeline cues (#8,338,339,347,279) with zero hit cues");
    assert.equal(remoteEnd.didalaBisha.hitCues.length, rHitCuesBefore, "remote whiff adds zero hit-track cues");

    const rdpcm = pcmDelta(robsAfter, robsBefore);
    const remotePcm = {};
    for (const [k, exp] of [["cut8", 1], ["s338", 1], ["s339", 1], ["s347", 1], ["s279", 1], ["hit3", 0], ["fire15", 0], ["flyVoice", 0]]) {
      remotePcm[k] = countTuple(rdpcm, k);
      assert.equal(remotePcm[k], exp, `remote PCM ${k} expected ${exp}`);
    }

    const summary = {
      initialQi: r0.p2.qi,
      directionCases, spent, rejectedQi: low.p2.qi, throws,
      close: {
        gapBefore: Number(closeGap.toFixed(2)), qiBefore: Q0, qiEntry: win[0].p2.qi,
        contactCount: contacts.length, frames: contacts.map(h => [h.id, h.sourceFrame]),
        hpSequence: [1000, ...contacts.map(h => h.hpAfter)], endHp: closeEnd.p1.hp, endQi: closeEnd.p2.qi,
        cutInFrozenRows: frozen.length, qiRestoreFrame: qiPatches[0].f2, pcm: pcmEvidence,
      },
      remote: {
        gapBefore: Number(remoteGap.toFixed(2)), qiBefore: remotePre.p2.qi, qiEntry: rwin[0].p2.qi,
        contacts: rwin.flatMap(r => r.contacts).length, minDistBs: Number(rMin501.toFixed(1)), minDistBs2: Number(rMin539.toFixed(1)),
        endQi: remoteEnd.p2.qi, pcm: remotePcm,
      },
    };
    console.log("didala-bisha evidence", JSON.stringify(summary));
    return summary;
  } finally {
    await releaseAll();
  }
}
