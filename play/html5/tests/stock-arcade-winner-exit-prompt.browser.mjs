// Uses actual original packs, native WebAudio, Canvas, five trusted input sequences.
// This is a stand-alone dialog check; it does not award or close a real arcade series.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const touch of [false,true]){
  const p=await b.newPage({hasTouch:touch,viewport:{width:800,height:600},serviceWorkers:"block"});
  const errs=[];p.on("pageerror",e=>errs.push(e.message));
  await p.goto(new URL("core/stock-arcade-winner-exit-prompt.mjs",root).href);
  await p.evaluate(async()=>{
   const {mountWinnerExitPrompt}=await import(location.href);
   const {loadOriginalStockPracticePause}=await import("./original-stock-practice-pause.mjs");
   const {loadOriginalStockPracticeTitleConfirm}=await import("./original-stock-practice-title-confirm.mjs");
   const {loadOriginalSelectionCues}=await import("./original-selection-contents.mjs");
   const [pack,confirmPack,cues]=await Promise.all([loadOriginalStockPracticePause(),loadOriginalStockPracticeTitleConfirm(),loadOriginalSelectionCues()]);
   document.body.innerHTML='<canvas width="800" height="600"></canvas>';document.body.style.margin="0";const canvas=document.querySelector("canvas");
   canvas.style.cssText="width:600px;height:450px;display:block;margin:30px 0 0 50px";
   const log=[];let h,audioContext;
   const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){log.push(this.buffer.length);return start.apply(this,args);};
   canvas.addEventListener("click",()=>{log.push("under");audioContext??=new AudioContext();void audioContext.resume();
    const props={canvas,pack,confirmPack,cues,audioContext,onYes:()=>log.push("YES"),onNo:()=>log.push("NO")};
    h=mountWinnerExitPrompt(props);if(!h||mountWinnerExitPrompt(props))throw Error("duplicate");
   });
   window.info=()=>{
    const s=h.read(),el=document.querySelector("canvas[data-winner-exit-prompt]"),r=el?.getBoundingClientRect(),ctx=el?.getContext("2d");
    const boxes=s.painted.rows.map(c=>r?{x:r.left+(c.x+c.width/2)*r.width/800,y:r.top+(c.y+c.height/2)*r.height/600}:null);
    return {focus:s.focus,choice:s.choice,closed:s.closed,rows:boxes,log:[...log],exists:!!el,
     panelY:s.painted.panelY,scale:s.painted.scale,heading:s.painted.draws.find(d=>d.kind==="heading")?.label,
     rgba:ctx?[...ctx.getImageData(2,2,1,1).data,...ctx.getImageData(2,320,1,1).data]:null};
   };
   window.closeDialog=()=>h.dispose();
  });
  const now=Date.UTC(2026,1,1);await p.clock.install({time:now});await p.clock.pauseAt(now+10);
  const read=()=>p.evaluate(()=>info());
  const open=async()=>{
   if(touch)await p.touchscreen.tap(65,45);else await p.mouse.click(65,45);
   let s=await read();assert.equal(s.focus,"no");assert.equal(s.panelY,600);assert(s.exists);
   await p.clock.runFor(240);s=await read();assert.equal(s.panelY,150);assert.equal(s.scale,touch?1.1:1);
   assert.deepEqual(s.rgba,[0,0,0,77,0,0,0,219]);assert.equal(s.heading,"BACK TITLE");return s;
  };
  const key=async k=>{await p.keyboard.down(k);await p.clock.runFor(48);await p.keyboard.up(k);await p.clock.runFor(48);};
  if(!touch){
   let s=await open();await key("Escape");assert((await read()).exists);await key("j");s=await read();
   assert.deepEqual(s.log,["under",6341,"NO",13750]);assert(s.closed&&!s.exists);
   // A and J on the same original poll: cursor moves, but the saved NO button is selected.
   await open();await p.keyboard.down("a");await p.keyboard.down("j");await p.clock.runFor(50);await p.keyboard.up("a");await p.keyboard.up("j");
   assert.deepEqual((await read()).log.slice(-5),["under",6341,6341,"NO",13750]);
   s=await open();await p.mouse.move(s.rows[0].x,s.rows[0].y);assert.equal((await read()).focus,"yes");
   await p.mouse.down();await p.mouse.move(60,45);await p.mouse.up();assert((await read()).exists);
   await p.mouse.click(s.rows[0].x,s.rows[0].y);s=await read();assert.equal(s.choice,"yes");assert.deepEqual(s.log.slice(-2),["YES",13750]);
   s=await open();await key("d");assert.equal((await read()).focus,"yes");await key("k");assert.equal((await read()).choice,"yes");
  }else{
   let s=await open();await p.touchscreen.tap(s.rows[0].x,s.rows[0].y);assert.equal((await read()).focus,"yes");assert((await read()).exists);
   const under=s.log.filter(x=>x==="under").length;await p.touchscreen.tap(s.rows[0].x,s.rows[0].y);s=await read();
   assert.equal(s.choice,"yes");assert.deepEqual(s.log.slice(-3),[6341,"YES",13750]);assert.equal(s.log.filter(x=>x==="under").length,under);
   s=await open();await p.touchscreen.tap(s.rows[1].x,s.rows[1].y);assert.equal((await read()).choice,"no");
  }
  assert.deepEqual(errs,[]);console.log(JSON.stringify({touch,log:(await read()).log}));await p.close();
 }
}finally{await b.close();}
