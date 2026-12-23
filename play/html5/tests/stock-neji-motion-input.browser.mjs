// Component integration only: trusted input drives the original movement controller,
// which draws the verified #539 base form. No synthetic roster or battle receipt.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(root.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 for(const touch of [false,true]){
  const page=await browser.newPage({viewport:{width:800,height:600},hasTouch:touch,serviceWorkers:"block"});
  await page.goto(new URL("core/original-stock-neji.mjs",root).href);
  await page.evaluate(async()=>{
   const {createStockWalk}=await import("./stock-walk.mjs"),{createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
   const pack=await(await import(location.href)).loadOriginalNejiMotion();if(!pack)throw Error("source asset");
   document.body.innerHTML='<canvas width="800" height="600"></canvas>';document.body.style.cssText="margin:0;touch-action:none";
   const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});let motion=createJumpPreviewState(createStockWalk("neji",{x:280,y:570,facing:1}));
   const held={right:false,jump:false};let tick=0,idleChild=2,previousFrame=1;
   const codes={KeyD:"right",KeyK:"jump"};
   function key(e){if(e.isTrusted&&codes[e.code])held[codes[e.code]]=e.type==="keydown";}
   document.addEventListener("keydown",key);document.addEventListener("keyup",key);
   const downTouch=new Map();document.addEventListener("pointerdown",e=>{if(e.isTrusted&&e.pointerType==="touch"){const id=e.clientX<200?"right":"jump";held[id]=true;downTouch.set(e.pointerId,id);}});
   for(const event of ["pointerup","pointercancel"])document.addEventListener(event,e=>{if(downTouch.has(e.pointerId)){held[downTouch.get(e.pointerId)]=false;downTouch.delete(e.pointerId);}});
   window.run=n=>Array.from({length:n},()=>{
    const animation=++tick%2===0;
    motion=stepJumpPreview(motion,held,{animation});
    const {frame,childFrame,pose,x,y,event}=motion.evidence;
    const child=frame===1?(idleChild=previousFrame!==1?(event==="idle"?3:2):animation?idleChild%18+1:idleChild):childFrame;
    previousFrame=frame;
    ctx.clearRect(0,0,800,600);
    if(!pack.draw(ctx,frame,x,y,motion.actor.facing,child))throw Error("unverified visual at "+frame+":"+child);
    return {frame,child,pose,x,y,event,step:motion.actor.footstepFrame};
   });
   window.cleanup=()=>pack.dispose();
  });
  const session=touch?await page.context().newCDPSession(page):null;
  const input=async(key,d)=>{
   if(touch)await session.send("Input.dispatchTouchEvent",{type:d?"touchStart":"touchEnd",touchPoints:d?[{x:key==="d"?100:400,y:150}]:[]});
   else await page.keyboard[d?"down":"up"](key);
  };
  await input("d",true);const walk=await page.evaluate(()=>window.run(27));await input("d",false);const stopped=await page.evaluate(()=>window.run(1));
  assert.deepEqual(walk.flatMap(r=>r.step?[r.step]:[]),[12,18]);assert.equal(walk.at(-1).frame,10);assert.equal(stopped[0].x,388);
  await input("k",true);const first=await page.evaluate(()=>window.run(1));await input("k",false);const jump=await page.evaluate(()=>window.run(160));
  assert.equal(first[0].frame,45);assert(jump.some(r=>r.frame===50&&r.child===2));assert(jump.some(r=>r.frame===55&&r.child===2));
  assert(jump.some(r=>r.event==="idle"&&r.y===570));assert(Math.min(...jump.map(r=>r.y))<500);
  await page.evaluate(()=>window.cleanup());console.log(JSON.stringify({input:touch?"touch":"keyboard",walkEnd:stopped[0].x,
   steps:walk.filter(r=>r.step).map(r=>r.step),minY:Math.min(...jump.map(r=>r.y)),idle:jump.find(r=>r.event==="idle")}));await page.close();
 }
}finally{await browser.close();}
