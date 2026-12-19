// True spawn-to-approach and airborne hit; no roster or shadow claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-air-j-near");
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
      if(b?.sampleRate===44100&&b.numberOfChannels===1&&b.length===5286)
        receipts.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
      return out;
    };
    Object.defineProperty(window,"__rukiaAirJAudio",{get:()=>receipts.slice()});
  });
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
  assert.deepEqual([initial.scope,initial.actor,initial.symbol,initial.target,initial.contactImplemented,
    initial.groundShadowImplemented,initial.combatRosterAdmission],
    ["signed-rukia-gigai-near-air-j","rukia",499,"naruto",true,false,false]);
  assert.equal(initial.airManifest,"0ad9b5df777ee99849a742f1c6a9ec585f49c933a07b51d93b6466a83d986237");
  assert.equal(initial.audioManifest,"357e51c8207a5208a068d3c4d5a8b60c2bf6f52e17878505c41060ef4d8f327e");
  assert.equal(initial.impactManifest,"92f5d13bbc86217759da9d096572d70d7cc12a206749e87168bd81f091374055");
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.y===570&&spawn.hp===1000);
  await down("KeyD",1);
  const approached=await until(r=>r.right&&r.x>=605.1-1e-6,"physical approach did not reach X605.1");
  const stopped=approached.rows.at(-1);
  assert(near(stopped.x,605.1)&&near(stopped.targetX,637.1));
  await up();
  const settled=await until((r,e)=>!r.right&&!r.left&&r.vecX===0&&r.frame===1&&e.painted.frame===1,
    "actual release did not settle original idle");
  const ready=settled.rows.at(-1);
  assert(near(ready.x,608.1)&&near(ready.targetX-ready.x,29)&&near(ready.x-stopped.x,3));
  await down("KeyK",2);
  const request=await until((r,e)=>tagged(e,"jump-request").length===1,"physical K was not admitted");
  assert.equal(tagged(request,"jump-request")[0].event.frame,48);
  assert.deepEqual(tagged(request,"launch"),[]);
  await up();
  const raised=await until(r=>r.inAir&&r.y<=548.25&&!r.k,"normal K launch did not reach audited input height");
  const sample=raised.rows.at(-1);
  assert(sample.y>=535&&sample.y<=548.25&&near(sample.x,ready.x));
  assert.deepEqual(tagged(raised,"air-j-request"),[]);
  const launch=tagged(raised,"launch")[0];
  assert.deepEqual([launch.event.frame,launch.r.k],[53,false]);
  await down("KeyJ",3);
  const accepted=await until((r,e)=>tagged(e,"air-j-request").length===1,"physical Air-J was not admitted");
  const air=tagged(accepted,"air-j-request")[0];
  assert.deepEqual([air.event.frame,air.r.j,air.r.inAir,air.r.used],[86,true,true,true]);
  await up();
  const impacted=await until((r,e)=>e.painted.frame===87&&e.painted.hp===960&&
    e.rows.some(r=>r.contact&&r.frame===87),"F87 true near hit did not paint");
  const hit=impacted.rows.find(r=>r.contact&&!r.heldByFreeze);
  assert.deepEqual([hit.frame,hit.hp,hit.freeze,hit.fx.source],[87,960,3,690]);
  const overlap=hit.contact.overlap??hit.contact.hitRect??hit.contact.intersection;
  assert(overlap&&((overlap.width??overlap.w??overlap[2])>0)&&
    ((overlap.height??overlap.h??overlap[3])>0),"Authored F87 contact lacks true positive overlap");
  const shot=process.env.BVN_RUKIA_AIR_J_NEAR_SCREENSHOT?await page.screenshot():null;
  await until((r,e)=>r.frame===1&&e.painted.frame===1&&tagged(e,"idle").length===1,"natural landing did not reach original idle");
  const end=await read(),swings=tagged(end,"swing");
  assert.deepEqual(swings.map(v=>[v.event.frame,v.event.soundId]),[[87,71],[88,72]]);
  assert.equal(swings[1].event.outPoint44100,5286);
  const trace=end.rows.filter(r=>r.world>=ready.world);
  assert.equal(trace.filter(r=>r.contact&&!r.heldByFreeze).length,1);
  assert(trace.filter(r=>r.world<hit.world).every(r=>r.hp===1000));
  assert(trace.filter(r=>r.world>=hit.world).every(r=>r.hp===960));
  const parked=trace.filter(r=>r.world>hit.world&&r.heldByFreeze);
  assert.equal(parked.length,2);
  for(const r of parked)
    assert.deepEqual([r.frame,r.x,r.y,r.targetFrame,r.targetX,r.targetY,r.hp],
      [hit.frame,hit.x,hit.y,hit.targetFrame,hit.targetX,hit.targetY,960]);
  const land=tagged(end,"land")[0],idle=tagged(end,"idle")[0];
  assert.deepEqual([land.event.frame,land.r.inAir,idle.event.callbackFrame],[68,false,76]);
  assert.deepEqual([end.painted.frame,end.painted.y,end.painted.hp],[1,570,960]);
  assert.equal(tagged(end,"air-j-request").length,1);
  assert.equal(tagged(end,"jump-request").length,1);
  assert.deepEqual(await page.evaluate(()=>window.__rukiaAirJAudio),[[44100,1,5286,"running"]]);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_AIR_J_NEAR_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,actualGap:29,
    jumpInputSampleY:sample.y,contactFrame:87,targetHp:960,hitEffect:690,freeze:3,heldRows:2,land:68,recovery:76,
    combatRosterAdmission:false,groundShadowImplemented:false}));
}finally{await browser.close();}
