import {
  STOCK_PRACTICE_PAUSE as layout,
  createStockPracticePauseState,
  stepStockPracticePauseState,
} from "./stock-practice-pause-state.mjs";

const selectCodes=Object.freeze(["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
const menuCodes=new Set(["KeyW","KeyS","KeyA","KeyD",...selectCodes]);
const noop=()=>{};

/**
 * Input/lifecycle adapter only. The Mode 40 host owns the canvas transform,
 * paint, signed cue audio and outer clock. Call tick even while blockWorld is
 * true; sample the two combat seats only after reading the receipt.
 */
export function createStockTrainingPauseController({
  windowTarget=globalThis.window,canvas,toggleButton=null,isReady=()=>true,
  resetCombatInput=noop,onPaused=noop,unlockAudio=noop,playCue=noop,onReturnTitle=null,
}={}){
  if(!windowTarget?.addEventListener||!canvas?.addEventListener||
     typeof canvas.getBoundingClientRect!=="function"||
     ![isReady,resetCombatInput,onPaused,unlockAudio,playCue].every(f=>typeof f==="function")||
     (onReturnTitle!==null&&typeof onReturnTitle!=="function"))
    throw new TypeError("Training pause requires a live stage and input callbacks");
  const lifecycle=new AbortController(),{signal}=lifecycle;
  const held=new Set();
  let state=createStockPracticePauseState({allowReturnTitle:!!onReturnTitle});
  let pointer=null,pressed=null,paintedRows=[],toggle=false,disposed=false,polling=false;
  const canInput=()=>!disposed&&!state.returnedToTitle&&isReady();
  function resetInput(){
    held.clear();pointer=null;pressed=null;toggle=false;
  }
  function clearAndReset(){
    resetInput();resetCombatInput();
  }
  function swallow(e){
    e.preventDefault();e.stopImmediatePropagation();
  }
  windowTarget.addEventListener("keydown",e=>{
    if(!e.isTrusted||!canInput()||e.ctrlKey||e.altKey||e.metaKey||
       e.target?.closest?.("input, textarea, select, [contenteditable]"))return;
    if(e.code!=="Escape"&&!(state.visible&&menuCodes.has(e.code)))return;
    swallow(e);
    if(!e.repeat&&!held.has(e.code)){held.add(e.code);unlockAudio(e);}
  },{signal,capture:true});
  windowTarget.addEventListener("keyup",e=>{
    if(e.isTrusted&&held.delete(e.code))swallow(e);
  },{signal,capture:true});
  windowTarget.addEventListener("blur",clearAndReset,{signal});
  windowTarget.addEventListener("orientationchange",clearAndReset,{signal});
  toggleButton?.addEventListener("click",e=>{
    if(e.isTrusted&&canInput()){toggle=true;unlockAudio(e);}
  },{signal});

  function hitRow(e){
    if(!e.isTrusted||!canInput()||!state.visible)return null;
    const box=canvas.getBoundingClientRect();
    if(!(box.width>0&&box.height>0))return null;
    const x=(e.clientX-box.left)*layout.width/box.width,y=(e.clientY-box.top)*layout.height/box.height;
    return paintedRows.find(r=>r.enabled&&x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)??null;
  }
  canvas.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse"||(pointer&&pointer.type!=="hover"))return;
    const found=hitRow(e);
    pointer=found?{type:"hover",row:found.index}:null;
  },{signal});
  canvas.addEventListener("pointerdown",e=>{
    const found=hitRow(e);
    pressed=found&&(e.pointerType!=="mouse"||e.button===0)?{id:e.pointerId,row:found.index}:null;
  },{signal});
  canvas.addEventListener("pointerup",e=>{
    if(!pressed||pressed.id!==e.pointerId)return;
    const start=pressed;pressed=null;
    const found=hitRow(e);
    if(found&&found.index===start.row&&(e.pointerType!=="mouse"||e.button===0)){
      pointer={type:e.pointerType==="touch"?"touch":"click",row:found.index};
      unlockAudio(e);
    }
  },{signal});
  for(const type of ["pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{pressed=null;},{signal});

  return Object.freeze({
    read:()=>state,
    resetInput:clearAndReset,
    setPaintedRows(rows){
      paintedRows=state.visible&&!disposed&&Array.isArray(rows)?rows
        .filter(r=>r&&Number.isInteger(r.index)&&r.index>=0&&r.index<3&&
          [r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0)
        .map(r=>({index:r.index,x:r.x,y:r.y,width:r.width,height:r.height,enabled:r.enabled!==false})):[];
    },
    tick({animation=false,nowMs,active=true}={}){
      if(disposed||polling)throw new Error("Training pause cannot step recursively or after dispose");
      polling=true;
      try{
        const prior=state,ready=canInput();
        const next=stepStockPracticePauseState(prior,ready?{
          back:held.has("Escape")||toggle,up:held.has("KeyW"),down:held.has("KeyS"),
          left:held.has("KeyA"),right:held.has("KeyD"),
          select:selectCodes.some(code=>held.has(code)),pointer,
        }:{},{animation,nowMs,active:ready&&active});
        state=next.state;pointer=null;toggle=false;
        const {receipt}=next;
        if(state.visible!==prior.visible||state.titleConfirmVisible!==prior.titleConfirmVisible||
           state.moveListVisible!==prior.moveListVisible){paintedRows=[];pressed=null;}
        if(receipt.opened||receipt.resumed||receipt.returnTitle){
          resetCombatInput();
          onPaused(state.visible);
        }
        for(const event of receipt.events){
          // SetBtn dispatches the choice before playing its confirmation sound.
          if(event.type==="return-title")onReturnTitle?.(event);
          if(event.soundId===223||event.soundId===224)playCue(event.soundId,event);
        }
        return next;
      }finally{polling=false;}
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      lifecycle.abort();paintedRows=[];
      clearAndReset();
    },
  });
}
