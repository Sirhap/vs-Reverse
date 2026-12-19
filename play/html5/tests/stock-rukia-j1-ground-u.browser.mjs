// Genuine first J into Ground U: grant, release, and simultaneous J2 priority.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j1-ground-u");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const proofs=[];
let shot;
try{
  for(const lane of ["grant","early-release","j2-priority"]){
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
    const starts=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args),b=this.buffer;
      const match=b&&[[72,44100,1,8064],[77,44100,2,25344],[82,22050,1,11291]]
        .find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(match)starts.push([match[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__rukiaJ1GroundUAudio",{get:()=>starts.slice()});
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
  const point=async(key,id)=>{
    const r=await page.locator('#rukia-ground-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No physical Ground-U route control: "+key);
    return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
  };
  const down=async(...pairs)=>cdp.send("Input.dispatchTouchEvent",{
    type:"touchStart",touchPoints:await Promise.all(pairs.map(([key,id])=>point(key,id))),
  });
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const tagged=(e,type)=>e.rows.flatMap(r=>r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const initial=await until((r,e)=>r.frame===1&&e.painted.frame===1,"original standing paint missing");
  assert.equal(initial.scope,"signed-rukia-gigai-j1-ground-u");
  assert.equal(initial.combatRosterAdmission,false);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.targetHp===1000);
  await down(["KeyA",1]);
  const approached=await until(r=>r.left&&r.x<=335.1+1e-6,"physical retreat missed original X335.1");
  assert(near(approached.rows.at(-1).x,335.1));
  await up();
  const settled=await until((r,e)=>!r.left&&!r.right&&r.vecX===0&&r.frame===1&&r.facing===1&&e.painted.frame===1,
    "retreat release did not restore signed F1 and natural facing");
  const start=settled.rows.at(-1);
  assert(near(start.x,332.1)&&near(start.targetX-start.x,305));

  await down(["KeyJ",2]);
  const first=await until((r,e)=>r.j&&tagged(e,"j1-request").length===1,"physical J1 not admitted");
  assert(first.rows.at(-1).frame<157);
  await up();
  await until(r=>!r.j&&r.phase==="j1","J release was not sampled during first attack");
  if(lane==="early-release"){
    await down(["KeyU",3]);
    const early=await until(r=>r.u&&r.phase==="j1"&&r.frame<157,"Early U was not sampled before grant");
    assert(!early.rows.at(-1).grantU);
    await up();
    await until(r=>!r.u&&r.phase==="j1"&&r.frame<157,"Early U release missed pre-grant interval");
  }
  const unlocked=await until(r=>r.grantU&&r.phase==="j1"&&r.frame>=157&&r.frame<=162,
    "Original F157 ground-U grant not observed");
  assert.equal(unlocked.rows.at(-1).frame,157);
  if(lane==="grant"){
    await down(["KeyU",4]);
    const admitted=await until((r,e)=>r.u&&tagged(e,"ground-u-request").length===1,
      "Physical U at J1 grant did not admit");
    const i=admitted.rows.findIndex(r=>r.events.some(event=>event.type==="ground-u-request"));
    assert(i>0);
    const previous=admitted.rows[i-1],receipt=admitted.rows[i].events.find(e=>e.type==="ground-u-request");
    assert(previous.phase==="j1"&&previous.grantU&&previous.frame>=157&&previous.frame<=162);
    assert.equal(receipt.priorFrame,previous.frame);
    assert(near(receipt.chainEntrySpend,previous.vecX*.5));
    assert(near(admitted.rows[i].x,previous.x+receipt.chainEntrySpend)&&admitted.rows[i].vecX===0);
    await up();
    await until((r,e)=>r.phase==="ground-u"&&e.painted.frame>=345&&e.painted.frame<=347,
      "Original J1→U element did not actually paint");
    if(process.env.BVN_J1_GROUND_U_SHOT)shot=await page.screenshot();
  }else if(lane==="j2-priority"){
    await down(["KeyJ",5],["KeyU",6]);
    const priority=await until((r,e)=>tagged(e,"j2-request").length===1,"True simultaneous J/U did not prioritize J2");
    const dispatch=tagged(priority,"j2-request")[0].r;
    assert(dispatch.j&&dispatch.u&&dispatch.phase==="j2");
    assert.deepEqual(tagged(priority,"ground-u-request"),[]);
    await up();
  }
  const end=await until((r,e)=>r.frame===1&&e.painted.frame===1&&r.world>unlocked.rows.at(-1).world,
    "Action did not naturally recover to original F1");
  assert(end.rows.every(r=>r.targetHp===1000&&near(r.targetX,spawn.targetX)));
  assert.equal(tagged(end,"ground-u-request").length,lane==="grant"?1:0);
  assert.equal(tagged(end,"j2-request").length,lane==="j2-priority"?1:0);
  const swings=tagged(end,"swing").map(v=>[v.event.frame,v.event.soundId]);
  assert(swings.some(v=>v[0]===153&&v[1]===72));
  if(lane==="grant")assert.deepEqual(swings,[[153,72],[339,77],[341,82]]);
  else assert(!swings.some(v=>v[1]===77||v[1]===82));
  const expected=lane==="grant"?[72,77,82]:lane==="early-release"?[72]:[72,72];
  const audio=await page.evaluate(()=>window.__rukiaJ1GroundUAudio);
  assert.deepEqual(audio,expected.map(cue=>[cue,"running"]));
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  proofs.push({lane,grant:157,groundU:tagged(end,"ground-u-request").length,j2:tagged(end,"j2-request").length,
    swings,audio:expected,targetHp:1000});
  await context.close();
  }
  if(shot)await writeFile(process.env.BVN_J1_GROUND_U_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed-rukia-gigai-j1-ground-u",viewport:[844,390],physicalTouch:true,proofs}));
}finally{await browser.close();}
