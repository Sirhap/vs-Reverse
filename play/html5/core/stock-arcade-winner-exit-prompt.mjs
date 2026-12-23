// WinnerState.btn_exit -> GameUI.confrim("BACK TITLE?","返回到主菜单？",goMenu).
// Dedicated transparent stage overlay: the winner's nested movie keeps painting underneath.
import {isVerifiedOriginalStockPracticePause} from "./original-stock-practice-pause.mjs";
import {isVerifiedOriginalStockPracticeTitleConfirm} from "./original-stock-practice-title-confirm.mjs";
import {paintOriginalBackTitleConfirm} from "./stock-practice-title-confirm-paint.mjs";
import {isWinnerMenuSelect} from "./stock-arcade-winner-flow.mjs";
const live=new WeakSet();
export function mountWinnerExitPrompt({canvas,pack,confirmPack,cues,audioContext,onYes,onNo,getSfxGain=()=>.7,touch}={}){
  const doc=canvas?.ownerDocument,win=doc?.defaultView;
  if(!win?.requestAnimationFrame||!canvas?.isConnected||live.has(canvas)||!isVerifiedOriginalStockPracticePause(pack)||
     !isVerifiedOriginalStockPracticeTitleConfirm(confirmPack)||!audioContext?.createBufferSource||
     !cues?.[223]||!cues?.[224]||![onYes,onNo,getSfxGain].every(f=>typeof f==="function"))return null;
  const layer=doc.createElement("canvas");layer.width=800;layer.height=600;layer.dataset.winnerExitPrompt="";
  layer.setAttribute("role","dialog");layer.setAttribute("aria-modal","true");layer.setAttribute("aria-label","返回到主菜单？ YES 或 NO");
  layer.style.cssText="position:fixed;z-index:10000;touch-action:none;pointer-events:auto;margin:0;border:0;padding:0";
  (doc.fullscreenElement?.contains(canvas)&&doc.fullscreenElement!==canvas?doc.fullscreenElement:doc.body).append(layer);
  const ctx=layer.getContext("2d"),abort=new AbortController(),{signal}=abort,held=new Set(),touchMode=touch??win.navigator.maxTouchPoints>0;
  live.add(canvas);
  let focus=1,origin=win.performance.now(),focusAt=origin,elapsed=0,last=origin,carry=0,frame=1,closed=false,choice=null,raf=0,painted=null;
  let wasLeft=false,wasRight=false,wasSelect=false,pointer=null,release=null;
  function play(id){
    if(audioContext.state==="closed")return;
    const n=audioContext.createBufferSource(),g=audioContext.createGain();n.buffer=cues[id];g.gain.value=getSfxGain();
    n.connect(g).connect(audioContext.destination);n.onended=()=>{n.disconnect();g.disconnect();};n.start();
  }
  function paint(){
    if(closed)return null;
    const r=canvas.getBoundingClientRect();
    Object.assign(layer.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
    ctx.clearRect(0,0,800,600);
    painted=paintOriginalBackTitleConfirm(ctx,{pausePack:pack,titleConfirmPack:confirmPack,touch:touchMode,state:{
      titleConfirmFocus:focus,titleConfirmArrowFrame:frame,
      titleConfirmUnderlineAge:Math.max(0,Math.min(18,(origin+elapsed-focusAt)*.06)),
      titleConfirmTweenProgress:Math.max(0,Math.min(1,elapsed/200))}});
    return painted;
  }
  const read=()=>Object.freeze({focus:focus===0?"yes":"no",frame,closed,choice,painted});
  function dispose(){
    if(closed)return;closed=true;win.cancelAnimationFrame(raf);abort.abort();held.clear();layer.remove();live.delete(canvas);
  }
  function select(i){
    if(closed)return;
    choice=i===0?"yes":"no";dispose();
    // SetBtn.select dispatches SELECT before sndConfrim().
    try{(i===0?onYes:onNo)();}finally{play(224);}
  }
  function set(i){
    const n=(i+2)%2;if(n===focus)return;
    focus=n;focusAt=origin+elapsed;play(223);paint();
  }
  function tick(now){
    if(closed)return;
    if(!doc.hidden){
      const dt=Math.max(0,now-last);elapsed+=dt;carry+=dt;
      while(!closed&&carry>=1000/30){
        carry-=1000/30;frame=frame%14+1;
        // SetBtnGroup stores selected button before horizontal toggles.
        const prev=focus,l=held.has("KeyA"),r=held.has("KeyD"),s=[...held].some(isWinnerMenuSelect);
        if(l&&!wasLeft)set(focus-1);if(r&&!wasRight)set(focus+1);
        if(s&&!wasSelect)select(prev);wasLeft=l;wasRight=r;wasSelect=s;
      }
      if(!closed)paint();
    }
    last=now;if(!closed)raf=win.requestAnimationFrame(tick);
  }
  const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};
  function key(e){
    if(!e.isTrusted||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;if(!isWinnerMenuSelect(k)&&!["KeyA","KeyD","KeyW","KeyS","Escape"].includes(k))return;
    consume(e);if(e.type==="keyup")held.delete(k);else if(!e.repeat)held.add(k);
  }
  win.addEventListener("keydown",key,{capture:true,signal});win.addEventListener("keyup",key,{capture:true,signal});
  const clear=()=>{held.clear();wasLeft=wasRight=wasSelect=false;pointer=release=null;last=win.performance.now();carry=0;};
  win.addEventListener("blur",clear,{signal});doc.addEventListener("visibilitychange",clear,{signal});
  const hit=e=>{
    const r=layer.getBoundingClientRect(),x=(e.clientX-r.left)*800/r.width,y=(e.clientY-r.top)*600/r.height;
    return painted?.rows.find(a=>a.visible&&x>=a.x&&x<a.x+a.width&&y>=a.y&&y<a.y+a.height)?.index??null;
  };
  layer.addEventListener("pointermove",e=>{if(e.isTrusted&&e.pointerType==="mouse"){const i=hit(e);if(i!==null)set(i);}},{signal});
  layer.addEventListener("pointerdown",e=>{release=null;pointer=e.isTrusted&&e.button===0?{id:e.pointerId,row:hit(e)}:null;},{signal});
  layer.addEventListener("pointerup",e=>{
    const i=hit(e);release=e.isTrusted&&pointer?.id===e.pointerId&&pointer.row===i&&i!==null?{row:i,touch:e.pointerType==="touch"}:null;pointer=null;
  },{signal});
  layer.addEventListener("pointercancel",()=>{pointer=release=null;},{signal});
  // Wait for click to finish on this overlay. Removing it at pointerup can leak
  // the synthesized touch click into CONTINUE on the Winner screen underneath.
  layer.addEventListener("click",e=>{
    consume(e);const i=hit(e),r=release;release=null;if(!e.isTrusted||!r||r.row!==i)return;
    if(r.touch&&i!==focus)set(i);else select(i);
  },{signal});
  paint();play(223);raf=win.requestAnimationFrame(tick);
  return Object.freeze({read,paint,dispose});
}
