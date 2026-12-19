// Verified title frames and actual Mode22 entry in the same native document.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","cpu-title");
url.searchParams.set("touch-menu","original");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
      }
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm"})[a.length]??null;
      }
      return null;
    };
    proto.start=function(...a){const k=name(this);if(k)voices.push(["start",k,this.context.state]);return Reflect.apply(start,this,a);};
    proto.stop=function(...a){const k=name(this);if(k)voices.push(["stop",k,this.context.state]);return Reflect.apply(stop,this,a);};
    Object.defineProperty(window,"__bvnTitleAudioProof",{get:()=>voices.slice()});
  });
  const now=Date.UTC(2026,0,1);
  await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await c.newCDPSession(p);
  const read=()=>p.evaluate(()=>({title:window.bvnStockTitleEvidence,select:window.bvnCharacterSelectEvidence,
    battle:window.bvnLocalDuelEvidence,ready:document.querySelector("#duel")?.dataset.renderer,
    audio:window.__bvnTitleAudioProof}));
  const until=async(fn,label)=>{
    for(let i=0;i<400;i++){
      const w=await read();if(fn(w))return w;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await sleep(8);
    }
    throw new Error(label+" "+JSON.stringify(await read()));
  };
  const tap=async(x,y,id)=>{
    const rect=await p.locator("#duel").boundingBox();assert(rect?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(rect.x+x*rect.width/800),y:Math.round(rect.y+y*rect.height/600),
    }]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const start=await until(w=>w.title,"Original title did not build");
  assert.equal(start.ready,"native-html5");
  assert(!start.title.titleInput&&!start.select&&!start.battle);
  assert.deepEqual(start.audio,[]);
  assert(await p.locator("[data-round-start]").isHidden(),"Artificial second entry button exists");
  await tap(390,300,1);
  assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
  assert(!(await read()).audio.some(a=>a[1]==="opener"));
  const idle=await until(w=>w.title.titleInput&&w.title.rootFrame===50&&w.title.drawn?.stage==="title-hold","F50 authored title hold missing");
  assert(idle.title.rows.length===0&&!idle.select);
  const titleShot=process.env.BVN_TITLE_WAIT_SCREENSHOT?await p.screenshot():null;
  await tap(390,300,2);
  const opening=(await read()).title;
  assert.equal(opening.phase,"menu-opening");
  assert.equal(opening.rootFrame,65);
  const open=await until(w=>w.title.menuInput&&w.title.rootFrame===75&&w.title.drawn?.stage==="menu-hold","Original menu never became active");
  assert.deepEqual(open.audio.slice(0,2),[["start","op","running"],["start","opener","running"]]);
  assert.equal(open.title.focus,null);
  const tapRow=async(key,id)=>{
    const w=await read(),row=w.title.rows.find(row=>row.key===key);
    assert(row&&row.y<590,"Original visible row unavailable: "+key);
    await tap(row.x+row.width/2,row.y+row.height/2,id);
  };
  await tapRow("single",3);
  assert.deepEqual([(await read()).title.section,(await read()).title.focus],["single",0]);
  await p.clock.runFor(230);
  await tapRow("cpu",4);
  assert.deepEqual([(await read()).title.phase,(await read()).title.focus],["ready",2]);
  await p.clock.runFor(210);
  const menuShot=process.env.BVN_TITLE_MENU_SCREENSHOT?await p.screenshot():null;
  await tapRow("cpu",5);
  assert.equal((await read()).title.phase,"confirm");
  await p.keyboard.down("j");
  assert(!(await read()).select);
  await p.clock.runFor(780);
  assert(!(await read()).select,"Mode22 selected before original one-second tween");
  const next=await until(w=>w.select?.mode===22&&w.select.phase==="enter","No same-page native Mode22 selector");
  assert(!next.select.inputReady&&!next.battle);
  assert.deepEqual(next.audio.filter(d=>["op","select"].includes(d[1])),
    [["start","op","running"],["stop","op","running"],["start","select","running"]]);
  assert.equal(next.audio.filter(d=>d[1]==="opener").length,1);
  assert.equal(next.audio.filter(d=>d[1]==="confirm").length,1);
  const ready=await until(w=>w.select.mode===22&&w.select.inputReady,"Mode22 gate did not open");
  assert.deepEqual(ready.select.focus,[0,9]);
  await p.keyboard.down("j"); // Honest duplicate keydown sets trusted repeat.
  await p.clock.runFor(65);
  assert.equal((await read()).select.seats[0].frame,null,"Held prior-scene menu key confirmed the new board");
  await p.keyboard.up("j");
  assert(await p.locator("[data-round-start]").isHidden());
  await tap(40,125,6);
  const compared=await until(w=>w.select.seats[0].frame===13&&!w.select.seats[1].hidden,"Mode22 CPU cursor not handed to P1");
  assert.deepEqual([compared.select.seats[0].id,compared.select.seats[1].slot,compared.select.seats[1].frame],["ichigo",9,null]);
  assert.deepEqual(errors,[]);
  if(titleShot)await writeFile(process.env.BVN_TITLE_WAIT_SCREENSHOT,titleShot,{flag:"wx"});
  if(menuShot)await writeFile(process.env.BVN_TITLE_MENU_SCREENSHOT,menuShot,{flag:"wx"});
  if(process.env.BVN_TITLE_CPU_SCREENSHOT)await writeFile(process.env.BVN_TITLE_CPU_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:"acknowledged original title to Mode22",mode:22,
    nativeTitleF50:true,nativeOpenerF75:true,realTouch:true,sameDocument:true,opToSelect:true,cpuCursor:9}));
}finally{await b.close();}
