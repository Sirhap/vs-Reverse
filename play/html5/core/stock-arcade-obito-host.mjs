import * as winner from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {newTrainingObito,beginArcadeObitoWall,stepObitoAssistVictim} from "./stock-obito-assist-clock.mjs";
export {stepObitoAssistVictim};
const F=Object.freeze;
export function createArcadeObitoHost({resources,receipts,clock}={}){
 const m=resources?.mission,pack=resources?.enemyObito,map=resources?.map,entry=resources?.p2?.stageTwo;
 const seventh=()=>winner.isStockArcadeWinnerSeventhStage?.(m)&&m.index===6&&m.map==="wuyingcun"&&["pain","konan"].includes(m.p2.fighter)&&isVerifiedOriginalMode40WuyingcunPack(map);
 // The same original FZ movie may be owned by the later Madara mission
 // only once the original eighth-stage brand and exact resources exist.
 const eighth=()=>winner.isStockArcadeWinnerEighthStage?.(m)&&m.index===7&&m.map==="senlin"&&m.p2.fighter==="madara"&&isVerifiedOriginalMode40SenlinPack(map);
 const live=()=>!!(seventh()||eighth())&&m.attackRate===1&&m.hpRate===1&&m.p1.fighter==="ichigo"&&m.p2.assister==="obito"&&
  isOriginalArcadeSecondFighter(entry,m.p2.fighter)&&isOriginalArcadeObito(pack)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live()||typeof clock?.setAnimateFps!=="function")return null;
 let state=newTrainingObito(),decision=null,opened=false,retired=false;
 const p1=a=>a?.slot==="p1"&&a.id==="ichigo",p2=a=>a?.slot==="p2"&&a.id===entry.id;
 const check=()=>{if(retired||!live())throw Error("Retired Obito arcade host");};
 return F({
  sample(target,roll){check();if(!p1(target))throw TypeError("Expected original P1");return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
  beginWall({controlsEnabled=false,effectAnimation=false,paused=false}={}){
   check();if(opened)throw Error("Previous Obito wall not consumed");opened=true;
   const lane=beginArcadeObitoWall(state,{input:{assist:controlsEnabled&&decision?.assist===true},paused,effectAnimation,media:pack,map,clock});
   let ended=false;const valid=()=>{check();if(ended)throw Error("Closed Obito arcade wall");};
   const owner=a=>{valid();if(!p2(a)||paused||lane.pauseWorld)throw TypeError("Expected running P2");};
   return F({pauseWorld:lane.pauseWorld,speedPlus:lane.speedPlus,cameraTween:lane.cameraTween,effectAnimation:lane.effectAnimation,
    beforeOwner(a){owner(a);return lane.beforeActor(a);},
    afterOwner(a,animation){owner(a);return lane.afterActor(a,animation);},
    beforeContacts(pair,world){owner(pair.p2);if(!p1(pair.p1))throw TypeError("Wrong Obito target");return lane.beforeContacts(pair,world);},
    afterContacts(pair,world){valid();if(!p1(pair.p1)||!p2(pair.p2)||paused)throw TypeError("Wrong Obito seats");return lane.afterContacts(pair,world);},
    finish(){valid();ended=true;opened=false;const r=lane.finish();state=r.state;return r.evidence;},
   });
  },
  read:()=>F({state,decision}),dispose(){if(state.slow>0)clock.setAnimateFps(30);retired=true;opened=false;state=newTrainingObito();decision=null;},
 });
}
