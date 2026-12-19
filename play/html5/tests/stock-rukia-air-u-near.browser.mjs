// Source-signed near Air-U knockdown, with real walk and physical K/U.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-air-u-near");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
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
  await page.addInitScript(()=>{
    const receipts=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const out=Reflect.apply(start,this,args),b=this.buffer;
      const known=[[77,44100,2,25344],[82,22050,1,12691],[1,22050,1,10944],[6,11025,1,9216],[19,22050,1,33888]];
      const cue=b&&known.find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(cue)receipts.push([cue[0],this.context.state]);
      return out;
    };
    Object.defineProperty(window,"__rukiaAirUAudio",{get:()=>receipts.slice()});
  });
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const read=()=>page.evaluate(()=>window.bvnRukiaAirUEvidence);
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
    assert(r?.height>0,"No physical Air-U route control: "+key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const tagged=(e,type)=>e.rows.flatMap(r=>r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const initial=await until((r,e)=>r.frame===1&&e.painted.frame===1,"signed original standing pose missing");
  assert.deepEqual([initial.scope,initial.contactImplemented,initial.combatRosterAdmission],
    ["signed-rukia-gigai-near-air-u",true,false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.y===570&&spawn.targetHp===1000);
  await down("KeyD",1);
  const approach=await until(r=>r.right&&r.x>=533.1-1e-6,"physical D never reached original approach release point");
  const at=approach.rows.at(-1);
  assert(near(at.x,533.1)&&near(at.targetX,637.1));
  await up();
  const settled=await until(r=>!r.left&&!r.right&&r.vecX===0&&r.frame===1,
    "physical approach did not settle after the real residual step");
  const ready=settled.rows.at(-1);
  assert(near(ready.x,536.1)&&near(ready.targetX-ready.x,101)&&near(ready.x-at.x,3));
  await down("KeyK",2);
  const request=await until((r,e)=>tagged(e,"jump-request").length===1,"physical K was not admitted");
  assert.equal(tagged(request,"jump-request")[0].event.frame,48);
  assert.deepEqual(tagged(request,"launch"),[]);
  await up();
  const raised=await until(r=>r.inAir&&r.y<=525&&!r.k,"normal K launch did not reach actual air height");
  assert.deepEqual(tagged(raised,"air-u-request"),[],"Ground U was incorrectly buffered");
  assert.equal(tagged(raised,"launch")[0].event.frame,53);
  await down("KeyU",3);
  const used=await until((r,e)=>tagged(e,"air-u-request").length===1,"physical fresh U not admitted");
  const action=tagged(used,"air-u-request")[0];
  assert(action.r.u&&action.r.inAir&&action.r.used);
  await up();
  const impacted=await until((r,e)=>e.painted.frame===116&&r.targetHp===880&&r.targetFrame===1033&&
    e.rows.some(v=>v.contact&&!v.heldByFreeze),"F116 burst did not truly hit Naruto at F1033");
  const hit=impacted.rows.find(r=>r.contact&&!r.heldByFreeze);
  assert.deepEqual([hit.frame,hit.targetHp,hit.targetFrame,hit.freeze],[116,880,1033,24]);
  assert.deepEqual([hit.targetActionState,hit.impactFx?.source,hit.targetQi,hit.qi],[22,679,9.6,20]);
  const shot=process.env.BVN_AIR_U_NEAR_SHOT?await page.screenshot():null;
  const grounded=await until((r,e)=>r.floorFx?.length===2&&r.targetFrame===1070&&e.painted.targetFrame===1070,
    "original target floor response did not paint");
  const floorShot=process.env.BVN_AIR_U_FLOOR_SHOT?await page.screenshot():null;
  const ended=await until((r,e)=>r.frame===1&&r.targetFrame===1&&r.targetHp===880&&
    tagged(e,"idle").length===1,"both Air-U and living knockdown did not naturally recover");
  const trace=ended.rows.filter(r=>r.world>=hit.world);
  assert.equal(ended.rows.filter(r=>r.contact&&!r.heldByFreeze).length,1);
  assert(ended.rows.filter(r=>r.world<hit.world).every(r=>r.targetHp===1000));
  assert(trace.every(r=>r.targetHp===880));
  const parked=trace.filter(r=>r.heldByFreeze);
  assert.equal(parked.length,23);
  for(const r of parked)
    assert.deepEqual([r.frame,r.x,r.y,r.targetFrame,r.targetX,r.targetY,r.targetHp],
      [116,hit.x,hit.y,1033,hit.targetX,hit.targetY,880]);
  const resume=trace.find(r=>r.world>hit.world&&!r.heldByFreeze);
  assert.deepEqual([resume.world,resume.freeze],[hit.world+24,0]);
  const floor=grounded.rows.find(r=>r.floorFx?.length===2&&r.targetFrame===1070);
  assert(floor.world>resume.world);
  assert.equal(floor.targetActionState,23);
  assert.deepEqual(floor.floorFx.map(f=>f.source),[280,246]);
  assert(trace.some(r=>r.targetFrame===1051)&&trace.some(r=>r.targetFrame===1052));
  assert.deepEqual([...new Set(trace.filter(r=>r.targetFrame>=1079&&r.targetFrame<=1085).map(r=>r.targetFrame))],
    [1079,1080,1081,1082,1083,1084,1085]);
  const downAt=trace.findIndex(r=>r.targetFrame===1070);
  const getting=trace.findIndex(r=>r.targetFrame===1079);
  assert(downAt>=0&&getting>downAt,"Missing original down→get-up path");
  assert.equal(trace.slice(downAt+1,getting+1).filter(r=>r.animation&&!r.heldByFreeze).length,30);
  assert(trace.every(r=>!String(r.targetPose).match(/bounce|dead|ko/i)));
  assert.deepEqual(tagged(ended,"swing").map(v=>v.event.soundId),[77,82]);
  assert.equal(tagged(ended,"air-u-request").length,1);
  assert.deepEqual([tagged(ended,"land")[0].event.frame,tagged(ended,"idle")[0].event.callbackFrame],[68,76]);
  const audio=await page.evaluate(()=>window.__rukiaAirUAudio);
  assert.deepEqual(audio,[[77,"running"],[82,"running"],[1,"running"],[6,"running"],[19,"running"]]);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_AIR_U_NEAR_SHOT,shot,{flag:"wx"});
  if(floorShot)await writeFile(process.env.BVN_AIR_U_FLOOR_SHOT,floorShot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,
    approachGap:101,hitFrame:116,targetHp:880,parked:23,downFrame:1070,downHoldCallbacks:30,
    audio:audio.map(v=>v[0]),bounce:false,ko:false,combatRosterAdmission:false}));
}finally{await browser.close();}
