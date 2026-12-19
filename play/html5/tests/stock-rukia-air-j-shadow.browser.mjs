// Actual near/far Air-J with independently animated, signed afterimages.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("shadow","original");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const proofs=[];
let screenshot;
try{
  for(const nearCase of [true,false]){
  url.searchParams.set("mode",nearCase?"rukia-air-j-near":"rukia-air-j");
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,
    deviceScaleFactor:1,serviceWorkers:"block"});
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
  const read=()=>page.evaluate(()=>window.bvnRukiaAirJEvidence);
  const until=async(fn,label)=>{
    for(let i=0;i<700;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await read(),r=e?.rows?.at(-1);
      if(r&&fn(r,e))return e;
      await page.clock.runFor(5);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify((await read())?.rows?.at(-1)));
  };
  const cdp=await context.newCDPSession(page);
  const down=async(key,id)=>{
    const r=await page.locator('#rukia-air-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No physical Air-J route control: "+key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const tagged=(e,type)=>e.rows.flatMap(r=>r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const initial=await until((r,e)=>r.frame===1&&e.painted.frame===1,"signed original standing pose missing");
  assert.equal(initial.shadowImplemented??initial.groundShadowImplemented,true);
  assert.equal(initial.combatRosterAdmission,false);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.y===570&&spawn.hp===1000);
  let ready=spawn;
  if(nearCase){
  await down("KeyD",1);
  const approached=await until(r=>r.right&&r.x>=605.1-1e-6,"physical approach did not reach X605.1");
  const stopped=approached.rows.at(-1);
  assert(near(stopped.x,605.1)&&near(stopped.targetX,637.1));
  await up();
  const settled=await until((r,e)=>!r.right&&!r.left&&r.vecX===0&&r.frame===1&&e.painted.frame===1,
    "actual release did not settle original idle");
  ready=settled.rows.at(-1);
  assert(near(ready.x,608.1)&&near(ready.targetX-ready.x,29)&&near(ready.x-stopped.x,3));
  }
  await down("KeyK",2);
  const request=await until((r,e)=>tagged(e,"jump-request").length===1,"physical K was not admitted");
  assert.equal(tagged(request,"jump-request")[0].event.frame,48);
  assert.deepEqual(tagged(request,"launch"),[]);
  await up();
  const raised=await until(r=>r.inAir&&r.y<=(nearCase?548.25:465)&&!r.k,
    "normal K never reached each audited Air-J input height");
  const sample=raised.rows.at(-1);
  assert.deepEqual(tagged(raised,"air-j-request"),[]);
  await down("KeyJ",3);
  await until((r,e)=>tagged(e,"air-j-request").length===1,"physical Air-J was not admitted");
  await up();

  const captures=r=>r.shadow?.paintOrder??[];
  const id=v=>v.id??v.serial??v.world??v.tick;
  const drawn=await until((r,e)=>captures(r).length>=1&&(nearCase||e.painted.y<570),
    "source shadow never appeared during actual airborne action");
  const first=drawn.rows.findIndex(r=>captures(r).length);
  assert(first>0);
  const firstCapture=captures(drawn.rows[first])[0],prestep=drawn.rows[first-1];
  const start=tagged(drawn,"swing").find(item=>item.event.frame===87).r;
  assert.equal(firstCapture.capturedAtFx,start.shadow.fxTick+3,"Capture did not start at the third later FX callback");
  assert(prestep.frame>=87&&prestep.frame<=99,"First capture should sample a committed Air-J cel");
  assert.deepEqual([firstCapture.x,firstCapture.y,firstCapture.facing,firstCapture.sourceFrame,
    firstCapture.childFrame],[prestep.x,prestep.y,prestep.facing,prestep.frame,prestep.childFrame]);
  assert(firstCapture&&id(firstCapture)!=null);
  assert(!drawn.rows.slice(0,first).some(r=>captures(r).length));
  assert.equal(drawn.rows[first].shadow.retained,true);
  assert.equal(captures(drawn.rows[first]).length,1);
  assert(near(firstCapture.alpha,.7));
  if(!nearCase&&process.env.BVN_SHADOW_SHOT){
    await until((r,e)=>captures(r).length>=2&&e.painted.y<570,"Second authored ghost not painted before landing");
    screenshot=await page.screenshot();
  }
  await until((r,e)=>tagged(e,"land").length===1&&tagged(e,"idle").length===1,"Air-J never naturally landed");
  await page.clock.runFor(330);
  const end=await read(),land=tagged(end,"land")[0].r,hit=end.rows.find(r=>r.contact&&!r.heldByFreeze);
  if(!nearCase)assert(end.rows.some(r=>captures(r).length>1),"No retained original afterimage trail");
  for(const r of end.rows){
    const draws=captures(r);
    assert(draws.every((v,i)=>i===0||draws[i-1].capturedAtFx>=v.capturedAtFx),"Shadows not ordered newest first");
    assert(draws.every(v=>v.alpha>0&&v.alpha<=1));
  }
  const firstCopies=end.rows.flatMap(captures).filter(v=>id(v)===id(firstCapture));
  assert(firstCopies.every(v=>v.x===firstCapture.x&&v.y===firstCapture.y&&v.sourceFrame===firstCapture.sourceFrame&&
    v.childFrame===firstCapture.childFrame&&v.facing===firstCapture.facing));
  assert(firstCopies.some(v=>v.alpha<firstCapture.alpha),"Captured shadow never faded independently");
  const beforeLanding=end.rows.filter(r=>r.world<=land.world);
  const oldIds=new Set(beforeLanding.flatMap(r=>captures(r).map(id)));
  const afterLanding=end.rows.filter(r=>r.world>land.world);
  assert(afterLanding.every(r=>captures(r).every(v=>oldIds.has(id(v)))),"New shadow capture after landing");
  assert(afterLanding.some(r=>captures(r).length>0),"Existing original shadow failed to persist during landing fade");
  assert.deepEqual(captures(end.rows.at(-1)),[]);
  assert.equal(end.painted.frame,1);
  if(nearCase){
    assert.deepEqual([hit?.frame,hit?.hp,hit?.fx?.source],[87,960,690]);
    const parked=end.rows.filter(r=>r.world>hit.world&&r.heldByFreeze);
    assert.equal(parked.length,2);
    assert(parked.every(r=>r.x===hit.x&&r.y===hit.y&&r.frame===hit.frame&&r.hp===960));
    assert(parked.at(-1).shadow.fxTick>parked[0].shadow.fxTick||
      parked[0].shadow.fxTick>hit.shadow.fxTick,"Independent shadow clock did not advance during actor hitstop");
  }else assert(end.rows.every(r=>r.hp===1000&&!r.contact));
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  proofs.push({near:nearCase,inputY:sample.y,firstCaptureFrame:prestep.frame,captures:oldIds.size,
    landFrame:land.frame,afterLandingCleared:true,actualContact:nearCase?87:null});
  await context.close();
  }
  if(screenshot)await writeFile(process.env.BVN_SHADOW_SHOT,screenshot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed live Rukia Air-J trace and blue shadow",viewport:[844,390],proofs}));
}finally{await browser.close();}
