// Original practice pause, while an actual physical K jump is underway.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-title-return");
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
  assert(initial.scope.includes("title-return"));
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
  const hud=opened.hud;
  assert(hud);
  const confirm=e=>e?.titleConfirm??e?.pause?.titleConfirm??e?.pause?.confirm??null;
  const panelOpen=e=>confirm(e)?.open===true||e?.pause?.panel==="title-confirm";
  const option=c=>c?.selected??c?.choice??c?.focus??c?.index;
  const audio=()=>page.evaluate(()=>window.__practiceAirUAudio.map(raw=>raw[0]));
  const pauseLocked=e=>{
    assert.deepEqual(e.rows.at(-1),frozen);
    assert.deepEqual(e.hud,hud);
    assert.equal(e.rows.length,opened.rows.length);
  };
  await page.keyboard.down("s");
  await until((r,e)=>e.pause?.index===0&&!panelOpen(e),"Original S wrap did not focus GAME TITLE");
  await page.keyboard.up("s");
  await page.keyboard.down("j");
  const first=await until((r,e)=>panelOpen(e),"Trusted J did not open signed title confirmation");
  assert.equal(confirm(first).tweenProgress,0);
  assert.deepEqual([confirm(first).paint.panelY,confirm(first).paint.focus],[600,"no"]);
  pauseLocked(first);
  await page.clock.runFor(115);
  const early=await read();
  assert(panelOpen(early)&&confirm(early).tweenProgress>0&&confirm(early).tweenProgress<1,"Source panel did not slide on its independent 200ms clock");
  pauseLocked(early);
  await page.keyboard.up("j");
  const no=await until((r,e)=>panelOpen(e)&&confirm(e).tweenProgress===1,"Original panel did not settle");
  assert([1,"no","NO"].includes(option(confirm(no))),"Original default is not NO");
  pauseLocked(no);
  const cue=await audio();
  assert(cue.includes(223)&&cue.indexOf(223)<cue.indexOf(224));
  const shot=process.env.BVN_TITLE_CONFIRM_SHOT?await page.screenshot():null;
  await page.keyboard.down("j");
  const noExit=await until((r,e)=>e.pause?.open&&!panelOpen(e)&&e.pause.index===0,"Actual default NO did not return to existing pause");
  await page.keyboard.up("j");
  await page.clock.runFor(20);
  pauseLocked(noExit);
  assert.equal(await page.evaluate(()=>window.bvnStockTitleEvidence??null),null);

  await page.keyboard.down("j");
  await until((r,e)=>panelOpen(e),"Second signed title modal did not open");
  await page.keyboard.up("j");
  await page.clock.runFor(20);
  await page.keyboard.down("a");
  const yes=await until((r,e)=>panelOpen(e)&&[0,"yes","YES"].includes(option(confirm(e))),"Real A did not focus YES");
  await page.keyboard.up("a");
  pauseLocked(yes);
  await page.keyboard.down("j");
  await page.clock.runFor(20);
  await page.keyboard.up("j");
  let title;
  for(let i=0;i<550;i++){
    if(errors.length)throw new Error(errors.join("; "));
    const t=await page.evaluate(()=>window.bvnStockTitleEvidence);
    if(t?.phase==="title"){title=t;break;}
    await page.clock.runFor(5);await sleep(4);
  }
  assert(title&&title.rootFrame>=2&&title.rootFrame<=3,"Fresh original F2 title did not appear");
  assert(!title.titleInput);
  let drawn;
  for(let i=0;i<550;i++){
    drawn=await page.evaluate(()=>window.bvnStockTitleEvidence?.drawn);
    if(drawn)break;
    await page.clock.runFor(5);await sleep(4);
  }
  assert(drawn,"Original title did not actually paint");
  assert.deepEqual(await audio(),[7,223,223,223,224,224,223,224,223,224]);
  assert.equal(await page.evaluate(()=>window.__proofPauseCanvas===document.querySelector("#duel")),true);
  const old=await read();
  assert(!old?.pause?.open&&!panelOpen(old),"Old practice pause overlay still in control");
  assert.equal(await page.evaluate(()=>document.querySelector("#rukia-practice-controls")?.hidden??true),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_TITLE_CONFIRM_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,noPreservesPractice:true,
    yesRebuiltTitleFrame:title.rootFrame,menuCues:await audio(),combatRosterAdmission:false}));
}finally{await browser.close();}
