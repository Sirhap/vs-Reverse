// Real K then Air-J in the private far lane, without contact or shadow claims.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-air-j");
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
    ["signed-rukia-gigai-far-air-j","rukia",499,"naruto",false,false,false]);
  assert.equal(initial.airManifest,"0ad9b5df777ee99849a742f1c6a9ec585f49c933a07b51d93b6466a83d986237");
  assert.equal(initial.audioManifest,"357e51c8207a5208a068d3c4d5a8b60c2bf6f52e17878505c41060ef4d8f327e");
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1));
  assert.equal(spawn.y,570);
  await down("KeyJ",1);
  const early=await until(r=>r.j&&!r.inAir,"early physical ground J was not sampled");
  assert.equal(early.rows.at(-1).frame,1);
  assert.deepEqual(tagged(early,"air-j-request"),[]);
  await up();
  await until(r=>!r.j&&r.frame===1,"ground J release was not sampled");
  await down("KeyK",2);
  const request=await until((r,e)=>tagged(e,"jump-request").length===1,"physical K was not admitted");
  assert.equal(tagged(request,"jump-request")[0].event.frame,48);
  assert.deepEqual(tagged(request,"launch"),[]);
  await up();
  const raised=await until(r=>r.inAir&&r.y<=525&&!r.k,"normal K launch did not genuinely reach air height");
  assert.deepEqual(tagged(raised,"air-j-request"),[],"ground J improperly buffered into airborne grant");
  const launch=tagged(raised,"launch")[0];
  assert.deepEqual([launch.event.frame,launch.r.k],[53,false]);
  await down("KeyJ",3);
  const accepted=await until((r,e)=>tagged(e,"air-j-request").length===1,"physical Air-J was not admitted");
  const air=tagged(accepted,"air-j-request")[0];
  assert.deepEqual([air.event.frame,air.r.j,air.r.inAir,air.r.used],[86,true,true,true]);
  await up();
  const drawn=await until((r,e)=>e.painted.phase==="air-j"&&e.painted.frame>=88&&e.painted.frame<=99&&
    e.painted.y<570&&Number.isInteger(e.painted.childFrame),"actual airborne source cel not painted");
  assert(drawn.painted.x>=spawn.x&&drawn.painted.childFrame>=1&&drawn.painted.childFrame<=8);
  const shot=process.env.BVN_RUKIA_AIR_J_SCREENSHOT?await page.screenshot():null;
  await until((r,e)=>r.frame===1&&e.painted.frame===1&&tagged(e,"idle").length===1,"natural landing did not reach original idle");
  await page.clock.runFor(160);
  const end=await read(),swings=tagged(end,"swing");
  assert.deepEqual(swings.map(v=>[v.event.frame,v.event.soundId]),[[87,71],[88,72]]);
  assert.equal(swings[1].event.outPoint44100,5286);
  assert.deepEqual([swings[0].r.vecX,swings[0].r.vecY],[6,12]);
  const land=tagged(end,"land")[0],idle=tagged(end,"idle")[0];
  assert.deepEqual([land.event.frame,land.r.inAir,idle.event.callbackFrame],[68,false,76]);
  assert(land.r.y>=570&&land.r.y<=582);
  assert.deepEqual([end.painted.frame,end.painted.y],[1,570]);
  assert(end.painted.x>air.r.x&&end.rows.some(r=>r.world>swings[0].r.world&&r.world<land.r.world&&r.y>swings[0].r.y));
  assert.equal(tagged(end,"air-j-request").length,1);
  assert.equal(tagged(end,"jump-request").length,1);
  assert(end.rows.every(r=>near(r.targetX,spawn.targetX)&&r.targetY===spawn.targetY&&r.hp===1000));
  assert.deepEqual(await page.evaluate(()=>window.__rukiaAirJAudio),[[44100,1,5286,"running"]]);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_AIR_J_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],physicalTouch:true,earlyGroundJNotBuffered:true,
    swings:[71,72],land:68,recovery:76,targetHp:1000,contactImplemented:false,groundShadowImplemented:false}));
}finally{await browser.close();}
