import * as missionApi from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {newTrainingOrihime,beginArcadeOrihimeWall} from "./stock-orihime-assist-clock.mjs";
const F=Object.freeze;
export function createArcadeOrihimeHost({resources,receipts}={}){
 const m=resources?.mission,pack=resources?.enemyOrihime,map=resources?.map,entry=resources?.p2?.stageTwo;
 const live=()=>!!missionApi.isStockArcadeBleachFirstStage?.(m)&&m.comicType===1&&m.index===0&&m.map==="jianchang"&&m.attackRate===1&&m.hpRate===1&&m.p1.fighter==="naruto"&&m.p1.assister==="kon"&&
  ["uryuu","chad","ichigo_zero"].includes(m.p2.fighter)&&m.p2.assister==="orihime"&&isVerifiedOriginalMode40JianchangPack(map)&&
  isOriginalArcadeSecondFighter(entry,m.p2.fighter)&&isOriginalArcadeOrihime(pack)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live())return null;
 let state=newTrainingOrihime(),decision=null,opened=false,retired=false;
 const p1=a=>a?.slot==="p1"&&a.id==="naruto",p2=a=>a?.slot==="p2"&&a.id===entry.id;
 const check=()=>{if(retired||!live())throw Error("Retired Orihime arcade lane");};
 return F({
  sample(target,roll){check();if(!p1(target))throw TypeError("Expected original Naruto target");return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
  beginWall({controlsEnabled=false,effectAnimation=false,paused=false}={}){
   check();if(opened)throw Error("Previous Orihime wall not consumed");opened=true;
   const lane=beginArcadeOrihimeWall(state,{input:{assist:controlsEnabled&&decision?.assist===true},paused,effectAnimation,media:pack,map,entry});
   let ended=false;const valid=()=>{check();if(ended)throw Error("Closed Orihime arcade wall");};
   const owner=a=>{valid();if(!p2(a)||paused||lane.pauseWorld)throw TypeError("Expected running P2");};
   return F({pauseWorld:lane.pauseWorld,
    beforeOwner(a){owner(a);return lane.beforeActor(a);},
    afterOwner(a,animation){owner(a);return lane.afterActor(a,animation);},
    beforeContacts(pair,world){owner(pair.p2);if(!p1(pair.p1))throw TypeError("Wrong Orihime target");return lane.beforeContacts(pair,world);},
    applyOwnerHeal(a){owner(a);return lane.applyOwnerHeal(a);},
    finish(){valid();ended=true;opened=false;const r=lane.finish();state=r.state;return r.evidence;},
   });
  },
  read:()=>F({state,decision}),dispose(){retired=true;opened=false;state=newTrainingOrihime();decision=null;},
 });
}
