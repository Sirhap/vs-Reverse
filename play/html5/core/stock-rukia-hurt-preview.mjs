// Separate signed nonlethal Naruto ground-J vs Rukia recovery lane.
import * as runtime from "./stock-naruto-j-rukia-hurt.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {createFirstJAudio,createFirstJFx} from "./first-j-fx-playback.mjs";

export function startRukiaHurtPreview({range,camera,controls,canvas,stand,hurt,effect,draw,hpOutput,dispose,guard=null,guardMedia=null,guardRuntime=null,staminaOutput=null}){
  const guarded=!!guardRuntime;
  let current=(guarded?guardRuntime.createStockRukiaGuard:runtime.createStockNarutoJRukiaHurt)({range,idleChildFrame:stand.initialChildFrame});
  let ready=false,pending=[],rows=Object.freeze([]),painted=null;
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const keys=bindLocalDuelInput(window,{touch,enabled:()=>ready});
  const audio=createFirstJAudio({swing:effect.audio.swing,hit:effect.audio.hit,...(guarded?guardMedia.audio:{})},[[window,"keydown"],[controls,"pointerdown"]],["Numpad1"]);
  const fx=createFirstJFx({frames:effect.frames,atlas:effect.atlas,play:audio.play,hitType:2,
    guardFrames:guardMedia?.layout.contact,guardAtlas:guardMedia?.images.contact});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,current.target,current.attacker);
  function paint(){
    const {target:t,attacker:a}=current;
    const isGuard=guarded&&t.frame!==1,active=t.pose==="hurt",art=isGuard?guard:active?hurt:stand;
    const cell=art.find(isGuard?"guard":active?"hurt":"stand",active||isGuard?t.frame:t.idleChildFrame);
    if(!cell)throw new Error("Missing signed Rukia damage pose");
    draw(camera,a,t,cell,art.image,fx.draw);
    hpOutput.value=String(t.hp);if(staminaOutput)staminaOutput.value=String(t.energy);
    painted=Object.freeze({narutoFrame:a.frame,rukiaFrame:t.frame,narutoX:a.x,rukiaX:t.x,hp:t.hp,stamina:t.energy??null});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-320));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const [p1,p2]=keys.sample();
      const prev=current;
      if(prev.freeze<=1)camera=stepBattleCamera(camera,prev.target,prev.attacker);
      const stageCamera={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const {state,receipt}=guarded?guardRuntime.stepStockRukiaGuard(prev,{down:p1.down,attack:p2.attack},{animation,camera:stageCamera}):
        runtime.stepStockNarutoJRukiaHurt(prev,p2,{animation,camera:stageCamera});
      if(!(guarded?guardRuntime.isStockRukiaGuardReceipt(receipt):runtime.isStockNarutoJRukiaHurtReceipt(receipt)))throw new Error("Owned reciprocal hit receipt required");
      current=state;
      const {target:t,attacker:a}=current;
      const contact=receipt.contact??null;
      const swingSoundId=receipt.swingSoundId??null;
      fx.advance({animation,swing:swingSoundId===58,contact:contact?{...contact,hitType:2}:null});
      pending.push(Object.freeze({world,animation,p1J:p1.attack,p1S:p1.down,p2J:p2.attack,
        stamina:t.energy??null,defenseActive:t.defenseActive??false,defenseHiting:t.defenseHiting??false,narutoFrame:a.frame,rukiaFrame:t.frame,
        narutoX:a.x,rukiaX:t.x,y:t.y,hp:t.hp,hurtAge:t.hurtAge??0,hitGap:t.hitGap??0,canBeHit:receipt.canBeHit,cachedBodyFrame:receipt.cachedBodyFrame,
        freeze:state.freeze,heldByFreeze:prev.freeze>1,
        contact,swingSoundId,admitted:receipt.admitted??receipt.events?.some(e=>e.type==="attack-request")??false,events:receipt.events??[],
        fx:fx.witness()}));
    },onPaint:paint,onResetInput:keys.reset,
  });
  Object.defineProperty(window,guarded?"bvnRukiaGuardEvidence":"bvnRukiaHurtEvidence",{configurable:false,get:()=>Object.freeze({
    scope:guarded?"signed-rukia-front-guard-naruto-j":"signed-naruto-first-j-rukia-hurt",range,actor:"rukia",symbol:499,attacker:"naruto",attackerSymbol:737,
    combatRosterAdmission:false,manifest:(guarded?guard:hurt).manifest,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  controls.hidden=false;
  if(guarded){controls.querySelector('[data-key="KeyS"]').hidden=false;staminaOutput.hidden=false;}
  canvas.setAttribute("aria-label",guarded?"BVN 3.3 露琪亚义骸正面格挡":"BVN 3.3 鸣人首段普攻与露琪亚义骸普通受击");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();keys.teardown();audio.destroy();dispose();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
