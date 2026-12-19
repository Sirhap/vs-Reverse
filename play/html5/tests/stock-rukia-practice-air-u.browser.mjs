// One private canvas: far Air U, original landing, real approach and ground J.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-air-u");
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
  assert(initial.scope.includes("air-u"));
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
  const airShot=process.env.BVN_PRACTICE_AIRU_SHOT?await page.screenshot():null;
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
  await until(r=>r.held.right&&r.targetX-r.x<=41,"Real right walk did not reach signed ground range");
  await up();
  const adjacent=(await until(idle,"Approach did not settle to neutral")).rows.at(-1);
  const gap=adjacent.targetX-adjacent.x;
  assert(gap>28&&gap<41.8&&adjacent.x>landing.x&&adjacent.facing===1&&adjacent.y===570);
  const walkRows=(await read()).rows.filter(r=>r.world>landing.world&&r.held.right);
  assert(walkRows.length>20&&near(walkRows[0].x,landing.x)&&walkRows.slice(1).every((r,i)=>near(r.x-walkRows[i].x,3)));
  assert.equal(adjacent.qi,5);
  assert(near(adjacent.targetX,first.targetX));
  await down("KeyJ",5);
  await until((r,e)=>eventRows(e,"attack-request",adjacent.world).some(v=>v.r.held.j),
    "Physical neutral-ground J did not request original attack");
  await up();
  const hit=await until((r,e)=>e.painted.frame===151&&e.painted.targetFrame===1033&&
    e.painted.hp===970&&eventRows(e,"contact",adjacent.world).length===1,"Expected signed F151 contact");
  const contact=eventRows(hit,"contact",adjacent.world)[0];
  assert.deepEqual([contact.r.hp,contact.r.targetFrame,contact.r.freeze,contact.event.frame],[970,1033,3,151]);
  const shot=process.env.BVN_PRACTICE_GROUNDJ_SHOT?await page.screenshot():null;
  const end=await until((r,e)=>idle(r)&&e.painted.frame===1&&
    eventRows(e,"attack-idle",adjacent.world).length===1,"Ground J did not recover");
  assert.equal(end.painted.hp,970);
  assert(near(end.rows.at(-1).qi,10.1)&&near(end.rows.at(-1).targetQi,2.4));
  assert(end.rows.filter(r=>r.world>=landing.world&&r.world<contact.r.world).every(r=>r.qi===5));
  assert(end.rows.filter(r=>r.world>=contact.r.world).every(r=>near(r.qi,10.1)));
  assert.equal(eventRows(end,"contact",landing.world).length,1);
  assert.deepEqual(eventRows(end,"contact",adjacent.world).map(({event})=>event.frame),[151]);
  assert.deepEqual(eventRows(end,"swing",adjacent.world).map(({event})=>[event.frame,event.soundId]),[[153,72]]);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__practiceAirUCanvas===document.querySelector("#duel")),true);
  const audio=await page.evaluate(()=>window.__practiceAirUAudio);
  assert.deepEqual(audio,[7,77,82,17,3,72].map(id=>[id,"running"]));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(airShot)await writeFile(process.env.BVN_PRACTICE_AIRU_SHOT,airShot,{flag:"wx"});
  if(shot)await writeFile(process.env.BVN_PRACTICE_GROUNDJ_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    airUFrame:dense.painted.frame,land:68,qiAfterLanding:5,qiAfterHit:10.1,approachGap:gap,targetHP:970,contactFrame:151,audio:audio.map(v=>v[0]),combatRosterAdmission:false}));
}finally{await browser.close();}
