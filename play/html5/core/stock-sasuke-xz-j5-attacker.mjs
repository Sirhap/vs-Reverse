// #166 detached from #602 F320, applyG=false. It has no body, no travel, no owner follow.
import {isOriginalSasukeXzJ5} from "./original-stock-sasuke-xz.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);},EMPTY=F([]);
const hitVO=F({id:"k5",power:80,hitType:7,hitx:8,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false});
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function stepSasukeXzJ5Attackers(pack,previous,actor,{animation,stage,camera}){
 if(!isOriginalSasukeXzJ5(pack))return EMPTY;
 const bank=(previous.xzShots??[]).filter(s=>live.has(s));
 // FighterAttacker.init takes mc child coordinates + owner.x/y + FighterMC.x/y.
 // GameState appends the child to its live sprite vector; it animates to F2 on birth callback.
 if(animation&&actor.actionLabel==="砍5"&&actor.frame===320&&previous.frame!==320)
  bank.push(own({symbol:166,id:320,frame:1,x:actor.x+327/20*actor.facing-11/20,y:actor.y-672/20-454/20,facing:actor.facing,applyG:false,vecY:0}));
 return F(bank.map(s=>{
  const n=resolveStagePosition(s,{stage,camera});
  return own({...s,x:n.x,y:n.y,platformContact:n.platformContact,frame:s.frame+Number(animation)});
 }).filter(s=>s.frame<18));
}
export function sampleSasukeXzJ5Attacker(pack,shot,victim,body,{animation}){
 if(!animation||!isOriginalSasukeXzJ5(pack)||!live.has(shot)||victim.id!=="ichigo"||!victim.alive||victim.canBeHit===false||
   victim.isAllowBeHit===false||(victim.hitGap??0)!==0||!body)return null;
 const marker=pack.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing),overlap=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return overlap?F({hitVO,rect:overlap,sourceFrame:shot.frame,detachedSymbol:166}):null;
}
