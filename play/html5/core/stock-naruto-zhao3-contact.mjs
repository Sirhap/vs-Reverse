// Mode22 / #737 招3 → #642. A missing target rectangle is never a hit.
import {isCpuNarutoZhao3Context,ownsCpuNarutoZhao3ForContext} from "./stock-cpu-naruto-zhao3.mjs";
import {makeNarutoZhao3DeathIssuer} from "./stock-naruto-zhao3-death.mjs";
import {isStockIchigoGroundUAction} from "./stock-ichigo-ground-u.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE,stockGuardRearHit,applyStockGuardContact,isZeroHpGuardSurvivor,recordZhao3ZeroHpBreak} from "./stock-guard.mjs";
import {beginNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";

const worldRect=(box,a)=>({...box,x:a.x+(a.facing===1?box.x:-box.x-box.width),y:a.y+box.y});
function targetBody(a){
  if(a.cachedBodyFrame!==a.frame)return null;
  if(a.active==="guard"&&a.guardProfile===ICHIGO_GUARD_PROFILE)return readStockGuardBody(a.frame,a.guardProfile);
  if(a.active==="zhao3-fly"||a.active==="zhao3-hurt"){
    if(a.frame<777||a.frame>789)return null;
    return readIchigoNarutoJ1TargetBody(778);
  }
  // Exact #642 bdmn at each root F54–79 and F274–298 equals F1,
  // including jump launch, fall and landing; use the actor position *after* physics.
  if((a.active==="move"&&a.pose==="jump"&&a.frame>=54&&a.frame<=79)||
      (isStockIchigoGroundUAction(a)&&a.frame>=274&&a.frame<=298))return readIchigoNarutoJ1TargetBody(1);
  return readIchigoNarutoJ1TargetBody(a.frame);
}
const addQi=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});
export function makeNarutoZhao3ContactResolver(pack,{ownsAction,fatalReady}={}){
  if(!isOriginalNarutoZhao3(pack)||typeof ownsAction!=="function")return null;
  const issue=makeNarutoZhao3DeathIssuer(pack,fatalReady);
  return (p1,p2,context)=>ownsAction(p2.zhao3State)&&ownsCpuNarutoZhao3ForContext(p2.zhao3State,context)
    ?resolveNarutoZhao3Sample(p1,p2,context,pack.frame(p2.frame)?.hit,issue,pack):null;
}
// Kernel for source-frame tests. Production resolves the marker through the verified pack above.
export function resolveNarutoZhao3Sample(p1,p2,context,hitVO,issue,pack){
  if(!isCpuNarutoZhao3Context(context)||context.animation!==true||context.timeoutHpLocked||context.suppressContacts||
     !hitVO||p1.id!=="ichigo"||p1.slot!=="p1"||!p1.alive||p2.id!=="naruto"||p2.slot!=="p2"||!p2.alive||
     p2.active!=="zhao3"||p2.actionState!==11||p2.actionLabel!=="招3"||p2.frame!==p2.cachedBodyFrame||
     p1.steel||p1.hurtOverride||p1.canBeHit===false||p1.isAllowBeHit===false||p1.hitGap>0||
     ![1,-1].includes(p1.facing)||![1,-1].includes(p2.facing)||p1.allowLoseHP===false||!Number.isFinite(p1.hp)||(p1.hp<=0&&!isZeroHpGuardSurvivor(p1)))return null;
  const mid=hitVO.id==="zh3"&&p2.frame>=496&&p2.frame<=498;
  const end=hitVO.id==="zh32"&&p2.frame>=504&&p2.frame<=505;
  if(!mid&&!end)return null;
  const body=targetBody(p1);
  const hitRect=body&&intersectStockBodies(worldRect(hitVO.rect,p2),worldRect(body,p1));
  if(!hitRect)return null;
  const power=hitVO.power,hitCenter=Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2});
  const chip=.05*power,cost=Math.min(50,Math.trunc(power/5));
  const guarded=p1.active==="guard"&&p1.defenseActive===true&&!stockGuardRearHit(p1,p2);
  const broken=guarded&&p1.energy<cost,extraChip=broken?power*.1:0;
  // Only the first debit in doDefenseHit checks DIE, before spending energy.
  if(guarded&&(!Number.isFinite(p1.energy)||p1.energy<0))return null;
  if(p1.hp<=(guarded?chip:power)){
    if(context.mode===20)return {p1,p2,contacts:[Object.freeze({kind:"boundary",sourceAction:"naruto-zhao3-fatal",
      attacker:"p2",target:"p1",sourceFrame:p2.frame})]};
    // Both intersections were sampled before either beHit. Never publish just
    // the return strike when the unimplemented trade also contains a death.
    if(context.opposingZhao3Strike)return {p1,p2,contacts:[],withheldDeathTrade:true};
    return issue?issue(p1,p2,context,{hitVO,hitRect,hitCenter,guarded,chip}):null;
  }
  const freeze=broken?30:mid?3:24;
  let contact={sourceAction:"naruto-zhao3",effectFacing:p2.facing,attacker:"p2",target:"p1",sourceFrame:p2.frame,id:hitVO.id,hitType:hitVO.hitType,
    hitVO,hitRect:Object.freeze(hitRect),hitCenter,hpBefore:p1.hp,
    victimQiGain:Math.min(20,power*.08),attackerQiGain:Math.min(15,power*.17)};
  let victim;
  if(guarded){
    contact={...contact,kind:broken?"break":"block",hpAfter:Math.max(0,p1.hp-chip-extraChip),chip,energyCost:cost,energyBefore:p1.energy,
      energyAfter:Math.max(0,p1.energy-cost),vectorX:(broken?Math.max(5,Math.min(10,hitVO.hitx)):hitVO.hitx)*p2.facing,
      dampingX:broken?.1:1,holdAnimation:broken?42:mid?5:10,hitGap:mid?4:broken?10:8,
      effectClass:mid?"XG_fykan":"XG_fyqx",
      ...(broken?{extraChip,breakFx:Object.freeze({symbolId:679,soundId:6,facing:p1.facing,shakeX:6,shakeMs:400})}:{})};
    if(contact.hpAfter===0){
      if(context.allowOrdinaryGroundKo!==true||!recordZhao3ZeroHpBreak(pack,p2,p1,contact))return null;
      p1={...p1,zeroHpGuardBreak:Object.freeze(contact)};
    }
    victim=broken?addQi(beginNarutoZhao3Victim(p1,contact),contact.victimQiGain):applyStockGuardContact(p1,contact);
  }else{
    const y=hitVO.hity+(p1.inAir?(hitVO.hity<=0?-3:0):hitVO.hity<0?-6:0);
    contact={...contact,kind:"hit",hpAfter:p1.hp-power,hpLost:power,rawDamage:power,
      hurtVelocity:Object.freeze({x:hitVO.hitx*p2.facing,y}),effectClass:mid?"XG_kan2":"XG_qdjx"};
    victim=beginNarutoZhao3Victim(p1,contact);
    if(context.trackQi)victim=addQi(victim,contact.victimQiGain);
  }
  if(!victim)return null;
  let attacker=p2;
  if(p1.isTouchSide&&Math.abs(p1.x-p2.x)<100)attacker={...p2,
    vec2X:Math.max(-20,Math.min(20,-hitVO.hitx*p2.facing*1.4)),vec2Y:0,damping2X:.3*.5*6,damping2Y:0};
  return {p1:victim,p2:context.trackQi?addQi(attacker,contact.attackerQiGain):attacker,freeze,
    contacts:[Object.freeze(contact)]};
}
