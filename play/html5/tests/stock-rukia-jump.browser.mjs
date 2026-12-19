// Rukia signed original K in a private lab; not a combat roster acceptance.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-jump");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const proofs=[];
let shot;
try{
  for(const method of ["touch","keyboard"]){
    const context=await browser.newContext({viewport:{width:844,height:390},isMobile:method==="touch",
      hasTouch:method==="touch",deviceScaleFactor:1,serviceWorkers:"block"});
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
    const read=()=>page.evaluate(()=>window.bvnRukiaJumpEvidence);
    const until=async(fn,label)=>{
      for(let i=0;i<550;i++){
        if(errors.length)throw new Error(errors.join("; "));
        const e=await read();if(e&&fn(e))return e;
        await page.clock.runFor(5);await sleep(4);
      }
      throw new Error(method+" "+label);
    };
    const start=await until(e=>e.painted?.frame===1&&e.rows?.length>0,"signed idle paint not ready");
    assert.deepEqual([start.scope,start.actor,start.symbol,start.combat,start.painted.y],
      ["signed-rukia-base-first-ground-k","rukia",499,false,570]);
    assert.equal(start.manifest,"58b8336ab2e3b9ff045df882c46d66373c2d798338cb6da852432013bafd7fe4");
    const cdp=await context.newCDPSession(page);
    if(method==="touch"){
      const r=await page.locator('#walk-controls [data-key="KeyK"]').boundingBox();
      assert(r?.height>0,"Missing actual touch K");
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
        id:1,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
      }]});
    }else await page.keyboard.down("k");
    const windup=await until(e=>e.rows.some(r=>r.event==="jump-request"),"physical K did not request original jump");
    const request=windup.rows.find(r=>r.event==="jump-request");
    assert.deepEqual([request.k,request.frame,request.y,request.vecY],[true,48,570,0]);
    assert(!windup.rows.some(r=>r.event==="launch"),"Unexpected launch before short K release");
    if(method==="touch")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    else await page.keyboard.up("k");
    const floating=await until(e=>e.painted.frame===58&&e.painted.y<470,"no physical painted F58 midair");
    assert.equal(floating.painted.x,start.painted.x);
    if(method==="touch"&&process.env.BVN_RUKIA_JUMP_SCREENSHOT)shot=await page.screenshot();
    await until(e=>e.rows.some(r=>r.event==="idle"&&r.world>request.world)&&e.painted.frame===1,
      "no natural landing to F1");
    await page.clock.runFor(180);
    const end=await read();
    const trace=end.rows.filter(r=>r.world>=request.world);
    const entries=trace.flatMap(r=>r.events.map(e=>({r,e})));
    assert.deepEqual(entries.map(({e})=>e.type),["jump-request","launch","land","idle"]);
    const [,launch,land,idle]=entries;
    assert.deepEqual([launch.e.frame,launch.e.soundId,launch.e.effectId,launch.r.k,launch.r.y,launch.r.vecY],
      [53,7,181,false,570,-15]);
    assert.equal(trace.filter(r=>r.world<=launch.r.world&&r.animation).length,2);
    const firstMotion=trace.find(r=>r.world>launch.r.world);
    assert.deepEqual([firstMotion.y,firstMotion.vecY],[562.5,-14.5],"Prior launch velocity was not applied next world at speedPlus .5");
    assert.equal(Math.min(...trace.map(r=>r.y)),453.75);
    assert(trace.some(r=>r.apex===453.75));
    assert(trace.some(r=>r.phase==="descent"&&r.frame===58));
    assert(trace.every(r=>r.frame!==63&&r.x===start.painted.x));
    assert.deepEqual([land.e.frame,land.e.soundId,land.e.effectId,land.r.y],[68,17,196,570]);
    assert(trace.some(r=>r.frame===75));
    assert.deepEqual([idle.e.callbackFrame,idle.r.frame,idle.r.y,end.painted.phase,end.painted.frame,end.painted.y],
      [76,1,570,"idle",1,570]);
    assert(launch.r.fx.some(f=>f.id===181)&&land.r.fx.some(f=>f.id===196));
    assert(trace.filter(r=>r.world>=launch.r.world).every(r=>!r.k),"K was not released before launch");
    assert.deepEqual(errors,[]);
    assert.deepEqual(flash,[]);
    proofs.push({method,apex:453.75,landing:68,recoveryCallback:76,verticalOnly:true});
    await context.close();
  }
  if(shot)await writeFile(process.env.BVN_RUKIA_JUMP_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed-rukia-base-first-ground-k",viewport:[844,390],proofs}));
}finally{await browser.close();}
