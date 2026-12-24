// Original base Naruto #737 as the player on the opposite-faction SINGLE route.
// Reuse the already verified local movement, J1 and ground hurt callbacks; no
// Ichigo actor, animation, collision marker or sound may stand in for Naruto.
import {createLocalStockActor,makeLocalStockStep,localStockDrawable} from "./local-duel-actors.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
const f=Object.freeze,step=makeLocalStockStep({narutoJ,capabilities:f({p1:f(["ground-j1","guard","jump"])})});
const owned=new WeakMap();
const role=(a,m)=>a?.id==="naruto"&&a.slot==="p1"&&a.actorSymbol===737&&isStockArcadeBleachFirstStage(m);
const source=(a,m)=>owned.get(a)===m&&role(a,m);
export const isArcadeNarutoPlayer=source;
const seal=(a,m)=>{const s=f(a);owned.set(s,m);return s;};
export function beginArcadeNarutoPlayer(mission,position,hp=1000){
 if(!isStockArcadeBleachFirstStage(mission)||position?.slot!=="p1"||!Number.isFinite(hp)||hp<=0)return null;
 return seal({...createLocalStockActor("naruto",position),actorSymbol:737,heavy:3,hp,hpMax:hp,qi:0,fzqi:100,attackRate:1,inAir:false,isFighter:true,isAlive:true,isAllowBeHit:true,canBeHit:true},mission);
}
export function readArcadeNarutoPlayerBody(a,mission){
 if(!source(a,mission)||a.cachedBodyFrame!==a.frame)return null;
 const local=a.active==="guard"?readStockGuardBody(a.frame):a.active==="hurt"?readNarutoSecondJTargetBody(a.frame):
  readStockFirstJFrame("naruto",a.frame)?.body??(a.pose==="walk"&&a.frame>=10&&a.frame<=23?readStockFirstJFrame("naruto",1).body:null);
 return local?stockSecondJWorldRect(local,a):null;
}
export function stepArcadeNarutoPlayer(a,mission,opponent,input,context){
 if(!source(a,mission)||!opponent||opponent.id!==mission.p2.fighter||!context?.stage)return null;
 // Existing action controller cannot attest directional catches against these
 // different targets. Leave unsupported actions explicit rather than fallback.
 if(context.actionEnabled!==false&&a.actionState===0&&
  (input.assist||input.skill||input.super||input.attack&&(input.left||input.right||input.up||input.down||input.jump)||input.dash))return f({boundary:"naruto-player-action",actor:a});
 const next=step(a,opponent,context.actionEnabled===false?{}:input,context);
 return f({boundary:null,actor:seal({...next,actorSymbol:737,isFighter:true,isAlive:next.alive===true,isAllowBeHit:next.active!=="hurt"||next.hitGap===0,canBeHit:next.active!=="hurt"||next.hitGap===0},mission)});
}
export function readArcadeNarutoPlayerDrawable(a,mission){return source(a,mission)?localStockDrawable(a):null;}
// Actual active source marker; collision against a different candidate remains
// the responsibility of its signed source encounter adapter.
export function readArcadeNarutoPlayerJ(a,mission){
 if(!source(a,mission)||a.active!=="attack"||a.actionLabel!=="砍1"||a.actionState!==10||a.cachedBodyFrame!==a.frame)return null;
 const marker=readStockFirstJFrame("naruto",a.frame)?.attack;
 return marker?f({frame:a.frame,rect:f(stockSecondJWorldRect(marker,a)),hitVO:readStockFirstJHitVO("naruto")}):null;
}
