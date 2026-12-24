// Source-authenticated third-stage P2 assist. Consume the existing AI roll;
// do not generate another roll or fake an assist request for Level 1.
import {isStockArcadeWinnerThirdStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeShikamaru} from "./original-arcade-shikamaru-resources.mjs";
import {isVerifiedOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {newShikamaru,beginShikamaruWall,stepShikamaruVictim} from "./stock-shikamaru-clock.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {createTrainingShikamaruMedia} from "./stock-training-shikamaru-media.mjs";
const F=Object.freeze;
export {stepShikamaruVictim};
export function createArcadeShikamaruPresentation(pack,{getSfxGain}={}){
 if(!isOriginalArcadeShikamaru(pack))return null;
 return createTrainingShikamaruMedia({shikamaru:pack.media,garra:pack.common},{getSfxGain});
}
export function createArcadeShikamaruHost({resources,receipts}={}){
 const m=resources?.mission,pack=resources?.enemyShikamaru,map=resources?.map;
 const live=()=>isStockArcadeWinnerThirdStage(m)&&m.index===2&&m.map==="louding"&&
   m.p1.fighter==="ichigo"&&m.p2.assister==="shikamaru"&&
   isOriginalArcadeSecondFighter(resources?.p2?.stageTwo,m.p2.fighter)&&
   isOriginalArcadeShikamaru(pack)&&isVerifiedOriginalMode40LoudingPack(map)&&
   ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live())return null;
 let state=newShikamaru(),decision=null,opened=false,retired=false;
 function check(){if(retired||!live())throw Error("Retired original Arcade Shikamaru owner");}
 const isP1=t=>t?.slot==="p1"&&t.id==="ichigo",isP2=a=>a?.slot==="p2"&&a.id===m.p2.fighter;
 return F({
   sample(target,roll){check();if(!isP1(target))throw TypeError("Expected actual P1 target");
    return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
   beginWall({paused=false,effectAnimation=false,controlsEnabled=false}={}){
    check();if(opened)throw Error("Previous Shikamaru wall incomplete");opened=true;
    const lane=beginShikamaruWall(state,{input:{assist:controlsEnabled===true&&decision?.assist===true},
      paused,effectAnimation,media:pack.media,stage:map.stage,seat:2});
    let ended=false;
    const valid=()=>{check();if(ended)throw Error("Closed Shikamaru wall");};
    const owner=a=>{valid();if(!isP2(a)||paused||lane.pauseWorld)throw TypeError("Expected running P2 owner");};
    const pair=p=>{owner(p?.p2);if(!isP1(p?.p1))throw TypeError("Wrong original Shikamaru target");};
    return F({
      pauseWorld:lane.pauseWorld,
      beforeOwner(a){owner(a);return lane.beforeActor(a);},
      afterOwner(a,animation){owner(a);return lane.afterActor(a,animation);},
      beforeContacts(p,context){pair(p);return lane.beforeContacts(p,{...context,mode:20});},
      afterContacts(p,context){valid();if(!isP1(p?.p1)||!isP2(p?.p2)||paused)throw TypeError("Wrong contact seats");
       return lane.afterContacts(p,{...context,mode:20});},
      finish(){valid();ended=true;opened=false;const r=lane.finish();state=r.state;return r.evidence;},
    });
   },
   read:()=>F({state,decision}),
   dispose(){retired=true;opened=false;state=newShikamaru();decision=null;},
 });
}
