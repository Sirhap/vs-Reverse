// Validate P2 Naruto's source J using real browser input. The stepped browser
// scheduler is used only to reliably observe the actual receipt and screenshot.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const url = new URL(process.env.BVN_PREVIEW_URL);
assert(/^https?:$/.test(url.protocol) && !url.username && !url.password);
url.searchParams.set("mode", "local-duel");
const profiles = [
  ["desktop-keyboard",1280,900,false], ["mobile-portrait",390,844,true], ["mobile-landscape",844,390,true],
];
const report = [];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true, args: ["--no-sandbox"] });
try {
  for (const [name,width,height,mobile] of profiles) {
    const context = await browser.newContext({ viewport:{width,height}, isMobile:mobile, hasTouch:mobile });
    try {
      const p = await context.newPage();
      const errors = [];
      p.on("pageerror", e => errors.push(e.message));
      await p.addInitScript(() => {
        const records = [];
        Object.defineProperty(window, "__observedNativeStarts", { get: () => records.map(x=>({...x})) });
        const original = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          const result = original.apply(this, args);
          if (this.buffer) records.push({ rate:this.buffer.sampleRate, n:this.buffer.length,
            mono:this.buffer.numberOfChannels, state:this.context.state });
          return result;
        };
      });
      const time = new Date("2026-12-19T03:05:00Z");
      await p.clock.install({time});
      await p.clock.pauseAt(new Date(+time+1000));
      await p.goto(url.href);
      await p.locator("#local-duel-controls").waitFor();
      await p.clock.runFor(35);
      const last = () => p.evaluate(() => window.bvnLocalDuelEvidence.rows.at(-1));
      const capabilities = await p.evaluate(() => window.bvnLocalDuelEvidence.capabilities.p2);
      assert(capabilities.includes("ground-j1"), "reciprocal source data is not admitted");
      const cdp = mobile ? await context.newCDPSession(p) : null;
      const point = async (code,id) => {
        const b = await p.locator('#local-duel-controls [data-key="' + code + '"]').boundingBox();
        assert(b && b.width >= 38);
        return { id,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2) };
      };
      if (mobile) await cdp.send("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[
        await point("KeyD",1),await point("ArrowLeft",2),
      ]});
      else { await p.keyboard.down("d"); await p.keyboard.down("ArrowLeft"); }
      for (let i=0; i<42; i++) {
        await p.clock.runFor(17);
        const r=await last();
        if (r.p2.x-r.p1.x<=45) break;
      }
      if (mobile) await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      else { await p.keyboard.up("d"); await p.keyboard.up("ArrowLeft"); }
      await p.clock.runFor(35);
      const spacing = await last();
      assert(spacing.p2.x-spacing.p1.x >= 31 && spacing.p2.x-spacing.p1.x <= 41, JSON.stringify(spacing));
      if (mobile) await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("Numpad1",3)]});
      else await p.keyboard.down("Numpad1");
      await p.clock.runFor(34);
      if (mobile) await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      else await p.keyboard.up("Numpad1");
      let capture = null;
      for (let i=0; i<25; i++) {
        await p.clock.runFor(16);
        const row=await last();
        if (!row.contacts.length) continue;
        const hit=row.contacts[0];
        assert.deepEqual([hit.attacker,hit.target,hit.id,hit.hitType,hit.sourceFrame,hit.hpBefore,hit.hpAfter],
          ["p2","p1","k1",2,132,1000,980]);
        assert.equal(row.p1.frame,777);
        assert.equal(row.effects.p2.source,662);
        assert.equal(row.effects.p2.frame,1);
        assert.equal(row.effects.p1,null);
        const hud=await p.evaluate(()=>window.bvnLocalDuelEvidence.hud);
        assert.equal(hud.p1Hp,980);
        capture={name,frame:row.p2.frame,hurt:row.p1.frame,hp:row.p1.hp,png:await p.screenshot()};
        break;
      }
      assert(capture, "missing genuine P2 contact");
      await p.clock.runFor(780);
      const audio = await p.evaluate(()=>window.__observedNativeStarts);
      assert.deepEqual(audio, [{rate:44100,n:8064,mono:1,state:"running"},{rate:22050,n:16128,mono:1,state:"running"}]);
      const rows = await p.evaluate(()=>window.bvnLocalDuelEvidence.rows);
      assert.equal(rows.flatMap(x=>x.contacts).length,1);
      assert.deepEqual(errors,[]);
      report.push(capture);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
if (process.env.BVN_RECIPROCAL_SCREENSHOT_DIR) {
  const dir=resolve(process.env.BVN_RECIPROCAL_SCREENSHOT_DIR);
  await mkdir(dir, {recursive:true});
  for (const row of report) await writeFile(join(dir,row.name+".png"),row.png,{flag:"wx"});
}
console.log(JSON.stringify(report.map(({png,...row})=>row)));
