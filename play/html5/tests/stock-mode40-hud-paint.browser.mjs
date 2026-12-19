// Isolated signed palette check; this does not claim Mode40 host admission.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const page=await browser.newPage();
  await page.goto(url.href);
  const read=await page.evaluate(async()=>{
    const [{loadOriginalBattleHud,ORIGINAL_BATTLE_HUD_MANIFEST_SHA256},{loadOriginalStockRukiaHudPortrait},paint,state]=await Promise.all([
      import("./core/original-battle-hud.mjs"),import("./core/original-stock-rukia-hud-portrait.mjs"),
      import("./core/stock-practice-hud-paint.mjs"),import("./core/stock-practice-hud-state.mjs"),
    ]);
    const [base,rukia]=await Promise.all([loadOriginalBattleHud({expectedManifestSha256:ORIGINAL_BATTLE_HUD_MANIFEST_SHA256}),loadOriginalStockRukiaHudPortrait()]);
    const modern=paint.createStockMode40HudPainter(base),old=paint.createStockPracticeHudPainter(base,rukia);
    if(!modern||!old)throw new Error("Could not admit original HUD media");
    const ctx=new OffscreenCanvas(800,600).getContext("2d");
    const snap=state.createStockPracticeHudState();
    const mode40=modern(ctx,snap),prior=old(ctx,snap);
    rukia.dispose();
    const oldRetired=old(ctx,snap)===null;
    const modernStillLive=modern(ctx,snap)?.verified===true;
    const forged=paint.createStockMode40HudPainter({...base})===null;
    return {mode40,prior,oldRetired,modernStillLive,forged};
  });
  const portraits=r=>r.draws.filter(x=>x.maskSymbol===113).map(x=>[x.seat,x.id,x.scaleX]);
  assert.deepEqual(portraits(read.mode40),[["p1","portrait-ichigo",1],["p2","portrait-naruto",-1]]);
  assert.deepEqual(portraits(read.prior),[["p1","portrait-rukia",1],["p2","portrait-naruto",-1]]);
  assert.equal(read.mode40.mode,40);
  assert.equal(read.mode40.timer,"infinity");
  assert.deepEqual(read.mode40.seats,read.prior.seats);
  assert.deepEqual(read.mode40.omitted,["assists","wins","energy","qi-full-overlay"]);
  assert(read.oldRetired&&read.modernStillLive&&read.forged);
  console.log(JSON.stringify({result:"pass",mode:40,portraits:portraits(read.mode40),timer:read.mode40.timer}));
}finally{await browser.close();}
