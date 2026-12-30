// #524 跳砍 and 跳招. F87 attempts a 跳砍2 grant, but no such label exists on the root.
import {isOriginalDidalaAirJ,isOriginalDidalaAirU} from "./original-stock-didala.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";

const clocks=new WeakMap();
const hitVO=Object.freeze({id:"tk",power:40,hitType:2,hitx:0,hity:12,hurtTime:350,hurtType:0,isBreakDef:false});
export const didalaAirPack=(entry,a)=>a.didalaAir?.phase==="air-u"?entry.didalaAirU:entry.didalaAirJ;
export const firesDidalaAirBomb=(pack,s)=>clocks.get(s)===pack&&isOriginalDidalaAirU(pack)&&s.frame===99;
export function stepDidalaAir(entry,a,input,{stage,camera,speedPlus=.5,animation,actionEnabled,tick}){
 const pack=didalaAirPack(entry,a);
 if(!isOriginalDidalaAirJ(entry.didalaAirJ)||!isOriginalDidalaAirU(entry.didalaAirU)||a.id!=="didala"||a.slot!=="p2"||!a.alive)return null;
 const old=a.active==="didala-air"?a.didalaAir:null;
 const jump=old??a.move?.jumpState;
 if(old){
  if(clocks.get(old)!==pack||old.frame!==a.frame)throw TypeError("Invalid Didala air clock");
 }else if(a.active!=="move"||a.didalaAirSpent||!a.inAir||a.grounded||jump?.fighter!=="didala"||
    !["rise","midair","descent","fall"].includes(jump.phase)||(!input.attack&&!input.skill)||input.jump||actionEnabled===false)return null;
 const n=stepStockJumpPhysics({...jump,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 if(!old&&!n.inAir)return null;
 const skill=old?old.phase==="air-j"&&old.frame>=87&&input.skill&&actionEnabled!==false:input.skill&&!input.attack;
 if(skill){
  Object.assign(n,{phase:"air-u",frame:97,actionLabel:"跳招",actionState:11,pose:"attack",vecX:0,vecY:-2,
   dampingX:0,dampingY:.08,jumpTimes:0,jumping:false,falling:false,horizontalAirGrant:false});
 }else if(!old){
  Object.assign(n,{phase:"air-j",frame:80,actionLabel:"跳砍",actionState:10,pose:"attack",vecX:0,vecY:0,
   dampingX:0,dampingY:3,jumpTimes:0,jumping:false,falling:false,horizontalAirGrant:false});
 }
 if(n.phase==="air-j"&&actionEnabled!==false)n.x+=(Number(input.right===true)-Number(input.left===true))*10*speedPlus;
 if(animation)n.frame++;
 if(n.frame===92||n.frame===116){
  const move=resumeJumpFromAction(a.move,n,tick,{fromFrame:n.frame,jumpTimes:0,event:"didala-air-end",deferLanding:true});
  return {...a,...move.actor,move,active:"move",actionState:0,actionLabel:"落",grounded:!n.inAir,cachedBodyFrame:null,didalaAir:null};
 }
 n.soundFrame=animation&&(n.frame===82||n.frame===99)?n.frame:null;
 clocks.set(n,skill?entry.didalaAirU:pack);
 return {...a,...n,didalaAir:Object.freeze(n),didalaAirSpent:true,active:"didala-air",
  grounded:!n.inAir,cachedBodyFrame:animation?n.frame:a.cachedBodyFrame};
}

export function sampleDidalaAir(pack,a,target){
 if(!isOriginalDidalaAirJ(pack)||clocks.get(a.didalaAir)!==pack||
    a.frame!==a.didalaAir.frame||a.cachedBodyFrame!==a.frame)return null;
 const rect=intersectStockBodies(pack.attackArea(a.frame,a.x,a.y,a.facing),target);
 return rect?{hitVO,rect}:null;
}
