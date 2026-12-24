// Original Naruto 砍1 contact against a separately signed original
// Bleach-faction first-stage actor. The same source contact/target ownership
// used by the normal battle must also be used by component acceptance.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {readArcadeNarutoPlayerJ} from "./stock-arcade-naruto-player.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,actors=f({uryuu:f({symbol:387,hurt:985,heavy:2,energy:150})});
const toRect=b=>b?{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height}:null;
export function createArcadeBleachNarutoStrike({resources,receipts}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage,profile=actors[entry?.id];
 if(!profile||!isStockArcadeBleachFirstStage(mission)||!isOriginalArcadeSecondFighter(entry,mission.p2.fighter)||!ownsStockBattleLoadingReceipts(resources,receipts)||resources.map.scene!=="jianchang")return null;
 const targets=new WeakSet(),hits=new WeakMap(),spent=new WeakSet();
 const live=()=>ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeSecondFighter(entry);
 const own=a=>{const v=f(a);targets.add(v);return v;};
 const valid=a=>live()&&targets.has(a)&&a.id===entry.id&&a.actorSymbol===profile.symbol;
 const floor=a=>a.y===stage.playerBottom&&!a.inAir&&a.x>stage.left&&a.x<stage.right;
 function beginTarget({x,y,facing,hp=1000}={}){
  if(!live()||![x,y,hp].every(Number.isFinite)||hp<=0||![1,-1].includes(facing)||!floor({x,y}))return null;
  return own({id:entry.id,slot:"p2",actorSymbol:profile.symbol,heavy:profile.heavy,x,y,facing,hp,hpMax:hp,energy:profile.energy,energyMax:profile.energy,fzqi:100,qi:0,attackRate:1,actionState:0,frame:1,child:2,pose:"idle",active:"move",idleFacingTicks:0,alive:true,isAlive:true,isFighter:true,inAir:false,grounded:true,isTouchBottom:true,isTouchSide:false,cachedBodyFrame:1,hitGap:0,canBeHit:true,isAllowBeHit:true,vecX:0,vecY:0});
 }
 function body(a){
  if(!valid(a)||a.cachedBodyFrame!==a.frame)return null;
  return toRect(a.pose==="hurt"?entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing):entry.body(a));
 }
 function sample(attacker,target,{animation=false,opposingPair=false,earlierContact=false,simultaneous=false}={}){
  if(!valid(target)||!animation||!opposingPair||earlierContact||simultaneous||!floor(target)||!floor(attacker??{})||target.isTouchSide||attacker.isTouchSide||
    target.alive!==true||target.canBeHit!==true||target.hitGap!==0||!["idle","walk","hurt"].includes(target.pose)||!(target.hp>0)||spent.has(attacker))return null;
  const attack=readArcadeNarutoPlayerJ(attacker,mission),contact=attack&&stockSecondJIntersection(attack.rect,body(target));if(!contact)return null;
  const vo=attack.hitVO,hit=f({attacker:"naruto",target:entry.id,frame:attack.frame,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-vo.power),hitRect:contact,pushX:vo.hitx*attacker.facing,hurtTime:vo.hurtTime});
  hits.set(hit,{attacker,target});return hit;
 }
 function beginHurt(hit,target){
  const authority=hits.get(hit);if(!valid(target)||authority?.target!==target||spent.has(authority.attacker)||!(hit.hpAfter>0))return null;
  hits.delete(hit);spent.add(authority.attacker);
  return own({...target,hp:hit.hpAfter,frame:profile.hurt,child:0,active:"hurt",pose:"hurt",actionState:21,actionLabel:"被打",age:0,hitGap:4,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,vecX:hit.pushX,vecY:0,hurtHold:Math.max(4,Math.round(hit.hurtTime/1000*30)+3)});
 }
 function stepHurt(a,{animation=false,worldRan=true}={}){
  if(!valid(a)||a.active!=="hurt")return null;if(!worldRan)return a;
  const x=Math.max(stage.left,Math.min(stage.right,a.x+a.vecX*.5)),vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1);
  if(!animation)return own({...a,x,vecX});
  const age=a.age+1;const hitGap=Math.max(0,4-age);
  if(a.justHurtResume)return own({...a,frame:1,child:3,age,pose:"idle",active:"move",actionState:0,actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,isAllowBeHit:true,hitGap:0,vecX:0,justHurtResume:false});
  if(age>a.hurtHold)return own({...a,x,vecX:0,frame:1,child:2,age,actionState:0,actionLabel:"站立",cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true});
  const frame=profile.hurt+Math.min(age,7);return own({...a,x,vecX,age,frame,hitGap,cachedBodyFrame:frame,canBeHit:hitGap===0,isAllowBeHit:hitGap===0});
 }
 return f({beginTarget,body,sample,beginHurt,stepHurt});
}
