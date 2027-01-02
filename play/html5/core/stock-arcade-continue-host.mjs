import {readStockArcadeBleachStage,noteStockArcadeResult,chooseStockArcadeContinue,resumeStockArcadeSelection} from "./stock-arcade-mission.mjs";
import {isStockArcadeNarutoResultStage} from "./stock-arcade-winner-flow.mjs";
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {isOriginalArcadeContinue} from "./original-arcade-continue.mjs";
import {isOriginalContinueNaruto} from "./original-continue-naruto.mjs";
import {isOriginalContinueIchigo} from "./original-continue-ichigo.mjs";
import {createArcadeContinuePresentation} from "./stock-arcade-continue-presentation.mjs";
const spent=new WeakSet(),continueChoices=new WeakMap(),continuedOrigins=new WeakMap(),oppositeResumed=new WeakSet(),oppositeThirdResumed=new WeakSet(),resumed=new WeakSet(),rooftopResumed=new WeakSet(),waterfallResumed=new WeakSet(),uchihaResumed=new WeakSet(),hotSpringsResumed=new WeakSet(),fiveKageResumed=new WeakSet(),madaraResumed=new WeakSet();
// Exact original opposite-faction R2 data may be chosen after a real F124
// (the source permits changing factions), not after a generic resume.
export const isContinuedStockOppositeSecondStage=m=>oppositeResumed.has(m);
export const isContinuedStockOppositeThirdStage=m=>oppositeThirdResumed.has(m);
export const isContinuedStockForest=m=>resumed.has(m);
export const isContinuedStockRooftop=m=>rooftopResumed.has(m);
export const isContinuedStockWaterfall=m=>waterfallResumed.has(m);
export const isContinuedStockUchiha=m=>uchihaResumed.has(m);
export const isContinuedStockHotSprings=m=>hotSpringsResumed.has(m);
export const isContinuedStockFiveKage=m=>fiveKageResumed.has(m);
export const isContinuedStockMadara=m=>madaraResumed.has(m);
// A stage-origin record is never exposed to the browser evidence snapshot:
// only the actual YES callback and its one-shot native selection can issue it.
export const readStockArcadeContinuedOrigin=m=>continuedOrigins.get(m)??null;
// Only the original YES F124 callback below issues a transferable reselect state.
// Includes index0 as a real re-entry, not a fresh GameCtrl. A different
// faction/player still draws its authentic design once, but is not signed as
// a supported forest bout.
export function resumeConfirmedForestChoice(state,pick,random=Math.random){
 const origin=continueChoices.get(state);if(!origin)return null;
 continueChoices.delete(state);
 const m=resumeStockArcadeSelection(state,pick,random);continuedOrigins.set(m,origin);
 if(m.index===1&&readStockArcadeBleachStage(m))oppositeResumed.add(m);
 if(m.index===2&&readStockArcadeBleachStage(m))oppositeThirdResumed.add(m);
 if(m.index===1&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="senlin"&&m.p2.assister==="tenten"&&
   ["kakashi","lee","neji"].includes(m.p2.fighter))resumed.add(m);
 if(m.index===6&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="wuyingcun"&&m.p2.assister==="obito"&&["pain","konan"].includes(m.p2.fighter))fiveKageResumed.add(m);
 if(m.index===7&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="senlin"&&m.p2.assister==="obito"&&m.p2.fighter==="madara")madaraResumed.add(m);
 if(m.index===5&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="wenquan"&&m.p2.assister==="tsunate"&&
   ["naruto_xianren","jiraiya","orochimaru"].includes(m.p2.fighter))hotSpringsResumed.add(m);
 if(m.index===4&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="yuzhibocun"&&m.p2.assister==="itachi"&&m.p2.fighter==="itachi")uchihaResumed.add(m);
 if(m.index===3&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="pubu"&&m.p2.assister==="suigetsu"&&
   ["sasuke_xz","karin","juggo"].includes(m.p2.fighter))waterfallResumed.add(m);
 if(m.index===2&&m.comicType===0&&m.p1.fighter==="ichigo"&&m.p1.assister==="kon"&&m.map==="louding"&&m.p2.assister==="shikamaru"&&
   ["gaara","temari","killerbee"].includes(m.p2.fighter))rooftopResumed.add(m);
 return m;
}
// Must receive the same mission object that owned the two-win F26 handoff.
// Calling with a training result, structurally similar object or another mission cannot open this screen.
export function mountStockArcadeContinue({canvas,pack,actor,receipt,mission,score=mission?.score,audioContext,getMusicGain,getSfxGain,onSelect,onGameOver,onLogo}={}){
  if(!isStockArcadeSeriesExit(receipt,mission)||spent.has(receipt)||receipt.winner!==2||receipt.p2Wins!==2||
     mission?.phase!=="ready"||mission?.mode!==20||!(mission.p1?.fighter==="ichigo"&&isOriginalContinueIchigo(actor)||isStockArcadeNarutoResultStage(mission)&&isOriginalContinueNaruto(actor))||!isOriginalArcadeContinue(pack)||!Number.isSafeInteger(score)||score<0||
     ![onSelect,onLogo].every(f=>typeof f==="function")||(onGameOver!=null&&typeof onGameOver!=="function"))return null;
  const lost=noteStockArcadeResult(mission,{winner:2,score}),win=canvas?.ownerDocument?.defaultView;
  if(!win?.requestAnimationFrame)return null;
  let no=null,raf=null,last=null,carry=0,stopped=false;
  const halt=()=>{stopped=true;if(raf!==null)win.cancelAnimationFrame(raf);raf=null;};
  const ui=createArcadeContinuePresentation({canvas,pack,score,audioContext,getMusicGain,getSfxGain,drawLoser:actor.draw,
    onYes(){halt();const next=chooseStockArcadeContinue(lost,true);continueChoices.set(next,Object.freeze({receipt,sourceMission:mission}));onSelect(next);},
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
