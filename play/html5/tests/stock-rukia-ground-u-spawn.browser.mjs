// Actual neutral Ground-U and its original near hit at unchanged spawn coordinates.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-ground-u-spawn");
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
      const known=[[77,44100,2,25344],[82,22050,1,11291],[1,22050,1,10944],[6,11025,1,9216],
        [16,22050,1,26262],[22,22050,1,15296]];
      const cue=b&&known.find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(cue)receipts.push([cue[0],this.context.state]);
      return out;
    };
    Object.defineProperty(window,"__rukiaGroundUAudio",{get:()=>receipts.slice()});
  });
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const read=()=>page.evaluate(()=>window.bvnRukiaGroundUEvidence);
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
    const r=await page.locator('#rukia-ground-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No physical Ground-U route control: "+key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const tagged=(e,type)=>e.rows.flatMap(r=>r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const initial=await until((r,e)=>r.frame===1&&e.painted.frame===1,"original standing paint missing");
  assert.deepEqual([initial.scope,initial.contactImplemented,initial.combatRosterAdmission],
    ["signed-rukia-gigai-spawn-ground-u",true,false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&near(spawn.targetX-spawn.x,263));
  assert(spawn.y===570&&spawn.targetHp===1000);

  await down("KeyU",1);
  const used=await until(r=>r.u&&r.used&&r.frame!==1,"neutral physical U was not admitted");
  assert(used.rows.at(-1).world>spawn.world);
  await up();
  const painted=await until((r,e)=>e.painted.frame===345&&r.targetHp===900&&
    e.rows.some(v=>v.contact&&!v.heldByFreeze),"original Ground U F345 spawned hit not painted");
  const hit=painted.rows.find(r=>r.contact&&!r.heldByFreeze);
  assert.deepEqual([hit.frame,hit.targetHp,hit.freeze],[345,900,24]);
  assert.deepEqual([hit.impactFx?.source,hit.targetFrame,hit.targetActionState,hit.qi,hit.targetQi],[679,1033,22,20,8]);
  assert(near(hit.x,spawn.x)&&near(hit.targetX,spawn.targetX),"Principals were moved artificially before impact");
  const shot=process.env.BVN_GROUND_U_SPAWN_SHOT?await page.screenshot():null;

  const ended=await until((r,e)=>r.frame===1&&e.painted.frame===1&&
    r.world>hit.world&&r.targetFrame===1&&r.targetHp===900,"Both signed actors did not naturally recover");
  const trace=ended.rows.filter(r=>r.world>=spawn.world);
  const early=trace.filter(r=>r.frame>=341&&r.frame<=344);
  assert.deepEqual([...new Set(early.map(r=>r.frame))],[341,342,343,344]);
  assert(early.every(r=>r.targetHp===1000&&!r.contact));
  assert.equal(trace.filter(r=>r.contact&&!r.heldByFreeze).length,1);
  assert(trace.filter(r=>r.world>=hit.world).every(r=>r.targetHp===900));
  assert(trace.filter(r=>r.world<=hit.world).every(r=>near(r.x,spawn.x)&&near(r.targetX,spawn.targetX)));
  const parked=trace.filter(r=>r.world>hit.world&&r.heldByFreeze);
  assert.equal(parked.length,23);
  for(const r of parked)
    assert.deepEqual([r.frame,r.x,r.y,r.targetFrame,r.targetX,r.targetY,r.targetHp],
      [hit.frame,hit.x,hit.y,hit.targetFrame,hit.targetX,hit.targetY,900]);
  const resume=trace.find(r=>r.world>hit.world&&!r.heldByFreeze);
  assert.deepEqual([resume.world,resume.freeze],[hit.world+24,0]);
  assert(trace.some(r=>r.world>resume.world&&
    (!near(r.targetX,hit.targetX)||!near(r.targetY,hit.targetY))&&r.targetFrame!==1),
    "Ordinary victim motion never followed the hitstop");
  assert(trace.filter(r=>r.world>hit.world).every(r=>!String(r.targetPose).match(/dead|ko/i)));
  assert.deepEqual(tagged(ended,"swing").map(v=>[v.event.frame,v.event.soundId]),[[339,77],[341,82]]);
  const victimFrames=[...new Set(trace.filter(r=>r.world>=hit.world).map(r=>r.targetFrame))];
  assert.deepEqual(victimFrames,[1033,1046,1051,1052,1061,1070,1079,1080,1081,1082,1083,1084,1085,1]);
  const children=trace.filter(r=>r.animation&&!r.heldByFreeze&&r.targetFrame===1046).map(r=>r.targetChildFrame);
  assert.deepEqual(children,[2,3,4,5,6,7,8,9,10,1,2,3,4]);
  assert(trace.some(r=>r.targetFrame===1061&&r.targetInAir&&r.targetY<570));
  const downAt=trace.findIndex(r=>r.targetFrame===1070),upAt=trace.findIndex(r=>r.targetFrame===1079);
  assert.equal(trace.slice(downAt+1,upAt+1).filter(r=>r.animation&&!r.heldByFreeze).length,15);
  assert.deepEqual(trace.flatMap(r=>r.victimEvents?.filter(e=>e.effects)??[]).map(e=>e.effects[0].symbol),[543,261]);
  const audio=await page.evaluate(()=>window.__rukiaGroundUAudio);
  assert.deepEqual(audio,[[77,"running"],[82,"running"],[1,"running"],[6,"running"],[16,"running"],[22,"running"]]);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_GROUND_U_SPAWN_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,spawnGap:263,
    hitFrame:345,targetHp:900,freeze:24,heldWorlds:23,postHitMotion:true,
    observedVictimFrames:victimFrames,audio:audio.map(v=>v[0]),
    finalVictimFrame:1,combatRosterAdmission:false}));
}finally{await browser.close();}
