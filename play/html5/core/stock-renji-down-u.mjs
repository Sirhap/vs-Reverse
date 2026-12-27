// Original Renji #696 招2 creates independent attacker #283 at F336.
// The actor never owns zh2atm; it is exclusively on the detached clip.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isOriginalRenjiDownU} from "./original-stock-renji.mjs";
import {hasRenjiDownUGrant} from "./stock-renji-first-j.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {hasRenjiGuardActionGrant} from "./stock-renji-guard.mjs";
const F=Object.freeze,live=new WeakSet(),shots=new WeakSet(),own=(set,s)=>{set.add(s);return F(s);},none=F([]);
const hitVO=F({id:"zh2",power:110,hitType:6,hitx:4,hity:-10,hurtTime:800,hurtType:0,isBreakDef:false});
export function enterRenjiDownU(pack,a,input,{alive,grounded,enabled=true,chain=null}={}){
 if(!isOriginalRenjiDownU(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="renji"||a.actorSymbol!=null&&a.actorSymbol!==696||
    ![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y,a.vecX].every(Number.isFinite)||input?.skill!==true||!input.down||input.up&&!hasRenjiGuardActionGrant(a)||input.super||input.catch)return null;
 const idle=a.pose==="idle"&&a.frame===1&&a.vecX===0,grant=hasRenjiDownUGrant(chain)&&a.frame===chain.frame&&a.actionLabel===chain.actionLabel&&a.facing===chain.facing;
 if(!idle&&!grant&&!hasRenjiGuardActionGrant(a))return null;
 return own(live,{id:"renji",actorSymbol:696,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionLabel:"招2",actionState:11,frame:331,vecX:0,vecY:0,dampingX:0,
  steelBody:false,soundFrame:null,qiDelta:0,spawn:false,upBishaGrant:false});
}
export function stepRenjiDownU(pack,s,{worldRan=true,animation=false,constrainedX=s.x}={}){
 if(!isOriginalRenjiDownU(pack)||!live.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected signed Renji down U");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation);
 if(frame===364)return F({...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,soundFrame:null,qiDelta:0,spawn:false,upBishaGrant:false});
 return own(live,{...s,x:constrainedX,frame,actionState:frame>=343?40:11,qiDelta:animation&&frame===332?10:0,soundFrame:animation&&[333,336].includes(frame)?frame:null,
  spawn:animation&&frame===336,upBishaGrant:frame>=355&&frame<364});
}
export function stepRenjiDownUAttackers(pack,prior,actor,target,{animation,stage,camera,worldRan=true}={}){
 if(!isOriginalRenjiDownU(pack))return none;
 const bank=(prior.renjiDownUShots??[]).filter(s=>shots.has(s));
 if(!worldRan)return F(bank);
 // Source FighterAttacker.init snaps X to target once, retains attached
 // local Y + owner's y + FighterMC y. It never follows or applies gravity.
 // The appended sprite advances to F2 in the same animation callback.
 if(animation&&live.has(actor.renjiDownU)&&actor.renjiDownU.spawn&&actor.frame===336&&prior.frame!==336&&target?.alive===true&&Number.isFinite(target.x))
  bank.push(own(shots,{symbol:283,frame:1,x:target.x,y:actor.y+pack.detachedSpawnOffsetY,facing:actor.facing,applyG:false,vecY:0}));
 return F(bank.map(s=>{
  const n=resolveStagePosition(s,{stage,camera});
  return own(shots,{...s,x:n.x,y:n.y,platformContact:n.platformContact,frame:s.frame+Number(animation)});
 }).filter(s=>s.frame<36));
}
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleRenjiDownUAttacker(pack,s,target,body,{animation}={}){
 if(target?.id!=="ichigo")return null;
 return sample(pack,s,target,body,animation);
}
// Only actual receipted source roles from the ordered Mode12 team receipt;
// no expansion of the old Mode40 target check.
export function sampleStockTeamRenjiDownUAttacker(pack,s,target,body,{animation,resources,ownerMember,targetMember}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(ownerMember)||!resources.teams[1].includes(targetMember)||
    ownerMember.id!=="renji"||ownerMember.pack.stageTwo?.renjiDownU!==pack||targetMember.id!=="sasuke"||
    target?.id!=="sasuke"||target.slot!=="p2"||target.teamActorKey!==targetMember.cacheKey)return null;
 return sample(pack,s,target,body,animation);
}
function sample(pack,s,target,body,animation){
 if(!animation||!isOriginalRenjiDownU(pack)||!shots.has(s)||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)!==0||!body)return null;
 const mark=pack.detachedAttackArea(s.frame,s.x,s.y,s.facing),overlap=mark&&stockSecondJIntersection(rect(mark),rect(body));
 return overlap?F({hitVO,rect:overlap,sourceFrame:s.frame,detachedSymbol:283}):null;
}
// F355 deliberately reintroduces upper-bisha after F343 endAct.
export const hasRenjiDownUUpperBishaGrant=s=>live.has(s)&&s.frame>=355&&s.frame<364&&s.upBishaGrant===true;
