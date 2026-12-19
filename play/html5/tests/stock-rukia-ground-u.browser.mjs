// Actual neutral Ground-U from a source-authored far approach, without impact claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-ground-u");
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
        (b.numberOfChannels===1&&Math.abs(b.length/b.sampleRate-11291/22050)<.00015)))
        receipts.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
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
    ["signed-rukia-gigai-far-ground-u",false,false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.y===570&&spawn.targetHp===1000);
  await down("KeyA",1);
  const approach=await until(r=>r.left&&r.x<=317.1+1e-6,"physical A never reached original retreat release point");
  assert(near(approach.rows.at(-1).x,317.1));
  await up();
  const settled=await until((r,e)=>!r.left&&!r.right&&r.vecX===0&&r.frame===1&&r.facing===1&&e.painted.frame===1,
    "released original walk did not naturally settle and face opponent");
  const from=settled.rows.at(-1);
  assert(near(from.x,314.1)&&near(from.targetX-from.x,323));
  assert(323>281.54466);
  await down("KeyU",2);
  const used=await until(r=>r.u&&r.used&&r.frame!==1,"neutral physical U was not admitted");
  assert(used.rows.at(-1).world>from.world);
  await up();
  const cast=await until((r,e)=>e.painted.frame>=345&&e.painted.frame<=347&&r.y===570,
    "original far ice did not paint on the ground");
  const shot=process.env.BVN_GROUND_U_SHOT?await page.screenshot():null;
  const ended=await until((r,e)=>r.frame===1&&e.painted.frame===1&&e.rows.some(v=>v.frame===367),
    "original Ground U did not naturally recover");
  const trace=ended.rows.filter(r=>r.world>=from.world);
  const qi=trace.findIndex(r=>r.frame===338&&r.qi===spawn.qi+5);
  assert(qi>0&&trace.slice(0,qi).every(r=>r.qi===spawn.qi));
  assert.deepEqual(tagged(ended,"swing").map(v=>[v.event.frame,v.event.soundId]),[[339,77],[341,82]]);
  const shine=trace.find(r=>r.frame===341&&r.shineAlpha>0);
  assert(shine,"No actual original F341 source shine");
  const color=shine.events.find(e=>/shine/.test(e.type))?.color;
  if(color!=null)assert.equal(color,0x2ab3fb);
  assert(trace.some(r=>r.frame===349&&r.actionState===40));
  const recovery=trace.findIndex((r,i)=>i>qi&&r.frame===1);
  assert.equal(trace[recovery-1].frame,367);
  assert(trace.every(r=>r.targetHp===1000&&near(r.targetX,spawn.targetX)));
  const audio=await page.evaluate(()=>window.__rukiaGroundUAudio);
  assert.deepEqual(audio.map(v=>[v[1],v[3]]),[[2,"running"],[1,"running"]]);
  assert(Math.abs(audio[0][2]/audio[0][0]-25344/44100)<.00015);
  assert(Math.abs(audio[1][2]/audio[1][0]-11291/22050)<.00015);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_GROUND_U_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,settledX:from.x,rangeGap:323,
    castFrame:cast.painted.frame,qiGain:5,cues:[77,82],audio,finalFrame:1,targetHp:1000,contactImplemented:false}));
}finally{await browser.close();}
