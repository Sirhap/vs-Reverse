// Ordinary #548 Mode20 source 砍技1: use the existing signed S+J clock.
// Only the actual sampled stationary original grant opens this lane.
import {enterSasukeDownJ,stepSasukeDownJ,readSasukeDownJGeometry,readSasukeDownJHit} from "./stock-sasuke-down-j.mjs";
import {isOriginalSasukeDownJ} from "./original-stock-sasuke-down-j.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {takeArcadeSasukeDownJGrant} from "./stock-arcade-candidate-ai.mjs";
const owners=new WeakMap(),contacts=new WeakMap(),f=Object.freeze;
export function ownsArcadeSasukeDownJ(a,m){
 const r=owners.get(a?.sasukeDownJ);
 return !!r&&r.mission===m&&a.id==="sasuke"&&a.actorSymbol===548&&a.slot==="p2"&&a.active==="sasuke-down-j"&&r.current(a.frame,a.facing);
}
export function openArcadeSasukeDownJ({resources,receipts,mission,entry,attacker:a,target,command,enabled}={}){
 const pack=entry?.arcadeSasukeDownJ,valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&
   isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sasuke"&&mission.aiLevel===1&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&isVerifiedOriginalMode40MuyecunPack(resources.map)&&isOriginalSasukeDownJ(pack);
 if(!valid()||enabled!==true||command?.action!=="skill1"||!takeArcadeSasukeDownJGrant(a,target,command,mission,resources.map))return null;
 let s=enterSasukeDownJ(pack,a,{attack:true,down:true},{enabled,alive:true,grounded:true}),animation=false,spent=false;
 if(!s)return null;
 const live=()=>owners.has(lane)&&valid();
 const lane=f({
   read:()=>s,
   body(){return live()?readSasukeDownJGeometry(pack,s)?.body:null;},
   step(position,t,constrainedX){if(!live()||!ownsArcadeSasukeDownJ(position,mission)||!Number.isFinite(constrainedX))return null;
     animation=t.animation;s=stepSasukeDownJ(pack,s,{animation,constrainedX});return s;},
   contact(owner,v,body){
     if(!live()||spent||!animation||!ownsArcadeSasukeDownJ(owner,mission)||owner.cachedBodyFrame!==s.frame||!body||
       v?.slot!=="p1"||v.id!=="ichigo"||v.actorSymbol!==642||!v.alive||v.hitGap!==0||v.isAllowBeHit!==true||v.cachedBodyFrame!==v.frame)return null;
     const dx=owner.x-s.x,dy=owner.y-s.y,h=readSasukeDownJHit(pack,s,{left:body.x-dx,right:body.x+body.width-dx,top:body.y-dy,bottom:body.y+body.height-dy});
     if(!h)return null;
     const vo=h.hitVO;
     if(s.frame!==279||owner.actionState!==11||owner.steel!==true||!s.steelBody||owner.vecX!==s.vecX||
       ![owner,v].every(a=>a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&a.isTouchSide===false&&a.y===resources.map.stage.playerBottom)||
       v.active!=="move"||v.pose!=="idle"||v.actionState!==0||v.frame!==1||v.vecX!==0||v.vecY!==0||
       v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.allowLoseHP===false||
       !(v.hp>vo.power)||owner.facing!==-v.facing||Math.sign(v.x-owner.x)!==owner.facing)
       return f({boundary:"sasuke-down-j-contact-boundary",frame:s.frame,hitVO:vo});
     const hit=f({kind:"hit",sourceAction:"sasuke-down-j",id:vo.id,attacker:"p2",target:"p1",frame:s.frame,window:279,
       power:vo.power,hitVO:vo,hpBefore:v.hp,hpAfter:v.hp-vo.power,hitType:vo.hitType,wall:false,recoil:null,
       rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hurtVelocity:f({x:vo.hitx*s.facing,y:0})});
     contacts.set(hit,{mission,entry,owner,v,claim:()=>{if(!live()||spent||s.frame!==hit.frame)return false;spent=true;return true;}});
     return hit;
   },retire(){owners.delete(lane);}
 });
 owners.set(lane,{mission,current:(frame,face)=>live()&&s.frame===frame&&s.facing===face&&s.pose==="attack"});
 return lane;
}

export function claimArcadeSasukeDownJHit(hit,mission,entry,victim,owner){
 const r=contacts.get(hit);
 if(!r||r.mission!==mission||r.entry!==entry||r.owner!==owner||r.v!==victim||!r.claim())return false;
 contacts.delete(hit);return true;
}
