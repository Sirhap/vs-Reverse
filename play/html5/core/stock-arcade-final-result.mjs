// The original CongratulateState's #225/#25/#20/#23 art/cue are missing.
// Keep the true terminal result / score, use an explicitly project-owned page,
// and never simulate the source scroll or replace the missing soundtrack.
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {noteStockArcadeResult} from "./stock-arcade-mission.mjs";
const spent=new WeakSet(),owned=new WeakSet(),mounted=new WeakSet();
const freeze=Object.freeze;
export function createStockArcadeFinalResult({mission,receipt,score}={}){
 if(!isStockArcadeSeriesExit(receipt,mission)||spent.has(receipt)||mission?.mode!==20||mission.phase!=="ready"||
    mission.stageCount!==8||mission.index!==mission.stageCount-1||receipt.winner!==1||receipt.p1Wins!==2||
    ![0,1].includes(receipt.p2Wins)||!["ko","time-over"].includes(receipt.cause)||!Number.isSafeInteger(score)||score<0)return null;
 const finalMission=noteStockArcadeResult(mission,{winner:1,score});
 const state=freeze({mission:finalMission,score,stageCount:finalMission.stageCount,presentation:"project-owned",originalArtworkRestored:false,originalFrameCueRestored:false});
 spent.add(receipt);owned.add(state);return state;
}
const backRect=freeze({x:310,y:398,w:180,h:64});
const menuKeys=new Set(["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
export function mountStockArcadeFinalResult({canvas,result,onBack}={}){
 const doc=canvas?.ownerDocument,win=doc?.defaultView,ctx=canvas?.getContext?.("2d"),status=doc?.getElementById("asset-status");
 if(!owned.has(result)||mounted.has(result)||!ctx||!status||!win||typeof onBack!=="function")return null;
 const owner=new AbortController(),{signal}=owner,button=doc.createElement("button");
 let phase="ready",down=null;
 const read=()=>freeze({phase,score:result.score,stageCount:result.stageCount,presentation:result.presentation,
   originalArtworkRestored:false,originalFrameCueRestored:false,backEnabled:phase==="ready"});
 function dispose(){if(phase==="closed")return;phase="closed";owner.abort();down=null;button.remove();}
 function back(){if(phase!=="ready")return;dispose();onBack();}
 function paint(){
  ctx.save();ctx.setTransform(canvas.width/800,0,0,canvas.height/600,0,0);
  ctx.fillStyle="#101827";ctx.fillRect(0,0,800,600);
  ctx.fillStyle="#233348";ctx.fillRect(88,92,624,416);
  ctx.fillStyle="#8fe3cf";ctx.fillRect(88,92,624,4);
  ctx.font="bold 22px sans-serif";ctx.textAlign="center";ctx.fillText("单人闯关 · "+result.stageCount+" / "+result.stageCount,400,146);
  ctx.fillStyle="#f4f7fc";ctx.font="bold 44px sans-serif";ctx.fillText("通关完成",400,214);
  ctx.font="20px sans-serif";ctx.fillText("最终得分 / FINAL SCORE",400,270);
  ctx.font="bold 48px sans-serif";ctx.fillText(String(result.score),400,334);
  ctx.fillStyle="#8fe3cf";ctx.fillRect(backRect.x,backRect.y,backRect.w,backRect.h);
  ctx.fillStyle="#101827";ctx.font="bold 24px sans-serif";ctx.fillText("返回 / BACK",400,438);
  ctx.fillStyle="#d4dde9";ctx.font="17px sans-serif";
  ctx.fillText("项目自有结算界面 · 原版通关画面与帧音尚未恢复",400,486);
  ctx.restore();
 }
 function hit(e){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return false;
  const x=(e.clientX-r.left)*800/r.width,y=(e.clientY-r.top)*600/r.height;
  return x>=backRect.x&&x<backRect.x+backRect.w&&y>=backRect.y&&y<backRect.y+backRect.h;}
 canvas.addEventListener("pointerdown",e=>{if(e.isTrusted&&hit(e))down=e.pointerId;},{signal});
 canvas.addEventListener("pointerup",e=>{const ok=e.isTrusted&&down===e.pointerId&&hit(e);down=null;if(ok)back();},{signal});
 canvas.addEventListener("pointercancel",()=>down=null,{signal});
 win.addEventListener("blur",()=>down=null,{signal});
 win.addEventListener("keydown",e=>{if(e.isTrusted&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&menuKeys.has(e.code)&&
   !e.target?.closest?.("input,textarea,select,[contenteditable]")){e.preventDefault();back();}},{signal});
 button.type="button";button.className="preview-map-confirm";button.textContent="返回标题（项目结算）";
 button.addEventListener("click",e=>{if(e.isTrusted)back();},{signal});
 status.insertAdjacentElement("afterend",button);canvas.setAttribute("aria-label","单人闯关通关完成，最终得分 "+result.score+"。项目自有结算界面。");
 mounted.add(result);paint();
 return freeze({read,dispose});
}
