// Original Konan #561. J1 F161 zeros motion via FighterMcCtrler.doAction,
// F163–165 authored hit area, F169 grants J2/dash, F175 end, F178 idle.
import {isOriginalKonanFirstJ,isOriginalKonanSecondJ,isOriginalKonanThirdJ,isOriginalKonanDownJ,isOriginalKonanDownFollow,isOriginalKonanUpJ,isOriginalKonanGroundU,isOriginalKonanDownU,isOriginalKonanUpU} from "./original-stock-konan.mjs";
import {hasJumpLandingAttack,consumeKonanLandingAttack} from "./jump-preview-state.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const hit2=Object.freeze({id:"k2",power:40,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const hit3=Object.freeze({id:"k3",power:60,hitType:6,hitx:4,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const hitDown=Object.freeze({id:"kj1",power:70,hitType:6,hitx:3,hity:0,hurtTime:350,hurtType:0,isBreakDef:false});
const hitFollow=Object.freeze({id:"kj12",power:50,hitType:1,hitx:5,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
const hitUp=Object.freeze({id:"kj2",power:20,hitType:4,hitx:5,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false});
const hitU=Object.freeze({id:"zh1",power:80,hitType:5,hitx:4,hity:-6,hurtTime:400,hurtType:1,isBreakDef:false});
const downSkill=i=>i?.skill===true&&i.down===true&&!i.up;
const neutralSkill=i=>i?.skill===true&&!i.up&&!i.down;
const upAttack=i=>i?.attack===true&&i.up===true&&!i.down&&!i.jump;
const downAttack=i=>i?.attack===true&&i.down===true&&!i.up&&!i.jump;
export function enterKonanFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot,roleEntry,mode,downPack,upPack,uPack,downUPack,upUPack}={}){
 // touchFloor's delay:1 installs only the ordinary J grant. Directional
 // W/S/K+J are not attack(); other ungranted actions cannot preempt it.
 if(fromLanding){
  const move=actorSnapshot?.move;
  if(mode!==40||!isOriginalKonanFirstJ(roleEntry?.firstJ)||!enabled||preempted||alive!==true||grounded!==true||actorSnapshot?.slot!=="p2"||actorSnapshot.active!=="move"||
    a?.id!=="konan"||a.actorSymbol!=null&&a.actorSymbol!==561||!hasJumpLandingAttack(move)||move.actor.id!=="konan"||a.pose!=="jump"||a.inAir||a.vecX!==0||a.vecY!==0||
    a.frame!==move.actor.frame||a.frame<75||a.frame>77||a.facing!==move.actor.facing||a.x!==move.actor.x||a.y!==move.actor.y||!input?.attack||input.up||input.down||input.jump||!consumeKonanLandingAttack(move))return null;
  return own({id:a.id,actorSymbol:561,x:a.x,y:a.y,facing:a.facing,frame:161,pose:"attack",actionState:10,actionLabel:"砍1",landingFrom:a.frame,vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0});
 }
 const du=isOriginalKonanDownU(downUPack)&&downSkill(input)&&!downAttack(input)&&a?.pose==="idle"&&a.frame===1&&!fromWalk;
 // Original renderFloorAction processes skill2 before zhao3, then jump later.
 const uu=isOriginalKonanUpU(upUPack)&&input?.skill===true&&input.up===true&&!input.down&&input.attack!==true;
 const u=isOriginalKonanGroundU(uPack)&&neutralSkill(input)&&(!input.attack||input.jump);
 const up=isOriginalKonanUpJ(upPack)&&upAttack(input);
 const down=isOriginalKonanDownJ(downPack)&&downAttack(input)&&a?.pose==="idle"&&a.frame===1&&!fromWalk;
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="konan"||a.actorSymbol!=null&&a.actorSymbol!==561||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||(!du&&!u&&!uu&&input?.attack!==true)||
    (!du&&!u&&!uu&&!down&&!up&&["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k]&&!(k==="skill"&&isOriginalKonanGroundU(uPack)&&neutralSkill(input)))))return null;
 return own({id:a.id,actorSymbol:561,x:a.x,y:a.y,facing:a.facing,frame:uu?497:du?442:u?390:up?329:down?269:161,pose:"attack",actionState:uu||du||u||up||down?11:10,actionLabel:uu?"招3":du?"招2":u?"招1":up?"砍技2":down?"砍技1":"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0});
}
export function stepKonanFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input,chainPack,thirdPack,downPack,followPack,upPack,uPack,downUPack,speedPlus=.5}={}){
 if(!live.has(a))throw new TypeError("Live original Konan first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const third=a.actionLabel==="砍3",down=a.actionLabel==="砍技1",follow=a.actionLabel==="砍技12",up=a.actionLabel==="砍技2",u=a.actionLabel==="招1",du=a.actionLabel==="招2",uu=a.actionLabel==="招3",x=constrainedX+((third||down||follow)?a.vecX*speedPlus:0);
 // Source FighterKeyCtrl.attack excludes up/down/jump, not horizontal movement.
 if(a.actionLabel==="砍1"&&a.frame>=169&&a.frame<175&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)){
  return own({...a,x,actionLabel:"砍2",frame:187+Number(animation),soundFrame:null});
 }
 const second=a.actionLabel==="砍2";
 if(second&&a.frame>=199&&a.frame<207&&downAttack(input)&&isOriginalKonanSecondJ(chainPack)&&isOriginalKonanDownJ(downPack)){
  const frame=269+Number(animation);
  return own({...a,x,actionLabel:"砍技1",actionState:11,frame,vecX:frame===270?15*a.facing:0,dampingX:frame===270?1.5:0,soundFrame:frame===270?270:null,qiDelta:frame===270?10:0});
 }
 if(second&&a.frame>=199&&a.frame<207&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)&&isOriginalKonanThirdJ(thirdPack)){
  return own({...a,x,actionLabel:"砍3",frame:225+Number(animation),soundFrame:null});
 }
 // F457 grants skill2 and zhao1 until F466 endAct; the detached #282 is owned separately.
 const downUGrant=du&&a.frame>=457&&a.frame<466&&isOriginalKonanDownU(downUPack);
 if((down&&a.frame>=277&&a.frame<282&&isOriginalKonanDownJ(downPack)||downUGrant)&&upAttack(input)&&isOriginalKonanUpJ(upPack)){
  const frame=329+Number(animation);
  return own({...a,x,actionLabel:"砍技2",actionState:11,frame,vecX:0,dampingX:0,soundFrame:null,qiDelta:frame===330?10:0});
 }
 if(down&&a.frame>=277&&a.frame<282&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanDownJ(downPack)&&isOriginalKonanDownFollow(followPack)){
  const frame=291+Number(animation);
  return own({...a,x,actionLabel:"砍技12",actionState:10,frame,vecX:frame===292?10*a.facing:0,dampingX:frame===292?2:0,soundFrame:null,qiDelta:0});
 }
 if(downSkill(input)&&isOriginalKonanDownU(downUPack)&&third&&a.frame>=239&&a.frame<247&&isOriginalKonanThirdJ(thirdPack)){
  const frame=442+Number(animation);
  return own({...a,x,actionLabel:"招2",actionState:11,frame,vecX:0,dampingX:0,soundFrame:null,fire:false,qiDelta:frame===443?10:0});
 }
 if(neutralSkill(input)&&isOriginalKonanGroundU(uPack)&&(third&&a.frame>=239&&a.frame<247&&isOriginalKonanThirdJ(thirdPack)||down&&a.frame>=277&&a.frame<282&&isOriginalKonanDownJ(downPack)||up&&a.frame>=355&&a.frame<364&&isOriginalKonanUpJ(upPack)||downUGrant)){
  const frame=390+Number(animation);
  return own({...a,x,actionLabel:"招1",actionState:11,frame,vecX:0,dampingX:0,soundFrame:null,qiDelta:frame===391?5:0});
 }
 const frame=a.frame+Number(animation),propel=animation&&(third&&frame===227||down&&frame===270||follow&&frame===292);
 const vecX=propel?(follow?10:down?15:5)*a.facing:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5),dampingX=propel?(follow?2:down?1.5:.5):a.dampingX;
 if(frame===(uu?548:du?474:u?428:up?373:follow?305:down?285:third?256:second?210:178))return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,vecX:0,dampingX:0,qiDelta:0});
 return own({...a,x,frame,vecX,dampingX,soundFrame:animation&&(uu?frame===500:du?[444,450].includes(frame):u?[392,398].includes(frame):up?[331,333].includes(frame):follow?frame===293:down?[270,272].includes(frame):third?[227,231].includes(frame):frame===(second?191:163))?frame:null,...(du||uu?{fire:animation&&frame===(uu?501:450)}:{}),qiDelta:animation&&uu&&frame===498?10:animation&&du&&frame===443?10:animation&&u&&frame===391?5:animation&&(up&&frame===330||down&&frame===270)?10:0,actionState:uu?11:du?(frame>=466?40:11):u?11:frame>=(up?364:follow?297:down?282:third?247:second?207:175)?40:up||down?11:10});
}
// Original F169 setDash; F175 endAct. Only the live root receipt grants this cancel.
// F355 setJump; F364 endAct. Signed upper-J receipt only.
export const hasKonanNormalBishaGrant=(e,s)=>live.has(s)&&(
 s.actionLabel==="砍3"&&s.frame>=239&&s.frame<247&&isOriginalKonanThirdJ(e.konanJ3)||
 s.actionLabel==="砍技2"&&s.frame>=355&&s.frame<364&&isOriginalKonanUpJ(e.konanUpJ));
