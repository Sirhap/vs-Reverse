import {noteStockArcadeResult,chooseStockArcadeContinue} from "./stock-arcade-mission.mjs";
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {isOriginalArcadeContinue} from "./original-arcade-continue.mjs";
import {isOriginalContinueIchigo} from "./original-continue-ichigo.mjs";
import {createArcadeContinuePresentation} from "./stock-arcade-continue-presentation.mjs";
const spent=new WeakSet();
// Must receive the same mission object that owned the two-win F26 handoff.
// Calling with a training result, structurally similar object or another mission cannot open this screen.
export function mountStockArcadeContinue({canvas,pack,actor,receipt,mission,score=mission?.score,audioContext,getMusicGain,getSfxGain,onSelect,onGameOver,onLogo}={}){
  if(!isStockArcadeSeriesExit(receipt,mission)||spent.has(receipt)||receipt.winner!==2||receipt.p2Wins!==2||
     mission?.phase!=="ready"||mission?.mode!==20||mission.p1?.fighter!=="ichigo"||!isOriginalArcadeContinue(pack)||
     !isOriginalContinueIchigo(actor)||!Number.isSafeInteger(score)||score<0||
     ![onSelect,onLogo].every(f=>typeof f==="function")||(onGameOver!=null&&typeof onGameOver!=="function"))return null;
  const lost=noteStockArcadeResult(mission,{winner:2,score}),win=canvas?.ownerDocument?.defaultView;
  if(!win?.requestAnimationFrame)return null;
  let no=null,raf=null,last=null,carry=0,stopped=false;
  const halt=()=>{stopped=true;if(raf!==null)win.cancelAnimationFrame(raf);raf=null;};
  const ui=createArcadeContinuePresentation({canvas,pack,score,audioContext,getMusicGain,getSfxGain,drawLoser:actor.draw,
    onYes(){halt();onSelect(chooseStockArcadeContinue(lost,true));},
    onNo(){no=chooseStockArcadeContinue(lost,false);onGameOver?.(no);},onBack(){halt();if(no)onLogo(no);},windowTarget:win});
  if(!ui)return null;spent.add(receipt);
  function loop(time){
    if(stopped)return;
    if(last!==null&&!win.document.hidden){
      carry+=Math.max(0,time-last);while(!stopped&&carry>=1000/30){carry-=1000/30;ui.tick();}
    }
    last=time;if(!stopped)raf=win.requestAnimationFrame(loop);
  }
  raf=win.requestAnimationFrame(loop);
  return Object.freeze({read:ui.read,dispose(){halt();ui.dispose();}});
}
