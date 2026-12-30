// Detached #198 and #268. The original caches the first frame's complete bounds,
// including hitmc, then animates independently of the fighter.
import {isOriginalDidalaGroundU} from "./original-stock-didala.mjs";
import {didalaBombSymbol} from "./stock-didala-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";

const owner=new WeakMap();
const horizontal=Object.freeze({id:"zh1",power:100,hitType:7,hitx:8,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const rising=Object.freeze({...horizontal,id:"zh3",power:140,hity:-8});
function own(pack,shot){
 owner.set(shot,pack);
 return Object.freeze(shot);
}
function explode(pack,shot){
 return own(pack,{...shot,frame:5,exploding:true,playSound:true});
}

export function stepDidalaBombs(pack,prior,actor,{animation,stage,speedPlus=.5}){
 if(!isOriginalDidalaGroundU(pack))throw TypeError("Missing original Didala bombs");
 const shots=[];
 for(const old of prior.didalaShots??[]){
  if(owner.get(old)!==pack)throw TypeError("Unexpected Didala bomb");
  const frame=old.frame+Number(animation);
  if(old.exploding){
   if(frame<16)shots.push(own(pack,{...old,frame,playSound:false}));
   continue;
  }
  const x=old.x+old.vx*speedPlus,y=old.y+old.vy*speedPlus;
  const ttl=old.ttl-1;
  if(ttl<=0)continue;
  // Bullet.as doubles the authored y.add (0.1) before applying speedPlus.
  const q={...old,x,y,ttl,frame:frame===4?1:frame,vy:old.symbol===268?old.vy:Math.min(10,old.vy+.2*speedPlus)};
  if(y>stage.playerBottom)shots.push(explode(pack,q));
  else if(x>=stage.left-20&&x<=stage.right+20&&y<=stage.bottom+20)shots.push(own(pack,q));
 }
 const symbol=didalaBombSymbol(actor.candidateJ);
 if(symbol&&actor.active==="candidate-j"&&actor.frame!==prior.frame){
  const facing=actor.facing,seed=pack.shotSeed(symbol,actor.x,actor.y,facing);
  shots.push(own(pack,{...seed,facing,sourceFrame:actor.frame,vx:(symbol===268?15:20)*facing,vy:symbol===268?-15:0,ttl:120,frame:1,exploding:false,playSound:false}));
 }
 return Object.freeze(shots);
}

export function collideDidalaBomb(pack,q,target,body){
 if(owner.get(q)!==pack||!isOriginalDidalaGroundU(pack)||q.exploding||
    target.slot!=="p1"||target.id!=="ichigo"||!target.alive||target.hitGap>0||
    target.canBeHit===false||target.isAllowBeHit===false||target.cachedBodyFrame!==target.frame)return null;
 const [dx,dy,width,height]=q.bounds;
 const rect=intersectStockBodies({x:q.x+(q.facing===1?dx:-dx-width),y:q.y+dy,width,height},body);
 if(!rect)return null;
 return {shot:explode(pack,q),contact:{hitVO:q.symbol===268?rising:horizontal,rect,sourceFrame:q.sourceFrame,detachedSymbol:q.symbol}};
}
