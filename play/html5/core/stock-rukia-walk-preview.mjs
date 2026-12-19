// Isolated original base-form walk witness. No roster, loading, round or
// contact admission is granted by this canvas comparison.
import {stepBattleCamera} from "./game-camera.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindWalkInput} from "./walk-input.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";
import * as source from "./stock-rukia-walk.mjs";

export function startRukiaWalkPreview({camera,controls,canvas,art,draw,flow=source}){
  const stage=XIANSHI_STAGE;
  const target=Object.freeze({...stage.p2pos,facing:-1});
  let current=flow.createStockRukiaWalk({...stage.p1pos,facing:1,idleChildFrame:art.initialChildFrame});
  let ready=false,rows=Object.freeze([]),pending=[],painted=null;
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const keys=bindWalkInput(window,{touch,enabled:()=>ready,allowJump:false});
  function paint() {
    const row=current;
    const cell=art.find(row.pose==="walk"?"walk":"stand",row.pose==="walk"?row.frame:row.idleChildFrame);
    if(!cell)throw new Error("Missing signed Rukia frame");
    draw(camera,row,cell,art.image,target);
    painted=Object.freeze({rootFrame:row.frame,idleFrame:row.idleChildFrame,x:row.x,y:row.y,facing:row.facing});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-240));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const row=current;
      camera=stepBattleCamera(camera,row,target);
      const sample=keys.sample();
      const cameraBounds={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const fixed=constrainStagePosition(stage,{...current,isFighter:true},cameraBounds);
      const result=flow.stepStockRukiaWalk(current,{animate:animation,constrainedX:fixed.x,targetX:target.x,...sample});
      current=result.state;
      if(!flow.isStockRukiaWalkReceipt(result.receipt))throw new Error("Owned walk callback required");
      pending.push(Object.freeze({world,animation,left:sample.left,right:sample.right,...current,spend:result.receipt.spend,
        looped:result.receipt.looped,footstepFrame:result.receipt.footstepFrame}));
    },
    onPaint:paint,onResetInput:keys.reset,
  });
  Object.defineProperty(window,"bvnRukiaWalkEvidence",{configurable:false,get:()=>Object.freeze({
    scope:"signed-base-rukia-standing-walk",actor:"rukia",symbol:499,form:2,manifest:art.manifest,
    combat:false,painted,rows,
  })});
  function sync(){
    ready=!document.hidden;
    touch.setEnabled(ready);
    if(ready)loop.resume();else loop.pause();
  }
  controls.hidden=false;
  const jump=controls.querySelector('[data-key="KeyK"]');if(jump)jump.hidden=true;
  canvas.setAttribute("aria-label","BVN 3.3 朽木·露琪亚义骸原版站姿与步行对照");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();keys.teardown();art.dispose();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
