// Mode20 enemy Sai component only. Never synthesizes an AI decision, selects another P2,
// or applies the training lane's Naruto victim mutation to an Ichigo opponent.
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isTrainingSaiResources} from "./original-training-sai-resources.mjs";
import {beginEnemyNarutoSaiWall,newTrainingSai} from "./stock-training-sai-lane.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze;
const seat=(a,slot)=>a?.slot===slot&&a.id===(slot==="p2"?"naruto":"ichigo");
export function createArcadeSaiHost(mission,enemySai){
  if(!isStockArcadeNarutoFirstStage(mission)||enemySai?.seat!==2||!isTrainingSaiResources(enemySai))return null;
  let state=newTrainingSai(),decision=null,open=false;
  return f({
    // AI.renderAnimate, after actor animation. Supply updateAssist's own already-drawn roll
    // from its entry after catch2 and before updateMoveAI. The following world poll uses it.
    sample(target,roll){
      if(!seat(target,"p1"))throw TypeError("Expected P1 opponent");
      decision=readArcadeSaiDecision(mission.aiLevel,target.actionState,roll);
      return decision;
    },
    beginWall({paused=false,effectAnimation=false,controlsEnabled=false}={}){
      if(!isTrainingSaiResources(enemySai))throw Error("Retired Sai resources");
      if(open)throw Error("Unfinished Sai wall");open=true;
      const lane=beginEnemyNarutoSaiWall(state,{input:{assist:controlsEnabled===true&&decision?.assist===true},
        paused,effectAnimation,frames:enemySai.media.frames.ink});
      let ended=false;
      function valid(){if(ended)throw Error("Closed Sai wall");}
      function owner(a){valid();if(!seat(a,"p2"))throw TypeError("Expected P2 Naruto owner");}
      return f({pauseWorld:lane.pauseWorld,
        beforeOwner(a){owner(a);if(paused||lane.pauseWorld)throw Error("Paused owner");return lane.beforeActor(a);},
        speed:lane.speed,
        afterOwner(a,animation){owner(a);if(paused||lane.pauseWorld)throw Error("Paused owner");return lane.afterActor(a,animation);},
        beforeContacts(pair,animation){owner(pair.p2);if(paused||lane.pauseWorld||!seat(pair.p1,"p1"))throw Error("Invalid Sai world");
          return lane.beforeContacts(pair,{animation});},
        finish(a){owner(a);ended=true;open=false;const r=lane.finish(a);state=r.state;return r.evidence;},
      });
    },
    // Broad-phase observation only, not an admitted damage/guard/KO result.
    sampleInkOverlap(target,animation){
      const ink=state.ink;
      if(animation!==true||ink?.hitActive!==true||!seat(target,"p1")||!target.alive||!target.grounded||
         target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立")return null;
      const marker=enemySai.media.frames.ink[ink.frame-1]?.marker;if(!marker)return null;
      const [x,y,width,height]=marker;
      return stockSecondJIntersection(stockSecondJWorldRect({x,y,width,height},{...ink,facing:ink.direct}),
        stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
    },
    read:()=>f({state,decision}),
  });
}
