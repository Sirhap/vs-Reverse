// WinnerState.build/onUIPlayComplete/goNext and MessionModel.messionComplete.
// This owns one non-final Mode20 series exit; overlay completion, not a button,
// increments the stage and issues the new, once-rolled selection.
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {isStockArcadeVillageFirstStage,isStockArcadeBleachFirstStage,noteStockArcadeResult,advanceStockArcadeStage} from "./stock-arcade-mission.mjs";
import {createStockResultTransition,applyStockResultTransitionCue,advanceStockResultTransition} from "./stock-settlement-stage.mjs";
import {isContinuedStockOppositeThirdStage,isContinuedStockOppositeSecondStage,isContinuedStockForest,isContinuedStockRooftop,isContinuedStockWaterfall,isContinuedStockUchiha,isContinuedStockHotSprings,isContinuedStockFiveKage,isContinuedStockMadara} from "./stock-arcade-continue-host.mjs";
const spent=new WeakSet(),advanced=new WeakMap(),oppositeAdvanced=new WeakMap(),freeze=Object.freeze;
// Opposite-faction second-stage selection is not a signed forest loader admission.
// Read-only origin for the clock lease; never publish this raw receipt to UI evidence.
export const readStockArcadeWinnerOrigin=m=>advanced.get(m)??oppositeAdvanced.get(m)??null;
// Historical second-stage predicate is used by the existing R2 battle and
// loader. A real YES re-selection is also a legitimate source, but its clock
// origin remains exclusively in continue-host, never in the Winner map.
export const isStockArcadeOppositeWinnerSecondStage=m=>oppositeAdvanced.has(m)&&m.index===1||isContinuedStockOppositeSecondStage(m);
export const isStockArcadeOppositeWinnerThirdStage=m=>oppositeAdvanced.has(m)&&m.index===2||isContinuedStockOppositeThirdStage(m);
export const isStockArcadeOppositeWinnerFourthStage=m=>oppositeAdvanced.has(m)&&m.index===3;
export const isStockArcadeOppositeWinnerFifthStage=m=>oppositeAdvanced.has(m)&&m.index===4;
export const isStockArcadeOppositeWinnerSixthStage=m=>oppositeAdvanced.has(m)&&m.index===5;
export const isStockArcadeOppositeWinnerSeventhStage=m=>oppositeAdvanced.has(m)&&m.index===6;
export const isStockArcadeOppositeWinnerEighthStage=m=>oppositeAdvanced.has(m)&&m.index===7;
// Only a signed, supported Naruto route may consume a middle-result receipt.
export const isStockArcadeNarutoResultStage=m=>isStockArcadeBleachFirstStage(m)||isStockArcadeOppositeWinnerSecondStage(m)&&m.p2.fighter==="renji"||isStockArcadeOppositeWinnerThirdStage(m)&&m.p2.fighter==="ichigo_wanjie"||isStockArcadeOppositeWinnerFourthStage(m)&&m.p2.fighter==="kenpachi"||isStockArcadeOppositeWinnerFifthStage(m)&&m.p2.fighter==="ichigo_xuhua"||isStockArcadeOppositeWinnerSixthStage(m)&&m.p2.fighter==="toushirou_wanjie"||isStockArcadeOppositeWinnerSeventhStage(m)&&m.p2.fighter==="yin";
export const isStockArcadeWinnerNextStage=m=>(advanced.has(m)&&m.index===1)||isContinuedStockForest(m);
export const isStockArcadeWinnerThirdStage=m=>advanced.has(m)&&m.index===2||isContinuedStockRooftop(m);
export const isStockArcadeWinnerFourthStage=m=>advanced.has(m)&&m.index===3||isContinuedStockWaterfall(m);
export const isStockArcadeWinnerFifthStage=m=>advanced.has(m)&&m.index===4||isContinuedStockUchiha(m);
export const isStockArcadeWinnerSixthStage=m=>advanced.has(m)&&m.index===5||isContinuedStockHotSprings(m);
export const isStockArcadeWinnerSeventhStage=m=>advanced.has(m)&&m.index===6||isContinuedStockFiveKage(m);
export const isStockArcadeWinnerEighthStage=m=>advanced.has(m)&&m.index===7||isContinuedStockMadara(m);
export const isWinnerMenuSelect=code=>["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"].includes(code);
export function createArcadeWinnerFlow({mission,receipt,score,quotes,random=Math.random,missionRandom=random,readConfig=()=>({aiLevel:mission.aiLevel,keyMode:mission.keyMode})}={}){
  const opposite=isStockArcadeNarutoResultStage(mission);
  if(!(opposite||isStockArcadeVillageFirstStage(mission)||isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||isStockArcadeWinnerFourthStage(mission)||isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission))||!isStockArcadeSeriesExit(receipt,mission)||spent.has(receipt)||
     receipt.winner!==1||receipt.p1Wins!==2||![0,1].includes(receipt.p2Wins)||!["ko","time-over"].includes(receipt.cause)||!Number.isSafeInteger(score)||score<0||
     !Array.isArray(quotes)||!quotes.length||!quotes.every(s=>typeof s==="string")||typeof random!=="function"||typeof missionRandom!=="function"||typeof readConfig!=="function")return null;
  const draw=random();if(!Number.isFinite(draw)||draw<0||draw>=1)throw RangeError("Invalid winner quote draw");
  const quote=quotes[Math.floor(draw*quotes.length)],settled=noteStockArcadeResult(mission,{winner:1,score});
  let frame=1,age=0,phase="intro",next=null,loopStarted=false,overlay=createStockResultTransition({fps:30});
  const read=()=>freeze({frame,age,phase,score,quote,loopStarted,overlay,next});
  function goNext(){
    if(phase!=="choices")return false;
    phase="transition";overlay=applyStockResultTransitionCue(overlay,{type:"transition-in"}).state;return true;
  }
  spent.add(receipt);
  return freeze({read,goNext,
    // Called by the separate real-time 6500ms timer, never a timeline callback.
    delayedMusic(){if(loopStarted||phase==="loading"||phase==="closed")return false;loopStarted=true;return true;},
    tick({menuSelect=false}={}){
      if(phase==="closed"||phase==="loading")return read();
      age++;frame=Math.min(frame+1,92);
      if(phase==="intro"&&frame===92)phase="choices";
      if(phase==="transition"){
        const t=advanceStockResultTransition(overlay);overlay=t.state;
        if(t.events.some(e=>e.type==="transition-complete")){
          // Read the session settings at transition time. No post-pick substitution.
          next=advanceStockArcadeStage(settled,readConfig(),missionRandom);(opposite?oppositeAdvanced:advanced).set(next,freeze({receipt,sourceMission:mission}));phase="loading";
        }
      }else if(phase==="choices"&&menuSelect===true)goNext();
      return read();
    },dispose(){phase="closed";}});
}
