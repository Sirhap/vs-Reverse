// Original #387 F144–167 and F171–193; F149 #72 and F180 #99 detach.
// This is not a melee marker. Bullet render/hit/animation follow Bullet.as.
import {isOriginalUryuuFirstJ,isOriginalUryuuArrow,isOriginalUryuuSecondJ,isOriginalUryuuSecondArrow,isOriginalUryuuThirdJ,isOriginalUryuuGroundArrow,isOriginalUryuuAirJ,isOriginalUryuuAirU} from "./original-stock-uryuu.mjs";
import {uryuuAirArrowSeed} from "./stock-uryuu-air.mjs";
import {groundUryuuArrowSeed} from "./stock-uryuu-ground.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const live=new WeakSet(),arrows=new WeakMap(),consumed=new WeakSet();
const own=(set,v)=>{set.add(v);return Object.freeze(v);};
const arrowOwn=(pack,v)=>{arrows.set(v,pack);return Object.freeze(v);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:4,hitx:4,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const thirdHitVO=Object.freeze(Object.fromEntries(["k3","k31","k32"].map(id=>[id,Object.freeze({...hitVO,id,power:30,hitx:7})])));
const groundUHitVO=Object.freeze({id:"zh1",power:130,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const airJVO=Object.freeze({id:"tk",power:20,hitType:4,hitx:4,hity:2,hurtTime:400,hurtType:0,isBreakDef:false}),airUVO=Object.freeze({id:"tz",power:80,hitType:5,hitx:8,hity:5,hurtTime:0,hurtType:1,isBreakDef:false});
const secondHitVO=Object.freeze({...hitVO,id:"k2",power:40,hitx:6,hurtTime:700});
const legalArrow=p=>isOriginalUryuuArrow(p)||isOriginalUryuuSecondArrow(p)||isOriginalUryuuGroundArrow(p);
export function enterUryuuFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="uryuu"||a.actorSymbol!=null&&a.actorSymbol!==387||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own(live,{id:a.id,actorSymbol:387,x:a.x,y:a.y,facing:a.facing,frame:144,pose:"attack",actionState:10,actionLabel:"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null,fire:false});
}
export function stepUryuuFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input={},chainPack=null,thirdPack=null,actorSnapshot=null,stage,camera,speedPlus=.5}={}){
 if(!live.has(a))throw new TypeError("Live original Uryuu J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<0)throw new TypeError("Invalid source stage position");
 if(a.actionLabel==="砍3"||a.actionLabel==="砍32")return stepThirdJ(a,{animation,actorSnapshot,stage,camera,speedPlus});
 const x=constrainedX+a.vecX*speedPlus,vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5);
 if(a.actionLabel==="砍1"&&a.frame>=155&&a.frame<=160&&isOriginalUryuuSecondJ(chainPack)&&input.attack===true&&
   !["up","down","jump","super"].some(k=>input[k]))
  return own(live,{...a,x,frame:171,actionLabel:"砍2",actionState:10,vecX:15*a.facing,dampingX:1.5,soundFrame:null,fire:false});
 if(a.actionLabel==="砍2"&&a.frame>=185&&a.frame<=192&&isOriginalUryuuThirdJ(thirdPack)&&input.attack===true&&
   !["up","down","jump","super"].some(k=>input[k]))
  return own(live,{...a,x,y:actorSnapshot?.y??a.y,frame:204,actionLabel:"砍3",actionState:10,vecX:-5*a.facing,vecY:-8,dampingX:.2,dampingY:.5,
   vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,isFighter:true,isAlive:true,grounded:true,inAir:false,platformContact:actorSnapshot?.platformContact??null,
   touchFloorGranted:false,childTick:0,event:null,fire:false,soundFrame:null});
 const frame=a.frame+Number(animation),second=a.actionLabel==="砍2",launch=second?180:149;
 if(frame===(second?193:167))return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,fire:false});
 return own(live,{...a,x,vecX,frame,soundFrame:animation&&(frame===launch||second&&frame===173)?frame:null,fire:animation&&frame===launch,actionState:!second&&frame>=161?40:10});
}
// Source body physics is shared with ordinary authored airborne actions.
// F214 grants touchFloor; on physical landing doAction("砍32") clears the
// primary vector before the normal animation clock resumes.
function stepThirdJ(a,{animation,actorSnapshot,stage,camera,speedPlus}){
 const q=stepStockJumpPhysics({...a,x:actorSnapshot?.x??a.x,y:actorSnapshot?.y??a.y},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 const s={...q,grounded:!q.inAir,event:null,fire:false,soundFrame:null};
 if(a.actionLabel==="砍3"&&a.touchFloorGranted&&!q.inAir)
  return own(live,{...s,frame:229,actionLabel:"砍32",vecX:0,vecY:0,dampingX:0,dampingY:0,touchFloorGranted:false,childTick:0,event:"land"});
 if(!animation)return own(live,s);
 if(a.actionLabel==="砍3"){
  // F223 calls FighterMcCtrler.stop(): pause only the root MovieClip.
  // Old velocities and gravity remain owned by the physical world.
  const frame=Math.min(223,a.frame+1);s.frame=frame;s.childTick=frame<=208?(frame-204)%4:0;
  if(frame===209&&a.frame!==209)s.soundFrame=209;
  if(frame===214&&a.frame!==214){s.fire=true;s.soundFrame=214;s.touchFloorGranted=true;}
  if(frame===223&&a.frame!==223){s.vecX=0;s.vecY=0;}
 }else{
  if(++s.frame===242)return Object.freeze({...s,frame:1,pose:"idle",actionLabel:"站立",actionState:0});
 }
 return own(live,s);
}
export const isUryuuJ3FloorReceipt=a=>live.has(a)&&a.actionLabel==="砍32"&&a.frame===229&&a.event==="land";
export function spawnUryuuFirstArrow(jPack,arrowPack,a){
 if(!isOriginalUryuuFirstJ(jPack)||!isOriginalUryuuArrow(arrowPack)||!live.has(a)||!a.fire||!jPack.isArrowLaunch(a.frame)||consumed.has(a))return null;
 const p=arrowPack.spawn(a.x,a.y,a.facing);if(!p)return null;
 consumed.add(a);
 return arrowOwn(arrowPack,{...p,frame:1,facing:a.facing,phase:"flight",hp:50,hpMax:50,hitTimes:1,vecX:15*a.facing});
}
export function spawnUryuuSecondArrow(jPack,arrowPack,a){
 if(!isOriginalUryuuSecondJ(jPack)||!isOriginalUryuuSecondArrow(arrowPack)||!live.has(a)||a.actionLabel!=="砍2"||!a.fire||!jPack.isArrowLaunch(a.frame)||consumed.has(a))return null;
 const p=arrowPack.spawn(a.x,a.y,a.facing);if(!p)return null;
 consumed.add(a);
 return arrowOwn(arrowPack,{...p,kind:"k2",frame:1,facing:a.facing,phase:"flight",hp:100,hpMax:100,hitTimes:1,vecX:15*a.facing});
}
export function spawnUryuuThirdArrows(jPack,arrowPack,a){
 if(!isOriginalUryuuThirdJ(jPack)||!isOriginalUryuuArrow(arrowPack)||!live.has(a)||a.actionLabel!=="砍3"||!a.fire||a.frame!==214||consumed.has(a))return [];
 const specs=[["k3",15,5],["k31",18,2],["k32",12,8]],made=specs.map(([kind,sx,sy])=>{
  const p=jPack.arrowSeed(kind+"atm",a.x,a.y,a.facing);if(!p)return null;
  return arrowOwn(arrowPack,{...p,kind,hold:30,frame:1,facing:a.facing,phase:"flight",hp:50,hpMax:50,hitTimes:1,vecX:sx*a.facing,vecY:sy});
 });
 if(made.some(v=>!v))return [];
 consumed.add(a);return made;
}
export function spawnUryuuGroundArrow(jPack,arrowPack,a){
 if(!isOriginalUryuuGroundArrow(arrowPack)||consumed.has(a))return null;
 const p=groundUryuuArrowSeed(jPack,a);if(!p)return null;consumed.add(a);
 return arrowOwn(arrowPack,{...p,kind:"zh1",hold:60,frame:1,facing:a.facing,phase:"flight",hp:100,hpMax:100,hitTimes:1,vecX:30*a.facing});
}
export function spawnUryuuAirArrow(root,pack,a){
 const skill=isOriginalUryuuAirU(root);
 if(!(skill?isOriginalUryuuGroundArrow(pack):isOriginalUryuuAirJ(root)&&isOriginalUryuuArrow(pack))||consumed.has(a))return null;
 const p=uryuuAirArrowSeed(root,a);if(!p)return null;consumed.add(a);
 return arrowOwn(pack,{...p,kind:skill?"tz":"tk",sourceFrame:a.frame,hold:skill?60:30,frame:1,facing:a.facing,phase:"flight",hp:100,hpMax:100,hitTimes:1,vecX:(skill?20:15)*a.facing,vecY:skill?10:13});
}
export function stepUryuuFirstArrow(pack,a,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!legalArrow(pack)||arrows.get(a)!==pack)throw new TypeError("Live original Uryuu arrow required");
 if(!worldRan)return a;
 if(stage&&![stage.left,stage.right,stage.bottom,stage.playerBottom].every(Number.isFinite))throw new TypeError("Invalid source map");
 let v={...a,floorEvent:false};
 if(v.phase==="flight"){
  v.x+=v.vecX*speedPlus;v.y+=(v.vecY??0)*speedPlus;v.hold--;
  if(v.hold<=0)return null; // Neither #72 nor #99 has a timeout label.
  if(stage&&v.y>stage.playerBottom)v={...v,phase:"hit",frame:5,hitTimes:0,floorEvent:true};
  else if(stage&&(v.x>stage.right+20||v.x<stage.left-20||v.y>stage.bottom+20))return null;
 }
 if(animation){
  v.frame++;
  if(v.frame===4)v.frame=1; // source "loop" jumps to F1
  if(v.frame===9)return null; // Bullet removes at totalFrames-1
 }
 return arrowOwn(pack,v);
}
export function sampleUryuuFirstArrow(pack,a,target,{animationTick,opposingPair}={}){
 if(!legalArrow(pack)||arrows.get(a)!==pack||a.phase!=="flight"||animationTick!==true||opposingPair!==true||
    !target||target.width<=0||target.height<=0||![target.x,target.y,target.width,target.height].every(Number.isFinite))return null;
 const b=a.bounds?{x:a.x+(a.facing===1?a.bounds[0]:-a.bounds[0]-a.bounds[2]),y:a.y+a.bounds[1],width:a.bounds[2],height:a.bounds[3]}:pack.bulletArea(a.x,a.y,a.facing);if(!b)return null;
 const rect=stockSecondJIntersection({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height},
   {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 const second=isOriginalUryuuSecondArrow(pack),third=thirdHitVO[a.kind],ground=isOriginalUryuuGroundArrow(pack),air=a.kind==="tk"?airJVO:a.kind==="tz"?airUVO:null;
 return rect?Object.freeze({sourceFrame:air?a.sourceFrame:ground?336:third?214:second?180:149,hitVO:air??(ground?groundUHitVO:third??(second?secondHitVO:hitVO)),rect,arrow:arrowOwn(pack,{...a,phase:"hit",frame:5,hitTimes:0})}):null;
}


// Bullet.beHit uses the other projectile's hpMax rather than HitVO.power.
// #72's hit fade retains its body; subsequent active projectile contacts can
// reduce its HP again but must not restart its existing hit animation.
export function hitUryuuFirstArrowByDownShot(pack,arrow){
 if(!isOriginalUryuuArrow(pack)||arrows.get(arrow)!==pack)return null;
 const hp=arrow.hp-200,first=hp<=0&&arrow.phase==="flight";
 return arrowOwn(pack,{...arrow,hp,...(first?{phase:"hit",frame:5}: {})});
}
export const isOwnedUryuuFirstArrow=(pack,arrow)=>isOriginalUryuuArrow(pack)&&arrows.get(arrow)===pack;

export const hasUryuuSuperLandGrant=s=>live.has(s)&&s.actionLabel==="砍32"&&s.frame>=230&&s.frame<=241&&!s.inAir;
export const hasUryuuDownJGrant=s=>live.has(s)&&s.actionLabel==="砍2"&&s.frame>=185&&s.frame<=192;
export const hasUryuuUpUGrant=s=>live.has(s)&&(s.actionLabel==="砍2"&&s.frame>=185&&s.frame<=192||s.actionLabel==="砍32"&&s.frame>=230&&s.frame<=241&&!s.inAir);

export const hasUryuuGroundUGrant=s=>live.has(s)&&(s.actionLabel==="砍1"&&s.frame>=155&&s.frame<=160||s.actionLabel==="砍2"&&s.frame>=185&&s.frame<=192);

export const hasUryuuThirdAirSkillGrant=s=>live.has(s)&&s.actionLabel==="砍3"&&s.frame>=217&&s.frame<=223&&s.inAir;
