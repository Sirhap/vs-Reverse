// Original #387 F144–167 and F171–193; F149 #72 and F180 #99 detach.
// This is not a melee marker. Bullet render/hit/animation follow Bullet.as.
import {isOriginalUryuuFirstJ,isOriginalUryuuArrow,isOriginalUryuuSecondJ,isOriginalUryuuSecondArrow} from "./original-stock-uryuu.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const live=new WeakSet(),arrows=new WeakMap(),consumed=new WeakSet();
const own=(set,v)=>{set.add(v);return Object.freeze(v);};
const arrowOwn=(pack,v)=>{arrows.set(v,pack);return Object.freeze(v);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:4,hitx:4,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const secondHitVO=Object.freeze({...hitVO,id:"k2",power:40,hitx:6,hurtTime:700});
const legalArrow=p=>isOriginalUryuuArrow(p)||isOriginalUryuuSecondArrow(p);
export function enterUryuuFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="uryuu"||a.actorSymbol!=null&&a.actorSymbol!==387||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own(live,{id:a.id,actorSymbol:387,x:a.x,y:a.y,facing:a.facing,frame:144,pose:"attack",actionState:10,actionLabel:"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null,fire:false});
}
export function stepUryuuFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input={},chainPack=null,speedPlus=.5}={}){
 if(!live.has(a))throw new TypeError("Live original Uryuu J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<0)throw new TypeError("Invalid source stage position");
 const x=constrainedX+a.vecX*speedPlus,vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5);
 if(a.actionLabel==="砍1"&&a.frame>=155&&a.frame<=160&&isOriginalUryuuSecondJ(chainPack)&&input.attack===true&&
   !["up","down","jump","super"].some(k=>input[k]))
  return own(live,{...a,x,frame:171,actionLabel:"砍2",actionState:10,vecX:15*a.facing,dampingX:1.5,soundFrame:null,fire:false});
 const frame=a.frame+Number(animation),second=a.actionLabel==="砍2",launch=second?180:149;
 if(frame===(second?193:167))return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,fire:false});
 return own(live,{...a,x,vecX,frame,soundFrame:animation&&(frame===launch||second&&frame===173)?frame:null,fire:animation&&frame===launch,actionState:!second&&frame>=161?40:10});
}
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
export function stepUryuuFirstArrow(pack,a,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!legalArrow(pack)||arrows.get(a)!==pack)throw new TypeError("Live original Uryuu arrow required");
 if(!worldRan)return a;
 if(stage&&![stage.left,stage.right,stage.bottom,stage.playerBottom].every(Number.isFinite))throw new TypeError("Invalid source map");
 let v={...a};
 if(v.phase==="flight"){
  v.x+=v.vecX*speedPlus;v.hold--;
  if(v.hold<=0)return null; // Neither #72 nor #99 has a timeout label.
  if(stage&&v.y>stage.playerBottom)v={...v,phase:"hit",frame:5,hitTimes:0};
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
 const b=pack.bulletArea(a.x,a.y,a.facing);if(!b)return null;
 const rect=stockSecondJIntersection({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height},
   {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 const second=isOriginalUryuuSecondArrow(pack);
 return rect?Object.freeze({sourceFrame:second?180:149,hitVO:second?secondHitVO:hitVO,rect,arrow:arrowOwn(pack,{...a,phase:"hit",frame:5,hitTimes:0})}):null;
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
