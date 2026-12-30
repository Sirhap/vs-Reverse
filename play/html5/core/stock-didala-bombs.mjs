// #198 and #268 use complete bounds. #73 has its own main child for collision.
import {firesDidalaAirBomb} from "./stock-didala-air.mjs";
import {isOriginalDidalaGroundU,isOriginalDidalaAirU} from "./original-stock-didala.mjs";
import {didalaBombSymbol} from "./stock-didala-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";

const owner=new WeakMap();
const horizontal=Object.freeze({id:"zh1",power:100,hitType:7,hitx:8,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const rising=Object.freeze({...horizontal,id:"zh3",power:140,hity:-8});
const falling=Object.freeze({...horizontal,id:"tz",power:160,hitx:6});
const specs={
 73:{vx:0,vy:15,remove:18,hitVO:falling},
 198:{vx:20,vy:0,remove:16,hitVO:horizontal},
 268:{vx:15,vy:-15,remove:16,hitVO:rising}
};
export const didalaShotPack=(entry,symbol)=>symbol===73?entry.didalaAirU:entry.didalaGroundU;
function own(pack,shot){
 owner.set(shot,pack);
 return Object.freeze(shot);
}
function explode(pack,shot){
 return own(pack,{...shot,frame:5,exploding:true,playSound:true});
}

export function stepDidalaBombs(entry,prior,actor,{animation,stage,speedPlus=.5}){
 if(!isOriginalDidalaGroundU(entry.didalaGroundU)||!isOriginalDidalaAirU(entry.didalaAirU))throw TypeError("Missing original Didala bombs");
 const shots=[];
 for(const old of prior.didalaShots??[]){
  const pack=didalaShotPack(entry,old.symbol);
  if(owner.get(old)!==pack)throw TypeError("Unexpected Didala bomb");
  const frame=old.frame+Number(animation);
  if(old.exploding){
   if(frame<specs[old.symbol].remove)shots.push(own(pack,{...old,frame,playSound:false}));
   continue;
  }
  const x=old.x+old.vx*speedPlus,y=old.y+old.vy*speedPlus;
  const ttl=old.ttl-1;
  if(ttl<=0)continue;
  // Bullet.as doubles the authored y.add (0.1) before applying speedPlus.
  const q={...old,x,y,ttl,frame:frame===4?1:frame,vy:old.symbol===198?Math.min(10,old.vy+.2*speedPlus):old.vy};
  if(y>stage.playerBottom)shots.push(explode(pack,q));
  else if(x>=stage.left-20&&x<=stage.right+20&&y<=stage.bottom+20)shots.push(own(pack,q));
 }
 const symbol=actor.active==="didala-air"&&firesDidalaAirBomb(entry.didalaAirU,actor.didalaAir)?73:
  actor.active==="candidate-j"?didalaBombSymbol(actor.candidateJ):null;
 if(symbol&&actor.frame!==prior.frame){
  const pack=didalaShotPack(entry,symbol),spec=specs[symbol];
  const facing=actor.facing,seed=pack.shotSeed(symbol,actor.x,actor.y,facing);
  shots.push(own(pack,{...seed,facing,sourceFrame:actor.frame,vx:spec.vx*facing,vy:spec.vy,ttl:120,frame:1,exploding:false,playSound:false}));
 }
 return Object.freeze(shots);
}

export function collideDidalaBomb(entry,q,target,body){
 const pack=didalaShotPack(entry,q.symbol);
 if(!pack||owner.get(q)!==pack||q.exploding||
    target.slot!=="p1"||target.id!=="ichigo"||!target.alive||target.hitGap>0||
    target.canBeHit===false||target.isAllowBeHit===false||target.cachedBodyFrame!==target.frame)return null;
 const [dx,dy,width,height]=q.bounds;
 const rect=intersectStockBodies({x:q.x+(q.facing===1?dx:-dx-width),y:q.y+dy,width,height},body);
 if(!rect)return null;
 return {shot:explode(pack,q),contact:{hitVO:specs[q.symbol].hitVO,rect,sourceFrame:q.sourceFrame,detachedSymbol:q.symbol}};
}
