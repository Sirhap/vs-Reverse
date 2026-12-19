// Actual Air J then Air U in sequential jumps on the same untouched canvas.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-air-j-u");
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
    const starts=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args),b=this.buffer;
      const match=b&&[[7,11025,1,8064],[71,44100,2,13824],["air-72",44100,1,5286],[17,22050,1,3990],
        [77,44100,2,25344],[82,22050,1,12691],["ground-72",44100,1,8064]]
        .find(([,hz,channels,frames])=>b.numberOfChannels===channels&&Math.abs(b.length/b.sampleRate-frames/hz)<.00015);
      if(match)starts.push([match[0],this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__practiceAirJUAudio",{get:()=>starts.slice()});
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
  assert(initial.scope.includes("air-j-u"));
  assert.deepEqual([initial.actor,initial.symbol,initial.target,initial.combatRosterAdmission],["rukia",499,"naruto",false]);
  const spawn=initial.rows.at(-1);
  assert(near(spawn.x,374.1)&&near(spawn.targetX,637.1));
  assert.deepEqual([spawn.y,spawn.hp,spawn.qi],[570,1000,0]);
  await page.evaluate(()=>Object.defineProperty(window,"__practiceAirJUCanvas",{value:document.querySelector("#duel")}));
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
  const shot=process.env.BVN_PRACTICE_AIRJ_SHOT?await page.screenshot():null;
  const jRecovered=await until((r,e)=>idle(r)&&e.painted.frame===1&&eventRows(e,"idle",jStart.r.world).length===1,
    "Air J did not naturally land and recover");
  const firstLanding=jRecovered.rows.at(-1);
  assert.deepEqual([firstLanding.y,firstLanding.hp,firstLanding.qi],[570,1000,0]);
  assert(firstLanding.x>spawn.x);
  assert.deepEqual(eventRows(jRecovered,"swing",jStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[87,71],[88,72]]);
  assert.equal(eventRows(jRecovered,"swing",jStart.r.world)[1].event.outPoint44100,5286);
  assert.deepEqual(eventRows(jRecovered,"land",jStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[68,17]]);
  assert.deepEqual(eventRows(jRecovered,"idle",jStart.r.world).map(v=>v.event.callbackFrame),[76]);

  const uAir=await jump(3,firstLanding.world,525);
  assert(near(uAir.at.x,firstLanding.x));
  assert.deepEqual([uAir.at.hp,uAir.at.qi],[1000,0]);
  await down("KeyU",4);
  const u=await until((r,e)=>eventRows(e,"air-u-request",uAir.min).some(v=>v.r.held.u),
    "Actual second airborne action did not admit U");
  const uStart=eventRows(u,"air-u-request",uAir.min)[0];
  assert.equal(uStart.event.frame,111);
  await up();
  const dense=await until((r,e)=>r.mode==="air-u"&&e.painted.frame>=118&&e.painted.frame<=122&&r.qi===5,
    "Original Air-U dense ice not painted after first jump");
  const end=await until((r,e)=>idle(r)&&e.painted.frame===1&&eventRows(e,"idle",uStart.r.world).length===1,
    "Air U did not naturally land and return to original F1");
  const last=end.rows.at(-1);
  assert.deepEqual([last.y,last.hp,last.qi],[570,1000,5]);
  assert.deepEqual(eventRows(end,"swing",uStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[114,77],[116,82]]);
  assert.deepEqual(eventRows(end,"land",uStart.r.world).map(v=>[v.event.frame,v.event.soundId]),[[68,17]]);
  assert.deepEqual(eventRows(end,"idle",uStart.r.world).map(v=>v.event.callbackFrame),[76]);
  assert.equal(eventRows(end,"jump-request",spawn.world).length,2);
  assert.equal(eventRows(end,"air-j-request",spawn.world).length,1);
  assert.equal(eventRows(end,"air-u-request",spawn.world).length,1);
  assert(end.rows.every(r=>r.hp===1000&&near(r.targetX,spawn.targetX)&&!r.contact&&!r.airUContact));
  assert.deepEqual(last.airJShadow.paintOrder,[]);
  await down("KeyJ",5);
  const ground=await until((r,e)=>eventRows(e,"attack-request",last.world).some(v=>v.r.held.j),
    "Ground J did not remain available after both air attacks");
  await up();
  const groundEnd=await until((r,e)=>idle(r)&&eventRows(e,"attack-idle",ground.rows.at(-1).world).length===1,
    "Ground J did not recover in the same canvas");
  assert.deepEqual(eventRows(groundEnd,"swing",last.world).map(v=>[v.event.frame,v.event.soundId]),[[153,72]]);
  assert.deepEqual(groundEnd.manifests,initial.manifests);
  assert.deepEqual(await page.evaluate(()=>window.__practiceAirJUAudio),
    [7,71,"air-72",17,7,77,82,17,"ground-72"].map(id=>[id,"running"]));
  assert.equal(await page.evaluate(()=>window.__practiceAirJUCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_AIRJ_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    airJFrame:show.painted.frame,airUFrame:dense.painted.frame,airJJInputY:jAir.at.y,airUInputY:uAir.at.y,
    cues:[7,71,"air-72",17,7,77,82,17,"ground-72"],targetHp:1000,qi:5,combatRosterAdmission:false}));
}finally{await browser.close();}
