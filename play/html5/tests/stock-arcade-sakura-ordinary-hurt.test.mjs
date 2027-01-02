import test from "node:test";
import assert from "node:assert/strict";
import {beginStockSakuraOrdinaryHurt,stepStockSakuraOrdinaryHurt} from "../core/stock-arcade-sakura-ordinary-hurt.mjs";
const stage={left:0,right:1000,playerBottom:570,bottom:600,floors:[]};
const context={camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},animation:true,speedPlus:.5};
const base={id:"sakura",actorSymbol:629,slot:"p2",x:400,y:570,vecX:0,vecY:0,facing:-1,alive:true,hp:1000,grounded:true,inAir:false,isTouchBottom:true,frame:1,pose:"idle",energy:50,energyMax:100,energyCooldown:2,energyOverLoad:false,gravity:4};
test("source ordinary positive hity obeys real floor probe, gap, 14-frame hurt and stamina clock",()=>{
 const h=beginStockSakuraOrdinaryHurt(base,{hpAfter:970,vecX:2,vecY:6,hold:14,active:"ichigo-air-j-hurt"});
 assert.deepEqual([h.hp,h.frame,h.vecX,h.vecY,h.hitGap,h.hurtHold],[970,932,2,6,4,14]);
 assert.deepEqual([h.retainedGrant,h.retainedGrantFrame],["idle",1]);
 const walking=beginStockSakuraOrdinaryHurt({...base,pose:"walk",frame:15},{hpAfter:970,vecX:2,vecY:6,hold:14,active:"ichigo-air-j-hurt"});assert.deepEqual([walking.retainedGrant,walking.retainedGrantFrame],["walk",15]);
 let s=stepStockSakuraOrdinaryHurt(h,{...context,animation:false},stage);
 assert.deepEqual([s.y,s.vecY,s.hurtAge,s.energyCooldown],[573,5.5,0,2]);
 s=stepStockSakuraOrdinaryHurt(s,context,stage);
 assert.deepEqual([s.y,s.vecY,s.frame,s.hitGap,s.energyCooldown],[572.75,5,933,3,1]);
 for(let n=2;n<=14;n++){
   s=stepStockSakuraOrdinaryHurt(s,context,stage);assert.equal(s.hurtAge,n);assert.equal(s.hitGap,Math.max(4-n,0));
 }
 assert.equal(s.energy,74);assert.equal(s.frame,939);assert.equal(s.hp,970);assert.equal(s.y,570);
 s=stepStockSakuraOrdinaryHurt(s,context,stage);assert.equal(s.pose,"idle");assert.equal(s.sakuraOrdinaryResume,true);assert.equal(s.isAllowBeHit,false);
});


test("original W+J Type4 uses shared ordinary negative launch and 18-animation hold, not a heavy knockdown",()=>{
 let s=beginStockSakuraOrdinaryHurt(base,{hpAfter:940,vecX:1,vecY:-16,hold:18,active:"ichigo-up-j-hurt"});
 assert.deepEqual([s.hp,s.frame,s.vecX,s.vecY,s.hurtHold,s.hitGap],[940,932,1,-16,18,4]);
 const frames=new Set([932]);let after=0,min=s.y;
 for(let i=1;i<220&&s.active!=="move";i++){
   const old=s,animation=i%2===0;
   s=stepStockSakuraOrdinaryHurt(s,{...context,animation},stage);
   if(old.pose==="hurt"&&s.pose==="hurt"){after+=Number(animation);assert.equal(s.hurtAge,after);assert.equal(s.hitGap,Math.max(0,4-after));}
   frames.add(s.frame);min=Math.min(min,s.y);
 }
 assert.equal(after,18);assert(min<500);assert([932,939,63,68,73,1].every(f=>frames.has(f)),[...frames]);assert.equal(s.hp,940);assert(s.isAllowBeHit);
});
