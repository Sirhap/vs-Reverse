// Source-verified Rukia vertical K on the central level floor. This lab
// never creates a roster, fighter loader receipt, result or battle timer.
import {createStockRukiaJump,stepStockRukiaJump,isStockRukiaJumpReceipt} from "./stock-rukia-jump.mjs";
import {groundJumpFxSource} from "./original-stock-ground-jump-fx.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindWalkInput} from "./walk-input.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {stepBattleCamera} from "./game-camera.mjs";

export function startRukiaJumpPreview({camera,controls,canvas,stand,jump,signedFx,draw}){
  const stage=XIANSHI_STAGE;
  const target=Object.freeze({...stage.p2pos,facing:-1});
  let actor=createStockRukiaJump(),idle=stand.initialChildFrame,ready=false,painted=null;
  let rows=Object.freeze([]),pending=[],effects=[];
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  const lifecycle=new AbortController(),voices=createLocalRoundAudio(signedFx.audio,[7,17]);
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindWalkInput(window,{touch,enabled:()=>ready,allowJump:true});
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||e.code==="KeyK"))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  function paint(){
    const active=actor.phase!=="idle",pack=active?jump:stand;
    const frame=active?actor.frame:idle;
    const cell=pack.find(active?"jump":"stand",frame);
    if(!cell)throw new Error("Missing signed Rukia K cell");
    draw(camera,actor,cell,pack.image,target,world=>{
      for(const e of effects){
        const p=groundJumpFxSource[e.key],f=Math.max(1,e.age);
        if(f<=p.visible)world.drawImage(signedFx.images[e.key],(f-1)*p.w,0,p.w,p.h,e.x+p.x,e.y+p.y,p.w,p.h);
      }
    });
    painted=Object.freeze({frame:actor.frame,idleFrame:active?null:idle,x:actor.x,y:actor.y,phase:actor.phase});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-320));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const k=input.sample();
      if(animation)effects=effects.map(e=>({...e,age:e.age+1})).filter(e=>e.age<9);
      camera=stepBattleCamera(camera,actor,target);
      const {state,receipt}=stepStockRukiaJump(actor,k,{animation});
      if(!isStockRukiaJumpReceipt(receipt))throw new Error("Missing owned Rukia jump receipt");
      for(const e of receipt.events){
        if(Object.hasOwn(groundJumpFxSource,e.type)){
          const p=groundJumpFxSource[e.type];
          if(p.sound!==e.soundId||p.symbol!==e.effectId)throw new Error("Unexpected Rukia shared effect");
          effects.push({key:e.type,age:0,x:state.x,y:state.y});
          voices.play(e.soundId);
        }else if(e.type==="idle")idle=stand.initialChildFrame;
      }
      if(animation&&actor.phase==="idle"&&state.phase==="idle")idle=idle%16+1;
      actor=state;
      pending.push(Object.freeze({world,animation,k:k.jump,phase:state.phase,x:state.x,y:state.y,frame:state.frame,
        vecY:state.vecY,apex:state.apex,event:receipt.events[0]?.type??null,events:receipt.events,
        fx:Object.freeze(effects.map(e=>Object.freeze({id:groundJumpFxSource[e.key].symbol,frame:Math.max(1,e.age),x:e.x,y:e.y})))}));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,"bvnRukiaJumpEvidence",{configurable:false,get:()=>Object.freeze({
    scope:"signed-rukia-base-first-ground-k",actor:"rukia",symbol:499,manifest:jump.manifest,combat:false,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  controls.hidden=false;const k=controls.querySelector('[data-key="KeyK"]');if(k)k.hidden=false;
  canvas.setAttribute("aria-label","BVN 3.3 露琪亚义骸原版垂直跳跃与落地");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();stand.dispose();jump.dispose();
    for(const bitmap of Object.values(signedFx.images))bitmap.close();
    lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
