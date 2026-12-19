// One uninterrupted private session: far Air J, real approach, then near Air J.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-air-j-contact");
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
    const starts=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args),b=this.buffer;
      const match=b&&[[7,11025,1,8064],[71,44100,2,13824],["air-72",44100,1,5286],[17,22050,1,3990],
        [3,22050,1,16128],["ground-72",44100,1,8064]]
        .find(([,hz,channels,frames])=>b.sampleRate===hz&&b.numberOfChannels===channels&&b.length===frames);
      if(match)starts.push([match[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__practiceAirJContactAudio",{get:()=>starts.slice()});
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
  const initial=await until((r,e)=>idle(r)&&e.painted.frame===1,"Missing signed initial standing pose");
  assert(initial.scope.includes("air-j-contact"));
  assert.deepEqual([initial.actor,initial.symbol,initial.target,initial.combatRosterAdmission],["rukia",499,"naruto",false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1));
  assert.deepEqual([spawn.y,spawn.hp,spawn.qi],[570,1000,0]);
  await page.evaluate(()=>Object.defineProperty(window,"__practiceAirJContactCanvas",{value:document.querySelector("#duel")}));
  async function jump(id,minWorld,height){
    await down("KeyK",id);
    const requested=await until((r,e)=>eventRows(e,"jump-request",minWorld).length===1,"Actual K was not admitted");
    const request=eventRows(requested,"jump-request",minWorld)[0];
    assert.equal(request.event.frame,48);
    assert(request.r.held.k);
    assert.equal(eventRows(requested,"launch",request.r.world).length,0);
    await up();
    const flying=await until(r=>r.mode==="jump"&&r.y<=height&&!r.held.k,"Actual jump did not reach input height");
    const launch=eventRows(flying,"launch",request.r.world)[0];
    assert.deepEqual([launch.event.frame,launch.event.soundId,launch.r.held.k],[53,7,false]);
    return {min:launch.r.world,at:flying.rows.at(-1)};
  }
  const jAir=await jump(1,spawn.world,465);
  await down("KeyJ",2);
  const j=await until((r,e)=>eventRows(e,"air-j-request",jAir.min).some(v=>v.r.held.j),
    "Actual airborne J was not admitted");
  const jStart=eventRows(j,"air-j-request",jAir.min)[0];
  assert.equal(jStart.event.frame,86);
  await up();
  const show=await until((r,e)=>r.mode==="air-j"&&e.painted.y<570&&r.airJShadow?.paintOrder?.length>0,
    "No actually painted signed Air-J blue image");
  assert(show.rows.at(-1).frame>=87);
  assert(show.painted.y<570);
  const jRecovered=await until((r,e)=>idle(r)&&e.painted.frame===1&&eventRows(e,"idle",jStart.r.world).length===1,
    "Air J did not naturally land and recover");
  const firstLanding=jRecovered.rows.at(-1);
  assert.deepEqual([firstLanding.y,firstLanding.hp,firstLanding.qi],[570,1000,0]);
  assert(firstLanding.x>spawn.x);
  assert.deepEqual(eventRows(jRecovered,"swing",jStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[87,71],[88,72]]);
  assert.equal(eventRows(jRecovered,"swing",jStart.r.world)[1].event.outPoint44100,5286);
  assert.deepEqual(eventRows(jRecovered,"land",jStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[68,17]]);
  assert.deepEqual(eventRows(jRecovered,"idle",jStart.r.world).map(v=>v.event.callbackFrame),[76]);

  await down("KeyD",3);
  const moving=await until(r=>r.held.right&&r.x>=605.1-1e-6,"Physical approach missed X605.1");
  const stop=moving.rows.at(-1);
  assert(near(stop.x,605.1)&&near(stop.targetX,637.1)&&stop.hp===1000);
  const steps=moving.rows.filter(r=>r.world>firstLanding.world&&r.held.right);
  assert(near(steps[0].x,firstLanding.x));
  assert(steps.slice(1).every((r,i)=>near(r.x-steps[i].x,3)));
  await up();
  const ready=(await until(idle,"Physical approach never settled")).rows.at(-1);
  assert(near(ready.x,608.1)&&near(ready.targetX-ready.x,29)&&near(ready.x-stop.x,3));
  assert.equal(ready.qi,0);
  const nearAir=await jump(4,ready.world,548.25);
  assert(nearAir.at.y>=535&&near(nearAir.at.x,ready.x));
  await down("KeyJ",5);
  const accepted=await until((r,e)=>eventRows(e,"air-j-request",nearAir.min).some(v=>v.r.held.j),
    "Second physical Air-J not admitted");
  const entry=eventRows(accepted,"air-j-request",nearAir.min)[0];
  assert.equal(entry.event.frame,86);
  await up();
  const impact=await until((r,e)=>e.painted.frame===87&&r.hp===960&&
    e.rows.some(v=>v.world>=entry.r.world&&v.airJContact),"True F87 Air-J hit did not paint");
  const hit=impact.rows.find(v=>v.world>=entry.r.world&&v.airJContact);
  const victimQi=r=>r.targetQi??r.narutoQi??r.victimQi;
  const hitRect=hit.airJContact.hitRect??hit.airJContact.overlap;
  assert(hitRect&&near(hitRect.width,2.287409210205169)&&near(hitRect.height,28.101489257812545));
  assert.deepEqual([hit.frame,hit.hp,hit.targetFrame,hit.freeze,hit.airJImpactFx?.source],[87,960,1033,3,690]);
  assert(near(hit.qi,6.8)&&near(victimQi(hit),3.2));
  const shot=process.env.BVN_PRACTICE_AIRJ_CONTACT_SHOT?await page.screenshot():null;
  const end=await until((r,e)=>idle(r)&&r.targetFrame===1&&e.painted.frame===1&&
    eventRows(e,"idle",entry.r.world).length===1,"Second Air-J and target did not recover naturally");
  const trace=end.rows.filter(r=>r.world>=ready.world);
  assert.equal(trace.filter(r=>r.airJContact).length,1);
  assert(end.rows.filter(r=>r.world<hit.world).every(r=>r.hp===1000&&!r.airJContact));
  assert(trace.filter(r=>r.world>=hit.world).every(r=>r.hp===960&&near(r.qi,6.8)));
  const parked=trace.filter(r=>r.world>hit.world&&r.world<=hit.world+2);
  assert.equal(parked.length,2);
  assert(parked.every(r=>r.frame===87&&r.targetFrame===1033&&r.x===hit.x&&r.y===hit.y&&
    r.targetX===hit.targetX&&r.hp===960));
  const resumed=trace.find(r=>r.world===hit.world+3);
  assert.equal(resumed?.freeze,0);
  assert(near(resumed.targetX,638.6)&&near(resumed.targetY,573));
  assert.deepEqual(eventRows(end,"swing",entry.r.world).map(v=>[v.event.frame,v.event.soundId]),[[87,71],[88,72]]);
  assert.deepEqual(eventRows(end,"land",entry.r.world).map(v=>[v.event.frame,v.event.soundId]),[[68,17]]);
  assert.deepEqual(eventRows(end,"idle",entry.r.world).map(v=>v.event.callbackFrame),[76]);
  assert.equal(eventRows(end,"jump-request",spawn.world).length,2);
  assert.equal(eventRows(end,"air-j-request",spawn.world).length,2);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__practiceAirJContactCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(await page.evaluate(()=>window.__practiceAirJContactAudio),[7,71,"air-72",17,7,71,3,"air-72",17].map(id=>[id,"running"]));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_AIRJ_CONTACT_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    firstInputY:jAir.at.y,secondInputY:nearAir.at.y,settledGap:29,contact:87,finalHp:960,
    qi:6.8,targetQi:3.2,heldRows:2,cues:[7,71,72,17,7,71,3,72,17],combatRosterAdmission:false}));
}finally{await browser.close();}
