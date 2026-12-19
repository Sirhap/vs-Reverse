// One front-facing ordinary Naruto J blocked by source-signed Rukia S.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-guard");
url.searchParams.set("range","near");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,
    hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  const errors=[],flash=[];
  await context.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(/\.swf$/i.test(u.pathname)){flash.push(u.pathname);return r.abort();}
    return u.origin===url.origin?r.continue():r.abort();
  });
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const read=()=>page.evaluate(()=>window.bvnRukiaGuardEvidence);
  const until=async(fn,label)=>{
    for(let i=0;i<650;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await read(),r=e?.rows?.at(-1);
      if(r&&fn(r,e))return e;
      await page.clock.runFor(6);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify((await read())?.rows?.at(-1)));
  };
  const ready=await until((r,e)=>r.world>=6&&e.painted.rukiaFrame===1&&e.painted.narutoFrame===1,
    "signed actors or bootstrap not ready");
  assert.deepEqual([ready.scope,ready.range,ready.actor,ready.symbol,ready.combatRosterAdmission],
    ["signed-rukia-front-guard-naruto-j","near","rukia",499,false]);
  assert.equal(ready.manifest,"7de47f80579b3faa2e9b3b967491cdb4b159f7ca25afa1ae0d1ada77f0457a99");
  assert.deepEqual([ready.painted.hp,ready.painted.stamina],[1000,100]);

  // Keep trusted S held independently when releasing the CDP attack fingertip.
  await page.keyboard.down("s");
  const guarded=await until((r,e)=>r.p1S&&r.defenseActive&&r.rukiaFrame===833&&e.painted.rukiaFrame===833,
    "physical S did not reach stable signed guard");
  const guardWorld=guarded.rows.at(-1).world;
  assert.equal(guarded.rows.at(-1).hp,1000);
  const cdp=await context.newCDPSession(page);
  const attack=await page.locator('#rukia-hurt-controls [data-key="Numpad1"]').boundingBox();
  assert(attack?.height>0,"No physical Naruto J touch control");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
    id:2,x:Math.round(attack.x+attack.width/2),y:Math.round(attack.y+attack.height/2),
  }]});
  await until(r=>r.world>guardWorld&&r.p1S&&r.p2J&&r.admitted,"independent P2 touch not admitted while guarding");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const blocked=await until((r,e)=>r.p1S&&e.painted.narutoFrame===132&&e.painted.hp===999&&
    e.painted.stamina===96&&e.rows.some(v=>v.world>guardWorld&&v.contact&&!v.heldByFreeze),
    "original F132 front guard did not paint one chip and four stamina");
  const hit=blocked.rows.find(r=>r.world>guardWorld&&r.contact&&!r.heldByFreeze);
  assert.deepEqual([hit.narutoFrame,hit.hp,hit.stamina,hit.freeze],[132,999,96,3]);
  assert(hit.p1S&&hit.defenseActive&&hit.defenseHiting);
  const fx=Array.isArray(hit.fx)?hit.fx:[hit.fx];
  assert(fx.some(e=>e===571||e?.source===571||e?.id===571||e?.symbol===571),"original guard spark #571 absent");
  const shot=process.env.BVN_RUKIA_GUARD_SCREENSHOT?await page.screenshot():null;
  const recoil=await until(r=>r.world>hit.world&&!r.heldByFreeze&&r.freeze===0&&!r.defenseHiting&&r.p1S,
    "held guard did not naturally finish recoil");
  const trace=recoil.rows.filter(r=>r.world>hit.world);
  assert.equal(trace.filter(r=>r.heldByFreeze).length,2);
  for(const parked of trace.filter(r=>r.heldByFreeze))
    assert.deepEqual([parked.rukiaFrame,parked.narutoFrame,parked.rukiaX,parked.hp,parked.stamina],
      [hit.rukiaFrame,hit.narutoFrame,hit.rukiaX,999,96]);
  assert(trace.every(r=>r.p1S));
  await page.keyboard.up("s");
  const ending=await until((r,e)=>!r.p1S&&!r.defenseActive&&r.rukiaFrame===1&&e.painted.rukiaFrame===1,
    "Rukia did not naturally release through return to idle");
  const relevant=ending.rows.filter(r=>r.world>=guardWorld);
  assert(relevant.some(r=>!r.p1S&&r.rukiaFrame===836),"Original F836 guard release not observed");
  assert(relevant.every(r=>r.rukiaFrame!==854&&r.hp>=999));
  assert.equal(relevant.filter(r=>r.contact&&!r.heldByFreeze).length,1);
  assert.equal(ending.painted.hp,999);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_GUARD_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:ready.scope,viewport:[844,390],
    input:"trusted keyboard S and simulated Chromium touch Numpad1",frame:132,guardEffect:571,
    chip:1,staminaAtBlock:96,heldWorlds:2,releaseFrame:836,combatRosterAdmission:false}));
}finally{await browser.close();}
