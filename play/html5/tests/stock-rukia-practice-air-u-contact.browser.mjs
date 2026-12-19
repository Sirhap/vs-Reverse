// Persistent far Air U, then genuine walk and signed near Air U in one canvas.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-air-u-contact");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,
    deviceScaleFactor:1,serviceWorkers:"block"});
  const flash=[],errors=[];
  await context.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(/\.swf$/i.test(u.pathname)){flash.push(u.pathname);return r.abort();}
    return u.origin===url.origin?r.continue():r.abort();
  });
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const starts=[],original=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(original,this,args),b=this.buffer;
      const cue=b&&[[7,11025,1,8064],[77,44100,2,25344],[82,22050,1,12691],[17,22050,1,3990],
        [3,22050,1,16128],[72,44100,1,8064]]
        .find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(cue)starts.push([cue[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__practiceAirUAudio",{get:()=>starts.slice()});
  });
  await page.addInitScript(()=>{
    const starts=[],original=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(original,this,args),b=this.buffer;
      const cue=b&&[[7,11025,1,8064],[77,44100,2,25344],[82,22050,1,12691],[17,22050,1,3990],
        [1,22050,1,10944],[6,11025,1,9216],[19,22050,1,33888]]
        .find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(cue)starts.push([cue[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__practiceAirContactAudio",{get:()=>starts.slice()});
  });
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const read=()=>page.evaluate(()=>window.bvnRukiaPracticeEvidence);
  const until=async(fn,label)=>{
    for(let i=0;i<650;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await read(),r=e?.rows?.at(-1);
      if(r&&fn(r,e))return e;
      await page.clock.runFor(5);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify((await read())?.rows?.at(-1)));
  };
  const cdp=await context.newCDPSession(page);
  const down=async(key,id)=>{
    const r=await page.locator('#rukia-practice-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No physical practice control: "+key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const idle=r=>r.mode==="walk"&&r.frame===1&&r.vecX===0&&!Object.values(r.held).some(Boolean);
  const eventRows=(e,type,min=-Infinity)=>e.rows.flatMap(r=>r.world<min?[]:
    r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const initial=await until((r,e)=>idle(r)&&e.painted.frame===1,"No signed initial standing pose");
  assert.deepEqual([initial.actor,initial.symbol,initial.target,initial.combatRosterAdmission],["rukia",499,"naruto",false]);
  assert(initial.scope.includes("air-u-contact"));
  const first=initial.rows.at(-1);
  assert(near(first.x,374.1)&&near(first.targetX,637.1)&&first.y===570&&first.hp===1000&&first.qi===0);
  await page.evaluate(()=>Object.defineProperty(window,"__practiceAirUCanvas",{value:document.querySelector("#duel")}));
  await down("KeyK",1);
  const requested=await until((r,e)=>eventRows(e,"jump-request",first.world).length===1,"Physical K did not request jump");
  const request=eventRows(requested,"jump-request",first.world)[0];
  assert.equal(request.event.frame,48);
  assert(request.r.held.k);
  assert.equal(eventRows(requested,"launch",request.r.world).length,0);
  await up();
  const flown=await until(r=>r.mode==="jump"&&r.y<=525&&!r.held.k,"Natural jump never reached input height");
  const launch=eventRows(flown,"launch",request.r.world)[0];
  assert.deepEqual([launch.event.frame,launch.r.held.k,launch.r.y],[53,false,570]);
  await down("KeyU",2);
  const accepted=await until((r,e)=>eventRows(e,"air-u-request",launch.r.world).some(v=>v.r.held.u),
    "Independent physical U did not admit airborne action");
  const air=eventRows(accepted,"air-u-request",launch.r.world)[0];
  assert.equal(air.event.frame,111);
  await up();
  const dense=await until((r,e)=>r.mode==="air-u"&&e.painted.frame>=118&&e.painted.frame<=122&&
    e.painted.y<570&&r.hp===1000&&r.qi===5,"Signed dense Air U did not paint");
  assert(dense.painted.frame>=118&&dense.painted.frame<=122);
  const landed=await until((r,e)=>idle(r)&&eventRows(e,"idle",air.r.world).length===1&&e.painted.frame===1,
    "Air U did not naturally land and return to F1");
  const landing=landed.rows.at(-1),flight=landed.rows.filter(r=>r.world>=air.r.world);
  assert.deepEqual(eventRows(landed,"swing",air.r.world).map(v=>[v.event.frame,v.event.soundId]),[[114,77],[116,82]]);
  assert.deepEqual(eventRows(landed,"qi",air.r.world).map(v=>[v.event.frame,v.event.gain,v.event.after]),[[112,5,5]]);
  assert.deepEqual(eventRows(landed,"air-u-fall",air.r.world).map(v=>[v.event.frame,v.event.callbackFrame]),[[63,133]]);
  assert.deepEqual(eventRows(landed,"land",air.r.world).map(v=>v.event.frame),[68]);
  assert.deepEqual(eventRows(landed,"idle",air.r.world).map(v=>v.event.callbackFrame),[76]);
  assert.deepEqual([landing.y,landing.qi,landing.hp,landing.frame],[570,5,1000,1]);
  assert(flight.every(r=>r.hp===1000&&near(r.targetX,first.targetX)));
  assert.deepEqual(eventRows(landed,"contact",air.r.world),[]);
  await down("KeyD",4);
  const step=await until(r=>r.held.right&&r.x>=534.35-1e-6,"True approach missed X534.35 release point");
  const at=step.rows.at(-1);
  assert(near(at.x,534.35)&&at.hp===1000&&at.qi===5);
  const walk=step.rows.filter(r=>r.world>landing.world&&r.held.right);
  assert(near(walk[0].x,landing.x)&&walk.slice(1).every((r,i)=>near(r.x-walk[i].x,3)));
  await up();
  const ready=(await until(idle,"Actual approach release never settled")).rows.at(-1);
  assert(near(ready.x,537.35)&&near(ready.targetX,637.1)&&near(ready.x-at.x,3));
  assert.deepEqual([ready.y,ready.qi,ready.hp,ready.frame],[570,5,1000,1]);

  await down("KeyK",5);
  const jump2=await until((r,e)=>eventRows(e,"jump-request",ready.world).length===1,"Second physical K did not request");
  const request2=eventRows(jump2,"jump-request",ready.world)[0];
  assert.equal(request2.event.frame,48);
  assert.equal(eventRows(jump2,"launch",request2.r.world).length,0);
  await up();
  const takeoff=await until(r=>r.mode==="jump"&&r.y<=548.25&&!r.held.k,"Second jump missed authored U input band");
  const height=takeoff.rows.at(-1);
  assert(height.y>=535&&near(height.x,ready.x));
  assert.equal(eventRows(takeoff,"launch",ready.world)[0].event.frame,53);
  await down("KeyU",6);
  const admitted=await until((r,e)=>eventRows(e,"air-u-request",ready.world).some(v=>v.r.held.u),
    "Second physical U did not enter signed action");
  assert.equal(eventRows(admitted,"air-u-request",ready.world)[0].event.frame,111);
  await up();
  const impact=await until((r,e)=>e.painted.frame===116&&r.hp===880&&
    e.rows.some(v=>v.world>=ready.world&&v.airUContact),"Second Air U did not really hit Naruto on F116");
  const hit=impact.rows.find(r=>r.world>=ready.world&&r.airUContact);
  assert.deepEqual([hit.frame,hit.hp,hit.qi,hit.targetFrame,hit.freeze],[116,880,25,1033,24]);
  assert.equal(hit.airImpactFx?.source,679,"No original Air U hit effect");
  assert(near(hit.airUContact.hitRect.width,26.610044097900413));
  assert.deepEqual(hit.airUContact.hurtVelocity,{x:6,y:6});
  const victimQi=r=>r.targetQi??r.narutoQi??r.victimQi;
  assert(Math.abs(victimQi(hit)-9.6)<1e-6);
  const shot=process.env.BVN_PRACTICE_AIR_CONTACT_SHOT?await page.screenshot():null;

  const end=await until((r,e)=>idle(r)&&r.targetFrame===1&&r.world>hit.world&&e.painted.frame===1,
    "Second Air U and living victim did not naturally recover");
  const trace=end.rows.filter(r=>r.world>=ready.world);
  assert.equal(trace.filter(r=>r.airUContact).length,1);
  assert(trace.filter(r=>r.world<hit.world).every(r=>r.hp===1000));
  assert(trace.filter(r=>r.world>=hit.world).every(r=>r.hp===880&&r.qi===25));
  const parked=trace.filter(r=>r.world>hit.world&&r.world<hit.world+24);
  assert.equal(parked.length,23);
  assert(parked.every(r=>r.frame===hit.frame&&r.x===hit.x&&r.y===hit.y&&r.hp===880&&r.targetFrame===1033&&r.targetX===hit.targetX));
  assert.equal(trace.find(r=>r.world===hit.world+24)?.freeze,0);
  const downAt=trace.findIndex(r=>r.targetFrame===1070);
  const getting=trace.findIndex(r=>r.targetFrame===1079);
  assert(downAt>=0&&getting>downAt);
  assert.equal(trace.slice(downAt+1,getting+1).filter(r=>r.animation).length,30);
  assert.deepEqual(trace[downAt].airFloorFx?.map(f=>f.source),[280,246]);
  assert.deepEqual([...new Set(trace.filter(r=>r.targetFrame>=1079&&r.targetFrame<=1085).map(r=>r.targetFrame))],
    [1079,1080,1081,1082,1083,1084,1085]);
  assert.deepEqual(eventRows(end,"swing",ready.world).map(v=>[v.event.frame,v.event.soundId]),[[114,77],[116,82]]);
  assert.deepEqual(eventRows(end,"qi",ready.world).map(v=>[v.event.frame,v.event.gain,v.event.after]),[[112,5,10]]);
  const victim=trace.flatMap(r=>r.victimEvents??[]);
  assert(victim.length>0,"No owned victim output from original living knockdown");
  assert.equal(eventRows(end,"air-u-request",first.world).length,2);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__practiceAirUCanvas===document.querySelector("#duel")),true);
  const audio=await page.evaluate(()=>window.__practiceAirContactAudio);
  assert.deepEqual(audio,[7,77,82,17,7,77,82,1,6,19,17].map(id=>[id,"running"]));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_AIR_CONTACT_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    firstQi:5,approachX:ready.x,nearInputY:height.y,contact:116,targetHP:880,qi:25,targetQi:victimQi(hit),
    heldRows:23,downHoldCallbacks:30,audio:audio.map(v=>v[0]),victimCues:victim.flatMap(e=>e.soundIds??(e.soundId!=null?[e.soundId]:[])),
    combatRosterAdmission:false}));
}finally{await browser.close();}
