// Actual K then far Air-U; no contact or roster claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-air-u");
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
      if(b&&((b.numberOfChannels===2&&Math.abs(b.length/b.sampleRate-25344/44100)<.00015)||
        (b.numberOfChannels===1&&Math.abs(b.length/b.sampleRate-12691/22050)<.00015)))
        receipts.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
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
    ["signed-rukia-gigai-far-air-u",false,false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&spawn.y===570&&spawn.targetHp===1000);
  await down("KeyU",1);
  const early=await until(r=>r.u&&!r.inAir,"early physical ground U was not sampled");
  assert.equal(early.rows.at(-1).frame,1);
  assert.deepEqual(tagged(early,"air-u-request"),[]);
  await up();
  await until(r=>!r.u&&r.frame===1,"physical ground U release did not sample");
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
  const cast=await until((r,e)=>e.painted.frame>=118&&e.painted.frame<=122&&e.painted.y<570,
    "original dense ice did not actually paint in the air");
  const shot=process.env.BVN_AIR_U_SHOT?await page.screenshot():null;
  await until((r,e)=>r.frame===1&&e.painted.frame===1&&tagged(e,"idle").length===1,
    "natural Air-U landing/recovery did not return to signed idle");
  await page.clock.runFor(150);
  const end=await read();
  const sequences=["air-u-request","qi","swing","air-u-shine","air-u-fall","land","idle"]
    .map(type=>[type,tagged(end,type)]);
  for(const [type,items] of sequences)assert.equal(items.length,type==="swing"?2:1,"Unexpected "+type+" count");
  const [,qi,swing,shine,fall,land,idle]=sequences.map(v=>v[1]);
  assert.deepEqual(swing.map(v=>v.event.soundId),[77,82]);
  assert.deepEqual(swing.map(v=>v.event.frame),[114,116]);
  assert.deepEqual([shine[0].event.frame,shine[0].event.color],[116,0x28e0f8]);
  const shineWorld=shine[0].r.world;
  assert.deepEqual(end.rows.filter(r=>r.world>=shineWorld&&r.world<shineWorld+7).map(r=>r.shineAlpha),
    [.16,.14,.12,.10,.08,.06,0]);
  assert.equal(end.detachedActor,false);
  assert(fall[0].r.phase==="fall"&&land[0].r.world>fall[0].r.world&&land[0].r.y===570);
  assert.deepEqual([qi[0].event.frame,qi[0].r.qi-spawn.qi,end.rows.at(-1).qi],[112,5,5]);
  assert.deepEqual([fall[0].event.callbackFrame,fall[0].event.frame],[133,63]);
  assert.deepEqual([land[0].event.frame,idle[0].event.callbackFrame,end.painted.frame],[68,76,1]);
  assert(end.rows.every(r=>r.targetHp===1000));
  const audio=await page.evaluate(()=>window.__rukiaAirUAudio);
  assert.deepEqual(audio.map(v=>[v[1],v[3]]),[[2,"running"],[1,"running"]]);
  assert(Math.abs(audio[0][2]/audio[0][0]-25344/44100)<.00015);
  assert(Math.abs(audio[1][2]/audio[1][0]-12691/22050)<.00015);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_AIR_U_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,
    earlyGroundUNotBuffered:true,denseIceFrame:cast.painted.frame,
    cueFrames:swing.map(v=>v.event.frame),audio,shineFrame:shine[0].event.frame,fallFrame:fall[0].event.frame,
    targetHp:1000,contactImplemented:false}));
}finally{await browser.close();}
