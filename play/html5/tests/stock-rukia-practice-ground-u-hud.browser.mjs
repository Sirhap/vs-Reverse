// One uninterrupted private session: near Air J, real retreat, then near Air U.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-ground-u-hud");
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
        [3,22050,1,16128],[77,44100,2,25344],[82,22050,1,12691],["ground82",22050,1,11291],[16,22050,1,26262],[22,22050,1,15296],["ground-72",44100,1,8064],
        [1,22050,1,10944],[6,11025,1,9216],[19,22050,1,33888]]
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
  const hudSamples=[];
  const captureHud=async(label,hp,p1Qi,p2Qi)=>{
    const sample=await page.evaluate(()=>{
      const e=window.bvnRukiaPracticeEvidence,h=e?.hud,c=document.querySelector("#duel");
      if(!h||!c)return null;
      const stats=e.rows.at(-1);
      // Keep real canvas pixels for later stable exact-color assertions.
      const ctx=c.getContext("2d");
      const hpPixels=Array.from(ctx.getImageData(0,41,c.width,1).data);
      const qiPixels=Array.from(ctx.getImageData(0,570,c.width,1).data);
      return {h,hpPixels,qiPixels,w:c.width,hp:stats.hp,qi:stats.qi,targetQi:stats.targetQi??stats.narutoQi??stats.victimQi};
    });
    assert(sample?.h,"Missing original HUD renderer receipt for "+label);
    assert(near(sample.hp,hp)&&near(sample.qi,p1Qi)&&near(sample.targetQi,p2Qi));
    assert.deepEqual([sample.h.verified,sample.h.template,sample.h.hpbarFrame,sample.h.qiFrame,sample.h.timer],
      [true,195,25,15,"infinity"]);
    assert.deepEqual(sample.h.draws.filter(d=>d.id.startsWith("portrait-")&&d.mask).map(d=>[d.id,d.maskSymbol,d.scaleX]),
      [["portrait-rukia",113,1],["portrait-naruto",113,-1]]);
    assert(sample.h.draws.some(d=>d.id==="timer-infinite"&&d.symbol===131));
    assert(!sample.h.draws.some(d=>d.id.startsWith("digit-")));
    assert(near(sample.h.seats[0].qiProcess,p1Qi/100)&&near(sample.h.seats[1].qiProcess,p2Qi/100));
    hudSamples.push({label,...sample});
  };
  const initial=await until((r,e)=>idle(r)&&e.painted.frame===1,"Missing signed initial standing pose");
  assert(initial.scope.includes("ground-u-hud"));
  assert.deepEqual([initial.actor,initial.symbol,initial.target,initial.combatRosterAdmission],["rukia",499,"naruto",false]);
  const visibleControls=await page.locator('#rukia-practice-controls button[data-key]').evaluateAll(buttons=>
    buttons.filter(e=>!e.hidden&&getComputedStyle(e).visibility!=="hidden"&&e.getBoundingClientRect().width>0)
      .map(e=>{const b=e.getBoundingClientRect();return {key:e.dataset.key,x:b.x,y:b.y,right:b.right,bottom:b.bottom};}));
  assert(["KeyA","KeyD","KeyJ","KeyK","KeyU"].every(key=>visibleControls.some(c=>c.key===key)));
  assert(visibleControls.every(c=>c.x>=0&&c.y>=0&&c.right<=844.01&&c.bottom<=390.01));
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1));
  assert.deepEqual([spawn.y,spawn.hp,spawn.qi],[570,1000,0]);
  await captureHud("initial",1000,0,0);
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
  await down("KeyD",3);
  const moving=await until(r=>r.held.right&&r.x>=605.1-1e-6,"Physical approach missed X605.1");
  const stop=moving.rows.at(-1);
  assert(near(stop.x,605.1)&&near(stop.targetX,637.1)&&stop.hp===1000);
  const steps=moving.rows.filter(r=>r.world>spawn.world&&r.held.right);
  assert(near(steps[0].x,spawn.x));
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
  await captureHud("air-j-recovered",960,6.8,3.2);
  const warm=end.rows.at(-1);
  assert(near(warm.x,620.1)&&near(warm.targetX,660.35),"Unexpected signed first-hit recovery position");
  assert.deepEqual([warm.y,warm.hp,warm.frame,warm.targetFrame],[570,960,1,1]);
  assert(near(warm.qi,6.8)&&near(victimQi(warm),3.2));

  await down("KeyA",6);
  const retreat=await until(r=>r.held.left&&r.x<=563.1+1e-6,"Physical retreat missed X563.1");
  const backed=retreat.rows.at(-1);
  assert(near(backed.x,563.1)&&near(backed.targetX,warm.targetX));
  const retreats=retreat.rows.filter(r=>r.world>warm.world&&r.held.left);
  assert(near(retreats[0].x,warm.x)&&retreats.slice(1).every((r,i)=>near(r.x-retreats[i].x,-3)));
  await up();
  const uReady=(await until(r=>idle(r)&&r.facing===1&&r.targetFrame===1,"Retreat release must settle facing right"))
    .rows.at(-1);
  assert(near(uReady.x,560.1)&&near(uReady.x-backed.x,-3)&&near(uReady.targetX,660.35));
  assert.deepEqual([uReady.hp,uReady.frame,uReady.y],[960,1,570]);
  const airU=await jump(7,uReady.world,548.25);
  assert(airU.at.y>=535&&near(airU.at.x,uReady.x));
  await down("KeyU",8);
  const u=await until((r,e)=>eventRows(e,"air-u-request",airU.min).some(v=>v.r.held.u),"Actual U did not admit");
  const uEntry=eventRows(u,"air-u-request",airU.min)[0];
  assert.equal(uEntry.event.frame,111);
  await up();
  const heavy=await until((r,e)=>e.painted.frame===116&&r.hp===840&&
    e.rows.some(v=>v.world>=uEntry.r.world&&v.airUContact),"Original Air-U F116 did not truly hit");
  const uHit=heavy.rows.find(r=>r.world>=uEntry.r.world&&r.airUContact);
  assert.deepEqual([uHit.frame,uHit.hp,uHit.targetFrame,uHit.freeze],[116,840,1033,24]);
  assert(near(uHit.qi,26.8)&&near(victimQi(uHit),12.8)&&uHit.airImpactFx?.source===679);
  assert.equal(uHit.airURange,"near-air-link");
  assert(near(uHit.airUContact.hitRect.x,646.6399559020996)&&near(uHit.airUContact.hitRect.width,26.610044097900413));

  const final=await until((r,e)=>idle(r)&&r.targetFrame===1&&r.targetCanBeHit&&r.targetCachedBodyFrame===1&&e.painted.frame===1&&
    eventRows(e,"idle",uEntry.r.world).length===1,"New Air-U and living knockdown did not recover");
  const uTrace=final.rows.filter(r=>r.world>=uReady.world);
  assert(uTrace.filter(r=>r.world<uHit.world).every(r=>r.hp===960&&!r.airUContact));
  assert(uTrace.filter(r=>r.world>=uHit.world).every(r=>r.hp===840&&near(r.qi,26.8)));
  assert.equal(uTrace.filter(r=>r.airUContact).length,1);
  const frozen=uTrace.filter(r=>r.world>uHit.world&&r.world<uHit.world+24);
  assert.equal(frozen.length,23);
  assert(frozen.every(r=>r.frame===116&&r.targetFrame===1033&&r.x===uHit.x&&r.y===uHit.y&&
    r.targetX===uHit.targetX&&r.hp===840));
  const atDown=uTrace.findIndex(r=>r.targetFrame===1070),atRise=uTrace.findIndex(r=>r.targetFrame===1079);
  assert(atDown>=0&&atRise>atDown);
  assert.equal(uTrace.slice(atDown+1,atRise+1).filter(r=>r.animation).length,30);
  assert.deepEqual(uTrace[atDown].airFloorFx?.map(f=>f.source),[280,246]);
  assert.deepEqual(eventRows(final,"swing",uEntry.r.world).map(v=>[v.event.frame,v.event.soundId]),[[114,77],[116,82]]);
  assert.deepEqual(eventRows(final,"land",uEntry.r.world).map(v=>[v.event.frame,v.event.soundId]),[[68,17]]);
  assert.equal(eventRows(final,"jump-request",spawn.world).length,2);
  assert.equal(eventRows(final,"air-j-request",spawn.world).length,1);
  assert.equal(eventRows(final,"air-u-request",spawn.world).length,1);
  await captureHud("air-u-recovered",840,26.8,12.8);
  const recovered=final.rows.at(-1);
  assert.deepEqual([recovered.hp,recovered.frame,recovered.targetFrame,recovered.y],[840,1,1,570]);
  assert(near(recovered.qi,26.8)&&near(victimQi(recovered),12.8));
  assert(near(recovered.x,546.35)&&near(recovered.targetX,659.35));
  await down("KeyU",9);
  const ground=await until((r,e)=>eventRows(e,"ground-u-request",recovered.world).some(v=>v.r.held.u),
    "Actual neutral grounded U not admitted from natural recovery");
  const gEntry=eventRows(ground,"ground-u-request",recovered.world)[0];
  assert(near(gEntry.r.x,recovered.x)&&near(gEntry.r.targetX,recovered.targetX));
  await up();
  const contact=await until((r,e)=>e.painted.frame===342&&r.hp===740&&
    e.rows.some(v=>v.world>=gEntry.r.world&&v.groundUContact),"Ground U did not physically hit after ordinary recovery");
  const gHit=contact.rows.find(r=>r.world>=gEntry.r.world&&r.groundUContact);
  assert.equal(gHit.frame,342);
  assert(near(gHit.groundUContact.hitRect.x,645.6399559020996)&&near(gHit.groundUContact.hitRect.width,26.610044097900413));
  assert.deepEqual([gHit.hp,gHit.targetFrame,gHit.freeze],[740,1033,24]);
  // F338 contributes 5 separately, and this F342 hit contributes 15.
  const preHit=contact.rows.find(r=>r.world===gHit.world-1);
  assert(preHit&&near(preHit.qi,31.8)&&near(gHit.qi-preHit.qi,15)&&near(gHit.qi,46.8)&&near(victimQi(gHit),20.8));
  assert.equal(gHit.groundImpactFx?.source,679);
  const finished=await until((r,e)=>idle(r)&&r.targetFrame===1&&r.world>gHit.world&&e.painted.frame===1,
    "Ground U ordinary bounce/get-up did not naturally recover");
  const gTrace=finished.rows.filter(r=>r.world>=gEntry.r.world);
  assert.equal(gTrace.filter(r=>r.groundUContact).length,1);
  assert(gTrace.filter(r=>r.world<gHit.world).every(r=>r.hp===840&&!r.groundUContact));
  assert(gTrace.filter(r=>r.world>=gHit.world).every(r=>r.hp===740&&near(r.qi,gHit.qi)));
  const deposited=gTrace.filter(r=>r.world>gHit.world&&r.world<gHit.world+24);
  assert.equal(deposited.length,23);
  assert(deposited.every(r=>r.frame===gHit.frame&&r.x===gHit.x&&r.y===gHit.y&&r.targetFrame===1033&&
    r.targetX===gHit.targetX&&r.hp===740));
  const gDown=gTrace.findIndex(r=>r.targetFrame===1070),riseAt=gTrace.findIndex(r=>r.targetFrame===1079);
  assert(gDown>=0&&riseAt>gDown);
  assert.equal(gTrace.slice(gDown+1,riseAt+1).filter(r=>r.animation).length,15);
  assert(gTrace.some(r=>r.targetFrame===1061),"Original ordinary bounce frame absent");
  assert.deepEqual(eventRows(finished,"swing",gEntry.r.world).map(v=>[v.event.frame,v.event.soundId]),[[339,77],[341,82]]);
  const floorCues=gTrace.flatMap(r=>r.victimEvents??[]).flatMap(e=>e.soundIds??(e.soundId!=null?[e.soundId]:(e.effects??[]).map(f=>f.soundId).filter(Boolean)));
  assert(floorCues.includes(16)&&floorCues.includes(22)&&floorCues.indexOf(16)<floorCues.indexOf(22));
  await captureHud("ground-u-recovered",740,46.8,20.8);
  const shot=process.env.BVN_PRACTICE_HUD_SHOT?await page.screenshot():null;
  assert.deepEqual(hudSamples.map(s=>s.hp),[1000,960,840,740]);
  // Original #109 HP live strip is green; inspect a fixed opaque row through
  // its right-seat mirrored transform (698 - 263.95, length 260).
  const green=(sample,x,y)=>{
    const i=x*4,[r,g,b,alpha]=sample.hpPixels.slice(i,i+4);
    return alpha===255&&g>=130&&g>r+70&&b<45;
  };
  for(const sample of hudSamples){
    const expected=434.05+260*sample.hp/1000;
    for(const offset of [-6,-5,-4])assert(green(sample,Math.floor(expected)+offset,41),
      "Actual P2 HP fill ends before signed target in "+sample.label);
    if(sample.hp<1000)for(const offset of [5,6,7])assert(!green(sample,Math.floor(expected)+offset,41),
      "Actual P2 HP fill extends beyond signed target in "+sample.label);
    // P1 stays undamaged across all actions.
    assert(green(sample,357,41));
    const qiRows=sample.h.draws.filter(row=>row.id==="qi-segment-1");
    if(sample.qi===0)assert.equal(qiRows.length,0);
    else{
      assert.equal(qiRows.length,2);
      assert(near(qiRows[0].width,139*sample.qi/100)&&near(qiRows[1].width,139*sample.targetQi/100));
      for(const row of qiRows){
        const x=Math.floor(row.x+row.width/2);
        const [r,g,b,a]=sample.qiPixels.slice(x*4,x*4+4);
        assert(a===255&&r<55&&g>160&&b>185,"Original cyan Qi fill missing inside "+row.seat+" "+sample.label);
      }
    }
  }
  assert.deepEqual(finished.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__practiceAirJContactCanvas===document.querySelector("#duel")),true);
  const actual=await page.evaluate(()=>window.__practiceAirJContactAudio);
  assert.deepEqual(actual.map(v=>v[0]),[7,71,3,"air-72",17,7,77,82,1,6,19,17,77,"ground82",1,6,16,22]);
  assert(actual.every(v=>v[1]==="running"));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_HUD_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    liveContactFrames:[87,116,gHit.frame],finalHp:740,qi:gHit.qi,targetQi:20.8,audio:actual.map(v=>v[0]),combatRosterAdmission:false}));
}finally{await browser.close();}
