import assert from "node:assert/strict";import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const touch of [false,true]){
  const p=await b.newPage({hasTouch:touch,viewport:{width:800,height:600},serviceWorkers:"block"});const errors=[];
  p.on("pageerror",e=>errors.push(e.message));await p.goto(new URL("core/stock-arcade-winner-host.mjs",url).href);
  await p.evaluate("globalThis.playSeries = "+playWinnerSeries.toString());
  await p.evaluate(async()=>{
   const {mountStockArcadeWinner}=await import(location.href);
   const {loadOriginalArcadeWinner}=await import("./original-arcade-winner.mjs"),{loadOriginalLoadingCatalog}=await import("./original-loading-catalog.mjs");
   const {loadOriginalSelectionCues}=await import("./original-selection-contents.mjs");
   const {loadStockSettlementTransition,TRANSITION_PIN}=await import("./original-settlement-transition.mjs");
   const {loadOriginalArcadeMission,createStockSingleArcade}=await import("./stock-arcade-mission.mjs");
   const [pack,transition,cues,catalog,data,stage]=await Promise.all([loadOriginalArcadeWinner(),loadStockSettlementTransition(TRANSITION_PIN),
    loadOriginalSelectionCues(),loadOriginalLoadingCatalog(),loadOriginalArcadeMission(),fetch("../assets/muyecun/stage.json").then(r=>r.json())]);
   document.body.innerHTML='<button>Start</button><canvas width="800" height="600"></canvas>';document.body.style.cssText="margin:0";
   const canvas=document.querySelector("canvas"),mission=createStockSingleArcade(data,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
   const outcome=await window.playSeries(mission,stage.geometry,new URL("./",location.href));
   let h,started,oldStopped=false,more=0,exit=0,closePrompt=null;const voices=[],rows=[];
   const play=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.loop,performance.now()-started]);return play.apply(this,a);};
   document.querySelector("button").onclick=e=>{
    if(!e.isTrusted)return;
    const audioContext=new AudioContext();void audioContext.resume();started=performance.now();document.querySelector("button").remove();
    h=mountStockArcadeWinner({canvas,pack,transition,cues,catalog,mission,...outcome,audioContext,random:()=>.34,
     stopPreviousBgm(){oldStopped=true;},onLoading(r){rows.push([r.state.phase,r.state.completed,r.boundary?.reason]);},
     onMore(){more++;},onExitRequest(e){exit++;closePrompt=e.cancel;}});
    if(!h)throw Error("Failed to mount genuine winner");
   };
   window.witness=()=>{const s=h.read(),d=canvas.getContext("2d").getImageData(0,0,800,600).data;
    return {frame:s.frame,age:s.age,phase:s.phase,quote:s.quote,score:s.score,loop:s.loopStarted,overlay:s.overlay?.frame,
      loadingPhase:s.loading?.state?.phase,loading:s.loading?.state?.activeJob?.id,completed:s.loading?.state?.completed,boundary:s.loading?.boundary?.reason,
      modal:s.modal,voices,more,exit,rows,oldStopped,opaque:d.some((v,i)=>i%4===3&&v)};};
   window.cancelPrompt=()=>closePrompt();window.closeHost=()=>{h.dispose();pack.dispose();};
  });
  const now=Date.UTC(2026,0,2);await p.clock.install({time:now});await p.clock.pauseAt(now+10);await p.getByRole("button").click();
  const read=()=>p.evaluate(()=>witness());let s=await read();
  assert.equal(s.frame,1);assert(s.oldStopped&&s.opaque);assert.equal(s.voices[0][0],107712);
  await p.keyboard.press("j");await p.clock.runFor(2800);s=await read();assert.equal(s.phase,"intro");
  if(touch){
    await p.clock.runFor(500);s=await read();assert.equal(s.phase,"choices");
    await p.touchscreen.tap(50,556);s=await read();assert.equal(s.more,1);
    await p.touchscreen.tap(745,566);s=await read();assert(s.modal);await p.keyboard.press("j");await p.clock.runFor(70);
    assert.equal((await read()).phase,"choices");await p.evaluate(()=>cancelPrompt());
    await p.clock.runFor(2900);assert.equal((await read()).loop,false);
    await p.clock.runFor(250);s=await read();assert.equal(s.loop,true);assert(s.voices.some(x=>x[0]===459072&&x[1]&&x[2]===6500));
    await p.touchscreen.tap(398,550);assert.equal((await read()).phase,"transition");
  }else{
    await p.keyboard.down("j");await p.clock.runFor(300);await p.keyboard.up("j");
    assert.equal((await read()).phase,"transition");
  }
  await p.clock.runFor(1700);
  for(let i=0;i<450&&(s=await read()).loadingPhase!=="ready-boundary"&&!s.boundary;i++){await p.clock.runFor(60);await new Promise(r=>setTimeout(r,5));}
  assert.equal(s.phase,"loading");assert.equal(s.loadingPhase,"ready-boundary");assert(!s.boundary&&!s.loading);assert.equal(s.completed,6);
  if(!touch){await p.clock.runFor(7000);s=await read();assert(!s.voices.some(x=>x[0]===459072||x[0]===13750));}
  assert.deepEqual(errors,[]);console.log(JSON.stringify({touch,frame:s.frame,music:s.voices,score:s.score,next:s.loading,completed:s.completed,more:s.more,exit:s.exit}));
  await p.evaluate(()=>closeHost());await p.close();
 }
}finally{await b.close();}
