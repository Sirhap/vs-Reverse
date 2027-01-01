// Source-level test, not the default title/Mode40 route. The training fixture
// is deliberately unsigned; asset bytes and actual key events are verified.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const base = new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, headless: true});
try {
  for (const [seat, jump, dash] of [[1, "KeyK", "KeyL"], [2, "Numpad2", "Numpad3"]]) {
    const page = await browser.newPage();
    try {
      // Start at a same-origin non-executable asset. Never load or synthesize
      // menu BGM to pass off this fixture as the production scene.
      await page.goto(new URL("assets/stock-ground-dash/manifest.json", base).href);
      await page.evaluate(async seat => {
        const [world, input, art, fx] = await Promise.all([
          "stock-training-world", "local-duel-input", "stock-ground-dash-art", "stock-ground-dash-fx",
        ].map(name => import("/core/" + name + ".mjs")));
        const [atlas, clip] = await Promise.all([art.loadOriginalStockGroundDashArt(), fx.loadOriginalStockGroundDashFx()]);
        if (!atlas || !clip) throw Error("missing signed dash assets");
        let {state} = world.createUnverifiedStockTrainingSimulation({groundDashSeat: seat});
        const keys = input.bindLocalDuelInput(window, {dashSeat: "p" + seat});
        const sounds = [], sound = new AudioContext({sampleRate: 22050});
        const canvas = document.createElement("canvas");
        document.body.replaceChildren(canvas); canvas.width = 100; canvas.height = 100;
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        window.tickMovement = () => {
          const next = world.stepStockTrainingWorld(state, keys.sample());
          state = next.state;
          const a = state.battle["p" + seat], j = a.move?.jumpState;
          let ink = 0;
          if (next.receipt.dash.events.some(e => e.type === "dash-launch" && e.airborne)) {
            const c = art.findOriginalStockGroundDashCell(atlas, a.id, a.frame);
            ctx.drawImage(atlas.images[a.id], c.sx, c.sy, c.sw, c.sh, 0, 0, c.sw, c.sh);
            const pix = ctx.getImageData(0, 0, c.sw, c.sh).data;
            for (let i = 3; i < pix.length; i += 4) if (pix[i]) ink++;
            const b = sound.createBufferSource(); b.buffer = clip.audio[18];
            b.connect(sound.destination); b.start();
            sounds.push([b.buffer.sampleRate,b.buffer.length]);
          }
          return {id:a.id, frame:a.frame, active:a.active, air:a.inAir, phase:j?.phase,
            jumps:j?.jumpTimes, grant:j?.jumpGranted, energy:a.energy, ink, sounds:[...sounds]};
        };
      }, seat);
      const tick = () => page.evaluate(() => window.tickMovement());
      const until = async predicate => {
        for (let n = 0; n < 160; n++) { const v = await tick(); if (predicate(v)) return v; }
        throw Error("movement boundary not reached");
      };
      await tick(); await page.keyboard.down(jump);
      const rise = await until(v => v.air);
      assert.deepEqual([rise.jumps,rise.grant], [1,false]);
      await page.keyboard.down(dash);
      const entry = await tick();
      assert.deepEqual([entry.active,entry.jumps,entry.energy], ["dash",0,70]);
      await page.keyboard.up(dash); await page.keyboard.up(jump);
      const launch = entry.ink ? entry : await until(v => v.ink);
      assert.equal(launch.frame,35); assert(launch.ink > 0);
      const landed = await until(v => v.phase === "landing");
      assert.deepEqual([landed.frame,landed.jumps,landed.sounds], [74,2,[[22050,17952]]]);
      console.log(JSON.stringify({seat, keys:[jump,dash], rise, entry, launch, landed}));
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