export const hasKonanUpperBishaGrant=(e,s)=>live.has(s)&&s.actionLabel==="招2"&&s.frame>=457&&s.frame<466&&isOriginalKonanDownU(e.konanDownU);
export const hasKonanSuperBishaGrant=(e,s)=>live.has(s)&&(
 s.actionLabel==="砍2"&&s.frame>=199&&s.frame<207&&isOriginalKonanSecondJ(e.konanJ2)||
 s.actionLabel==="砍技1"&&s.frame>=277&&s.frame<282&&isOriginalKonanDownJ(e.konanDownJ));
export const retireKonanBishaSource=s=>live.delete(s);
export const hasKonanUpJJumpGrant=(pack,a)=>isOriginalKonanUpJ(pack)&&live.has(a)&&a.actionLabel==="砍技2"&&a.frame>=355&&a.frame<364;
export const hasKonanFirstJDashGrant=a=>live.has(a)&&a.actionLabel==="砍1"&&a.frame>=169&&a.frame<175;
export const readKonanFirstJHitVO=(pack,a)=>isOriginalKonanFirstJ(pack)&&live.has(a)&&a.actionLabel==="砍1"?hitVO:null;
export function sampleKonanFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readKonanFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
export const readKonanSecondJHitVO=(pack,a)=>isOriginalKonanSecondJ(pack)&&live.has(a)&&a.actionLabel==="砍2"?hit2:null;
export const readKonanThirdJHitVO=(pack,a)=>isOriginalKonanThirdJ(pack)&&live.has(a)&&a.actionLabel==="砍3"?hit3:null;
export const readKonanDownJHitVO=(pack,a)=>isOriginalKonanDownJ(pack)&&live.has(a)&&a.actionLabel==="砍技1"?hitDown:null;
export const readKonanDownFollowHitVO=(pack,a)=>isOriginalKonanDownFollow(pack)&&live.has(a)&&a.actionLabel==="砍技12"?hitFollow:null;
export const readKonanUpJHitVO=(pack,a)=>isOriginalKonanUpJ(pack)&&live.has(a)&&a.actionLabel==="砍技2"?hitUp:null;

export const readKonanGroundUHitVO=(pack,a)=>isOriginalKonanGroundU(pack)&&live.has(a)&&a.actionLabel==="招1"?hitU:null;

export const readKonanDownUFire=(pack,a)=>isOriginalKonanDownU(pack)&&live.has(a)&&a.actionLabel==="招2"&&a.frame===450&&a.fire===true;

export const readKonanUpUFire=(pack,a)=>isOriginalKonanUpU(pack)&&live.has(a)&&a.actionLabel==="招3"&&a.frame===501&&a.fire===true;
