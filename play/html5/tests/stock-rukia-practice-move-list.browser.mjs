// Original practice pause, while an actual physical K jump is underway.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-pause");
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
        [3,22050,1,16128],[72,44100,1,8064],[223,22050,1,6341],[224,22050,1,13750]]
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
  const initial=await until((r,e)=>idle(r)&&e.painted.frame===1&&!e.pause?.open,"Signed standing practice did not initialize");
  assert(initial.scope.includes("pause"));
  assert.equal(initial.combatRosterAdmission,false);
  const original=initial.rows.at(-1);
  assert.deepEqual([original.y,original.hp],[570,1000]);
  await page.evaluate(()=>Object.defineProperty(window,"__proofPauseCanvas",{value:document.querySelector("#duel")}));
  await down("KeyK",1);
  await until((r,e)=>eventRows(e,"jump-request",original.world).length===1,"Actual K did not request");
  await up();
  const flying=await until(r=>r.y<=510&&r.y>470&&r.mode==="jump"&&!r.freeze,"No ordinary jump to pause");
  assert(!flying.pause?.open);
  await page.keyboard.down("Escape");
  const opened=await until((r,e)=>e.pause?.open===true,"Trusted Escape did not open original pause");
  await page.keyboard.up("Escape");
  const frozen=opened.rows.at(-1);
  assert(frozen.y<570&&frozen.mode==="jump"&&!frozen.freeze);
  assert.equal(opened.pause.index,2,"Original default pause focus not CONTINUE");
  assert(opened.pause.paint.rows.some(v=>v.key==="move-list"),"Original MOVE LIST row absent");
  const hud=opened.hud;
  assert(hud);
  const moveList=e=>e.moveList??e.pause?.moveList??null;
  const listOpen=e=>moveList(e)?.open===true||e.pause?.panel==="move-list";
  await page.keyboard.down("w");
  await until((r,e)=>e.pause?.open&&e.pause.index===1,"Trusted W did not focus MOVE LIST");
  await page.keyboard.up("w");
  await page.clock.runFor(20);
  await page.keyboard.down("j");
  const list=await until((r,e)=>listOpen(e),"Fresh trusted J did not open original MOVE LIST");
  const paint=moveList(list)?.paint??moveList(list)?.painted??list.pause?.paint?.moveList;
  assert(paint.verified&&paint.view==="move-list","Original full-page bitmap paint receipt absent");
  assert.equal(paint.moveListManifest,"d2e05915ef8a627fb2d971b8d117de4cf8743c461ebf837b851f8bfa75614b07");
  assert.equal(paint.draws.find(d=>d.kind==="move-list-bitmap")?.symbol,2219);
  assert.deepEqual(paint.rows.map(r=>[r.key,r.x,r.y,r.action]),[["back",360,525,"move-list-back"]]);
  assert.equal(list.pause.moveList.ready,true,"First original MoveList construction starts enabled");
  const pixels=await page.evaluate(async()=>{
    const url=new URL("./original-assets/stock-practice-move-list/move-list.jpg",location.href);
    const original=await createImageBitmap(await (await fetch(url)).blob());
    const ref=new OffscreenCanvas(800,600).getContext("2d");
    ref.drawImage(original,0,0);original.close();
    const out=document.querySelector("#duel").getContext("2d");
    const a=ref.getImageData(0,0,800,500).data,b=out.getImageData(0,0,800,500).data;
    return {checked:a.length,changed:a.reduce((n,v,i)=>n+Number(v!==b[i]),0)};
  });
  assert.deepEqual(pixels,{checked:1600000,changed:0});
  assert.deepEqual(list.rows.at(-1),frozen);
  assert.deepEqual(list.hud,hud);
  await page.clock.runFor(220);
  assert(listOpen(await read()),"Held confirm repeated into BACK");
  await page.keyboard.up("j");
  await page.clock.runFor(20);
  const displayed=await read();
  assert.deepEqual(displayed.rows.at(-1),frozen);
  assert.deepEqual(displayed.hud,hud);
  assert.equal(displayed.rows.length,opened.rows.length);
  const shot=process.env.BVN_PRACTICE_MOVE_LIST_SHOT?await page.screenshot():null;
  await page.keyboard.down("j");
  const back=await until((r,e)=>e.pause?.open&&!listOpen(e)&&e.pause.index===1,
    "Actual BACK confirm did not return to paused MOVE LIST focus");
  await page.keyboard.up("j");
  await page.clock.runFor(20);
  assert.deepEqual(back.rows.at(-1),frozen);
  assert.deepEqual(back.hud,hud);
  await page.keyboard.down("j");
  const reopened=await until((r,e)=>listOpen(e),"Fresh J did not reopen the same MoveList");
  await page.keyboard.up("j");
  assert.equal(reopened.pause.moveList.ready,false);
  const row=reopened.pause.moveList.paint.rows[0],box=await page.locator("#duel").boundingBox();
  const x=Math.round(box.x+(row.x+row.width/2)*box.width/800),y=Math.round(box.y+(row.y+row.height/2)*box.height/600);
  async function tap(){
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:2,x,y}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }
  await tap();await page.clock.runFor(40);
  const gated=await read();assert(gated.pause.moveList.open&&!gated.pause.moveList.ready);
  await until((r,e)=>e.pause.moveList.ready,"Reopened MoveList did not unlock at its original delay");
  await tap();
  await until((r,e)=>e.pause.open&&!listOpen(e)&&e.pause.index===1,"Trusted touch BACK did not return");
  await page.keyboard.down("s");
  await until((r,e)=>e.pause?.open&&e.pause.index===2,"Trusted S did not select CONTINUE");
  await page.keyboard.up("s");
  await page.keyboard.down("j");
  const resumed=await until((r,e)=>!e.pause?.open,"Trusted default CONTINUE did not resume");
  await page.clock.runFor(70);
  const heldRows=(await read()).rows.filter(r=>r.world>frozen.world);
  assert(heldRows.length>0&&heldRows[0].world===frozen.world+1,"Resume skipped or caught up world ticks");
  assert(heldRows.length<13,"Long pause leaked catch-up callbacks");
  assert(heldRows.every(r=>!r.held.j&&r.hp===1000),"The still-held menu J leaked into combat");
  assert.equal(eventRows(resumed,"attack-request",frozen.world).length,0);
  await page.keyboard.up("j");
  const recovered=await until((r,e)=>idle(r)&&e.painted.frame===1&&
    eventRows(e,"idle",frozen.world).length===1,"Jump did not naturally land after CONTINUE");
  assert.deepEqual(eventRows(recovered,"land",frozen.world).map(v=>v.event.frame),[68]);
  assert.deepEqual(eventRows(recovered,"idle",frozen.world).map(v=>v.event.callbackFrame),[76]);
  assert.equal(eventRows(recovered,"attack-request",frozen.world).length,0);
  assert.equal(recovered.rows.at(-1).hp,1000);
  assert.equal(await page.evaluate(()=>window.__proofPauseCanvas===document.querySelector("#duel")),true);
  const audio=await page.evaluate(()=>window.__practiceAirUAudio);
  assert.deepEqual(audio,[7,223,223,223,224,224,224,224,223,224,17].map(id=>[id,"running"]));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_MOVE_LIST_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,keyboard:"Escape/W/J/BACK/S/J",
    physicalInitialJump:true,moveListBack:true,reopenDelay:true,touchBack:true,bitmapChannelChanges:pixels.changed,audio:audio.map(v=>v[0]),worldFrozen:true,menuActorsIndependent:true,noCatchup:true,staleJBlocked:true,combatRosterAdmission:false}));
}finally{await browser.close();}
