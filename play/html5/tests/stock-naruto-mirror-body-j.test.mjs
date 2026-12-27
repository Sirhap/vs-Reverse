import test from "node:test";
import assert from "node:assert/strict";
import {resolveStockNarutoMirrorBodyJ as resolve} from "../core/stock-naruto-mirror-body-j.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const a={slot:"p1",fighterId:"naruto",actorSymbol:737,alive:true,grounded:true,frame:132,cachedBodyFrame:132,active:"attack",actionLabel:"砍1",actionState:10,powerRate:1,x:35,y:570,facing:1};
const b={...a,slot:"p2",frame:14,cachedBodyFrame:14,active:"move",pose:"walk",actionLabel:"走",actionState:0,canBeHit:true,hitGap:0,defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:62,facing:-1};
test("authored #737 walk and warm hurt expose different bodies to the opposite Naruto's first J",()=>{
 for(const direction of [1,-1])for(const frame of [132,133]){
   const x={...a,frame,cachedBodyFrame:frame,facing:direction,x:50},v={...b,x:50+direction*30,facing:-direction};
   const walk=resolve(x,v),hurt=resolve(x,{...v,active:"hurt",frame:1038,cachedBodyFrame:1038,actionLabel:"被打",actionState:21});
   assert.equal(walk.hpAfter,980);assert.equal(hurt.hpAfter,980);assert.equal(walk.hurtVelocity.x,2*direction);assert.notDeepEqual(walk.hitRect,hurt.hitRect);
 }
});
test("no target-body substitution for cold, invulnerable, same-seat, noninteger or unknown poses",()=>{
 for(const change of [{slot:"p1"},{frame:14.2,cachedBodyFrame:14.2},{cachedBodyFrame:null},{frame:24,cachedBodyFrame:24},
  {actionState:10},{hitGap:1},{inAir:true},{alive:1},{grounded:1},{allowLoseHP:false},{defending:true},{hp:0},{x:900},{fighterId:"naruto_yw"},
  {active:"hurt",frame:1033,cachedBodyFrame:1033,actionLabel:"被打",actionState:21}])assert.equal(resolve(a,{...b,...change}),null);
 assert.equal(resolve({...a,frame:134,cachedBodyFrame:134},b),null);
 const hit=readStockFirstJFrame("naruto",132).attack,body=readStockFirstJFrame("naruto",1).body;
 const edge=a.x+hit.x+hit.width+body.x+body.width;
 assert.equal(resolve(a,{...b,x:edge}),null);assert(resolve(a,{...b,x:edge-.001}));
});
