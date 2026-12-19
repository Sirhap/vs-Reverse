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
  assert.deepEqual(opened.pause.paint.rows.map(r=>[r.key,r.action]),[
    ["game-title","preview-only"],["move-list","move-list"],["continue","continue"],
  ]);
  assert.equal(opened.pause.paint.scale,1.1);
  const hud=opened.hud;
  assert(hud,"Original practice HUD missing under pause");
  const fx=frozen.fx??null;
  const darkPixel=await page.evaluate(()=>{
    const c=document.querySelector("#duel"),ctx=c.getContext("2d");
    return Array.from(ctx.getImageData(200,41,1,1).data);
  });
  assert(darkPixel[3]===255&&darkPixel.slice(0,3).every(v=>v<=129),"Known opaque HUD fill did not darken beneath pause");
  await page.clock.runFor(420);
  const menu=await read();
  assert(menu.pause.open&&menu.pause.menuTick>opened.pause.menuTick,"Original menu ticks must continue during pause");
  assert.equal(menu.rows.length,opened.rows.length);
  assert.deepEqual(menu.rows.at(-1),frozen);
  assert.deepEqual(menu.hud,hud);
  assert.deepEqual(menu.rows.at(-1).fx??null,fx);
  const shot=process.env.BVN_PRACTICE_PAUSE_SHOT?await page.screenshot():null;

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
  await page.keyboard.down("Escape");
  const reopened=await until((r,e)=>e.pause?.open===true,"Physical Escape did not reopen menu");
  assert.equal(reopened.pause.index,2);
  await page.keyboard.up("Escape");
  await page.clock.runFor(25);
  await page.keyboard.down("Escape");
  const closed=await until((r,e)=>!e.pause?.open,"Physical Escape did not silently resume on second pause");
  await page.keyboard.up("Escape");
  await page.clock.runFor(25);
  assert.equal(eventRows(closed,"attack-request",frozen.world).length,0);
  assert.equal(await page.evaluate(()=>window.__proofPauseCanvas===document.querySelector("#duel")),true);
  const openBtn=await page.locator("[data-practice-pause-toggle]").boundingBox();
  const tap=async(x,y,id)=>{
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id,x:Math.round(x),y:Math.round(y)}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  await tap(openBtn.x+openBtn.width/2,openBtn.y+openBtn.height/2,2);
  const touchPaused=await until((r,e)=>e.pause?.open===true,"Actual mobile pause adapter did not open menu");
  const row=touchPaused.pause.paint.rows.find(r=>r.action==="continue");
  const canvas=await page.locator("#duel").boundingBox();
  await tap(canvas.x+(row.x+row.width/2)*canvas.width/800,canvas.y+(row.y+row.height/2)*canvas.height/600,3);
  await until((r,e)=>!e.pause?.open,"Actual Continue touch did not resume");
  assert.deepEqual(await page.evaluate(()=>window.__practiceAirUAudio),[7,223,224,17,224].map(id=>[id,"running"]));
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_PRACTICE_PAUSE_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,keyboard:"Escape/J",
    physicalInitialJump:true,touchContinue:true,audio:[7,223,224,17,224],worldFrozen:true,menuActorsIndependent:true,noCatchup:true,staleJBlocked:true,combatRosterAdmission:false}));
}finally{await browser.close();}
