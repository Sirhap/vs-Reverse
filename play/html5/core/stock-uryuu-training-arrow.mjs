// Dedicated detached source F149 projectile lane. Called on world callbacks
// after the original actor controllers; not on a stopped/pause wall.
import {ownsBattleTimeout} from "./battle-clock.mjs";
import {isOriginalUryuuFirstJ} from "./original-stock-uryuu.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {spawnUryuuFirstArrow,spawnUryuuSecondArrow,spawnUryuuThirdArrows,spawnUryuuGroundArrow,spawnUryuuAirArrow,stepUryuuFirstArrow,sampleUryuuFirstArrow,isOwnedUryuuFirstArrow} from "./stock-uryuu-first-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {beginNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {beginSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const F=Object.freeze;
const flat=r=>({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
const targetBody=(a,teamBoundary=false,third=false)=>{
 if(a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.hp<=(teamBoundary?0:20)||a.cachedBodyFrame!==a.frame||a.hitGap>0||a.canBeHit===false)return null;
 if(third&&a.active==="hurt"&&a.actionState===21&&a.isAllowBeHit!==false&&a.frame>=778&&a.frame<=784){
  const body=readIchigoNarutoJ1TargetBody(a.frame);return body?flat(stockSecondJWorldRect(body,a)):null;
 }
 return a.active==="move"&&a.frame===1&&a.pose==="idle"&&a.actionState===0?flat(stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,a)):null;
};
export function advanceUryuuTrainingArrows(entry,pair,world,{sourceOwner=pair?.p2,teamBoundary=false,settlementLocked=false,body:liveBody}={}){
 if(entry?.id!=="uryuu"||!isOriginalUryuuFirstJ(entry.firstJ)||!isOriginalUryuuArrowCombat(entry.arrowCombat)||
    pair?.p2?.id!=="uryuu"||pair.p2.slot!=="p2"||!world?.stage)return null;
 const pack=entry.arrowCombat.arrow,owner=pair.p2,arrows=[...(owner.uryuuArrows??[])];
 // The normal lane never opts into locked results. The signed team host
 // supplies the actual old TIME OVER clock receipt and disables new births.
 if(settlementLocked&&(!teamBoundary||world.mode!==12||sourceOwner!==null||
    !ownsBattleTimeout(world.clock,world.timeoutReceipt)||world.timeoutReceipt.outcome?.winner!==1||
    pair.p1?.id!=="ichigo"||pair.p1.slot!=="p1"||arrows.some(a=>a.kind!=null||!isOwnedUryuuFirstArrow(pack,a))))return null;
 // Original fire runs during the owner animation, before hurt-contact
 // resolution. Preserve that sampled source state even if the owner was
 // struck in the same callback and its candidateJ was then cleared.
 const from=sourceOwner?.id==="uryuu"&&sourceOwner.slot==="p2"?(sourceOwner.uryuuAir??sourceOwner.uryuuGroundU??sourceOwner.candidateJ):null;
 if(from?.fire){
  if(from.actionLabel==="跳砍"||from.actionLabel==="跳招"){
   const skill=from.actionLabel==="跳招",a=spawnUryuuAirArrow(skill?entry.uryuuAirU:entry.uryuuAirJ,skill?entry.uryuuGroundArrow:pack,from);if(a)arrows.push(a);
  }else if(from.actionLabel==="砍3")arrows.push(...spawnUryuuThirdArrows(entry.uryuuJ3,pack,from));
  else if(from.actionLabel==="招1"){const a=spawnUryuuGroundArrow(entry.uryuuGroundU,entry.uryuuGroundArrow,from);if(a)arrows.push(a);}
  else{const a=from.actionLabel==="砍2"?spawnUryuuSecondArrow(entry.uryuuJ2,entry.uryuuArrow2,from):spawnUryuuFirstArrow(entry.firstJ,pack,from);if(a)arrows.push(a);}
 }
 // Newly added source bullet joins the live game sprite vector this world.
 const sourcePack=a=>["zh1","tz"].includes(a.kind)?entry.uryuuGroundArrow:a.kind==="k2"?entry.uryuuArrow2:pack;
 const moved=arrows.map(a=>stepUryuuFirstArrow(sourcePack(a),a,{animation:world.animation,stage:world.stage})).filter(Boolean);
 let p1=pair.p1,p2=owner,contacts=[...(pair.contacts??[])],freeze=pair.freeze??0;
 if(world.animation&&!contacts.some(c=>c.target==="p1")){
  for(let i=0;i<moved.length;i++){
   const a=moved[i],air=["tk","tz"].includes(a.kind),body=settlementLocked?(typeof liveBody==="function"&&p1.alive&&p1.grounded&&!p1.inAir&&p1.hp>0&&p1.cachedBodyFrame===p1.frame&&!(p1.hitGap>0)&&p1.canBeHit!==false&&p1.isAllowBeHit!==false?liveBody(p1):null):air?(typeof liveBody==="function"&&p1.alive&&p1.cachedBodyFrame===p1.frame&&!(p1.hitGap>0)&&p1.canBeHit!==false&&p1.isAllowBeHit!==false?liveBody(p1):null):targetBody(p1,teamBoundary&&world.mode===12,world.mode===40&&(a.kind?.startsWith("k3")||!!entry.uryuuGroundU));if(!body)continue;
   const hit=sampleUryuuFirstArrow(sourcePack(a),a,body,{animationTick:true,opposingPair:true});if(!hit)continue;
   if(!settlementLocked&&teamBoundary&&world.mode===12&&p1.hp<=hit.hitVO.power)return {...pair,p1,p2:{...p2,uryuuArrows:F(moved)},contacts:F(contacts),freeze,teamArrowLethalBoundary:true};
   if(!settlementLocked&&p1.hp<=hit.hitVO.power)continue; // No unsupported lethal/fabricated negative HP in this finite normal source lane.
   moved[i]=hit.arrow;
   const c=F({id:hit.hitVO.id,kind:"hit",attacker:"p2",target:"p1",sourceFrame:hit.sourceFrame,hitVO:hit.hitVO,hitType:hit.hitVO.hitType,detachedArrow:true,sourceDistance:Math.abs(p2.x-p1.x),
    hpBefore:p1.hp,hpAfter:settlementLocked?p1.hp:p1.hp-hit.hitVO.power,...(settlementLocked?{hpLost:0,hpLocked:true}:{}),hitRect:hit.rect,
    hitCenter:F({x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}),hurtVelocity:F({x:hit.hitVO.hitx*a.facing,y:air?hit.hitVO.hity:0})});
   contacts.push(c);p1={...(hit.hitVO.hurtType===1?beginNarutoZhao3Victim(p1,c):air?{...beginSasukeXzJ4Hurt(p1,c),isAllowBeHit:false}:applyLocalStockHurt(p1,c)),qi:Math.min(300,p1.qi+hit.hitVO.power*.08)};
   // Bullet.hit credits the fighter power*.1, unlike a melee power*.17.
   p2={...p2,qi:Math.min(300,p2.qi+hit.hitVO.power*.1)};freeze=Math.max(freeze,hit.hitVO.hitType===5?24:3);
  }
 }
 return {...pair,p1,p2:{...p2,uryuuArrows:F(moved)},contacts:F(contacts),freeze};
}
