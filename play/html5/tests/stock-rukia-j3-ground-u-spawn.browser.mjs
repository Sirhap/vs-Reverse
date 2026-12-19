// Genuine held J1→J2→J3 then U from original spawn.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j3-ground-u-spawn");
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
    const starts=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args),b=this.buffer;
      const match=b&&[[72,44100,1,8064],[142,44100,2,13824],[143,22050,2,8261],[77,44100,2,25344],[82,22050,1,11291],[1,22050,1,10944],
        [6,11025,1,9216],[16,22050,1,26262],[22,22050,1,15296]]
        .find(([,rate,channels,length])=>b.sampleRate===rate&&b.numberOfChannels===channels&&b.length===length);
      if(match)starts.push([match[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__rukiaJ3GroundUAudio",{get:()=>starts.slice()});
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
  assert.equal(initial.scope,"signed-rukia-gigai-j3-ground-u-spawn");
  assert.equal(initial.combatRosterAdmission,false);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1)&&spawn.y===570&&spawn.targetHp===1000);

  await down(["KeyJ",1]);
  const chained=await until((r,e)=>tagged(e,"j3-request").length===1,
    "one physical held J did not produce all three owned admissions");
  const entry=tagged(chained,"j3-request")[0];
  assert(entry.r.j&&entry.r.frame>=204&&entry.r.frame<=205);
  assert.deepEqual(["j1-request","j2-request","j3-request"].map(type=>tagged(chained,type).length),[1,1,1]);
  const j1=tagged(chained,"j1-request")[0].r;
  assert(chained.rows.filter(r=>r.world>=j1.world&&r.world<=entry.r.world).every(r=>r.j));
  await up();
  const unlocked=await until(r=>r.grantU&&r.frame===223&&!r.j,"original F223 ground-U grant not observed");
  assert(unlocked.rows.every(r=>!r.contact&&r.targetHp===1000&&!r.left&&!r.right));
  await down(["KeyU",2]);
  const admitted=await until((r,e)=>r.u&&tagged(e,"ground-u-request").length===1,
    "physical U at J3 grant did not admit");
  const i=admitted.rows.findIndex(r=>r.events.some(event=>event.type==="ground-u-request"));
  assert(i>0);
  const previous=admitted.rows[i-1],input=admitted.rows[i],receipt=input.events.find(e=>e.type==="ground-u-request");
  assert(previous.grantU&&previous.frame>=223&&previous.frame<=235);
  assert.equal(receipt.priorFrame??receipt.grantFrame,previous.frame);
  if(receipt.priorX!=null)assert(near(receipt.priorX,previous.x));
  const spent=receipt.chainEntrySpend;
  assert(near(spent,previous.vecX*.5)&&near(input.x,previous.x+spent)&&near(input.x,439.5));
  await up();

  const impact=await until((r,e)=>e.painted.frame===344&&r.targetHp===900&&
    e.rows.some(v=>v.contact&&!v.heldByFreeze),"genuine spawned F344 U hit did not paint");
  const hit=impact.rows.find(r=>r.contact&&!r.heldByFreeze);
  assert.deepEqual([hit.frame,hit.targetFrame,hit.targetHp,hit.freeze],[344,1033,900,24]);
  assert.deepEqual([hit.impactFx?.source,hit.targetActionState,hit.qi,hit.targetQi],[679,22,20,8]);
  assert(near(hit.contact.hitRect.width,24.082328033447425));
  const shot=process.env.BVN_J3_GROUND_U_SHOT?await page.screenshot():null;
  const end=await until((r,e)=>r.frame===1&&r.targetFrame===1&&e.painted.frame===1&&r.world>hit.world,
    "source attacker and living target did not naturally recover");
  const trace=end.rows.filter(r=>r.world>=spawn.world);
  assert(trace.every(r=>!r.left&&!r.right));
  assert(trace.filter(r=>r.world<hit.world).every(r=>r.targetHp===1000&&!r.contact));
  assert.deepEqual([...new Set(trace.filter(r=>r.frame>=341&&r.frame<=343).map(r=>r.frame))],[341,342,343]);
  assert.equal(trace.filter(r=>r.contact&&!r.heldByFreeze).length,1);
  assert(trace.filter(r=>r.world>=hit.world).every(r=>r.targetHp===900));
  const parked=trace.filter(r=>r.world>hit.world&&r.heldByFreeze);
  assert.equal(parked.length,23);
  assert(parked.every(r=>r.frame===344&&r.targetFrame===1033&&r.x===hit.x&&r.y===hit.y&&
    r.targetX===hit.targetX&&r.targetY===hit.targetY&&r.targetHp===900));
  const resume=trace.find(r=>r.world>hit.world&&!r.heldByFreeze);
  assert.deepEqual([resume.world,resume.freeze],[hit.world+24,0]);
  const required=[1033,1046,1051,1052,1061,1070,1079,1080,1081,1082,1083,1084,1085,1];
  let cursor=-1;
  for(const frame of required){
    const next=trace.findIndex((r,j)=>j>cursor&&r.world>=hit.world&&r.targetFrame===frame);
    assert(next>cursor,"Missing authored victim frame "+frame);
    cursor=next;
  }
  assert(trace.every(r=>!String(r.targetPose).match(/dead|ko/i)));
  const effects=trace.flatMap(r=>r.events)
    .flatMap(e=>Array.isArray(e.soundIds)?e.soundIds:Number.isInteger(e.soundId)?[e.soundId]:[]);
  assert.deepEqual(effects,[72,72,142,143,77,82,1,6,16,22]);
  const played=await page.evaluate(()=>window.__rukiaJ3GroundUAudio);
  assert.deepEqual(played,effects.map(id=>[id,"running"]));
  assert.equal(tagged(end,"j1-request").length,1);
  assert.equal(tagged(end,"ground-u-request").length,1);
  assert.equal(tagged(end,"j2-request").length,1);
  assert.equal(tagged(end,"j3-request").length,1);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_J3_GROUND_U_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,spawnGap:263,
    priorSourceFrame:previous.frame,previousX:previous.x,admittedX:input.x,oldSpend:spent??null,
    hitFrame:344,targetHp:900,freeze:24,heldRows:23,victimPath:required,soundOrder:effects,combatRosterAdmission:false}));
}finally{await browser.close();}
