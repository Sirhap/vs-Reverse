// Trusted Chromium touch-to-Mode21 with independent original keyboard seats.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","cpu-cold");
url.searchParams.set("touch-menu","original");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await context.newPage();
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const fake=Date.UTC(2026,0,1);
  await p.clock.install({time:fake});await p.clock.pauseAt(fake+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await context.newCDPSession(p);
  const tap=async(x,y,id)=>{
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(x),y:Math.round(y),id}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const pick=async(x,y,id)=>{
    const r=await p.locator("#duel").boundingBox();
    assert(r?.height>0);
    return tap(r.x+r.width*x/800,r.y+r.height*y/600,id);
  };
  const titleUntil=async(fn,label)=>{
    for(let i=0;i<500;i++){
      const t=await p.evaluate(()=>window.bvnStockTitleEvidence);
      if(t&&fn(t))return t;
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label);
  };
  const update=await titleUntil(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01,"No UPDATE");
  const ack=update.boot.button;
  await pick(ack.x+(ack.width??ack.w)/2,ack.y+(ack.height??ack.h)/2,20);
  await titleUntil(t=>t.titleInput&&t.rootFrame===50,"No acknowledged title F50");
  await pick(400,300,21);
  await titleUntil(t=>t.menuInput&&t.rootFrame===75,"No accessible parent menu");
  const menuRow=async(key,id)=>{
    const t=await titleUntil(t=>t.rows.some(r=>r.key===key),"Missing menu row "+key);
    const r=t.rows.find(r=>r.key===key);
    await pick(r.x+r.width/2,r.y+r.height/2,id);
  };
  await p.evaluate(()=>Object.defineProperty(window,"__bvnMode21SameDocument",{value:true}));
  await menuRow("single",22);await p.clock.runFor(230);
  await menuRow("people",23);
  await titleUntil(t=>t.section==="single"&&t.phase==="ready"&&
    (t.focus===1||t.focus==="people"),"First 2P tap did not only focus");
  await p.clock.runFor(210);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null);
  await menuRow("people",24);
  await titleUntil(t=>t.phase==="confirm","2P did not enter original confirmation animation");
  await p.clock.runFor(750);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null,"Mode21 opened before the source confirmation delay");
  const board=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence);
  const boardUntil=async(fn,label)=>{
    for(let i=0;i<300;i++){
      const r=await board();if(r&&fn(r))return r;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify(await board()));
  };
  const entry=await boardUntil(r=>r.mode===21,"Missing same-page Mode21");
  assert.equal(entry.inputReady,false);
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert(await p.locator("[data-round-start]").isHidden());
  const initial=await boardUntil(r=>r.verified&&r.inputReady,"Original Mode21 controls never unlocked");
  assert.deepEqual(initial.focus,[0,9]);
  assert.deepEqual(initial.seats.map(seat=>seat.hidden),[false,false]);
  const shot=process.env.BVN_MODE21_SELECTOR_SCREENSHOT?await p.screenshot():null;

  await p.keyboard.down("j");
  const p1=await boardUntil(r=>r.seats[0].frame===13,"P1 J did not confirm independently");
  await p.keyboard.up("j");
  assert.equal(p1.seats[0].id,"ichigo");
  assert.equal(p1.seats[1].frame,null);
  assert.equal(p1.seats[1].hidden,false);
  assert.deepEqual(p1.focus,[0,9]);
  await p.keyboard.down("Numpad1");
  const p2=await boardUntil(r=>r.seats[1].frame===5,"P2 numpad 1 did not confirm independently");
  await p.keyboard.up("Numpad1");
  assert.equal(p2.seats[1].id,"naruto");
  assert.equal(p2.seats[0].frame,13);
  assert.equal(p2.mode,21);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_MODE21_SELECTOR_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({mode:21,sameDocument:true,viewport:[844,390],
    menu:"trusted simulated touch",selector:"trusted keyboard, independent J and Numpad1",
    p1:"ichigo",p2:"naruto"}));
}finally{await browser.close();}
