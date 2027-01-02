import test from "node:test";
import assert from "node:assert/strict";
import {beginStockSakuraJ3Hurt,stepStockSakuraJ3Hurt,ownsArcadeIchigoJ3Lift} from "../core/stock-arcade-ichigo-j3.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const victim={id:"sakura",actorSymbol:629,slot:"p2",alive:true,pose:"hurt",active:"hurt",actionState:21,actionLabel:"被打",frame:938,cachedBodyFrame:938,x:500,y:XIANSHI_STAGE.playerBottom,facing:-1,hp:910,qi:7.2,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hitGap:0,isAllowBeHit:true,gravity:4,retainedGrant:"idle",retainedGrantFrame:1};
const hit={sourceAction:"ichigo-j3",target:"sakura",attacker:"ichigo",hpBefore:910,hpAfter:840,power:70,wall:false,recoil:null,frame:167,pushX:7,hitVO:{id:"k3",hitType:6,power:70,hitx:7,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false}};
test("original ordinary Type6 lift has 21 animation callbacks, 4-frame eligibility gap, and ordinary source landing",()=>{
 for(const dir of [-1,1]){
 const a=beginStockSakuraJ3Hurt(victim,{...hit,pushX:dir*7});
 assert(a);assert.deepEqual([a.frame,a.hp,a.vecX,a.vecY,a.hurtHold,a.hitGap,a.isAllowBeHit],[932,840,dir*7,-13,21,4,false]);
 assert.equal(ownsArcadeIchigoJ3Lift(a,{}),false,"source-only state is not a signed Arcade receipt");
 let s=a,age=0,frames=new Set([932]),low=s.y;
 const t={camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},animation:false};
 for(let i=1;i<180&&s.active!=="move";i++){
   const animation=i%2===0;const old=s;s=stepStockSakuraJ3Hurt(s,{...t,animation},XIANSHI_STAGE);
   assert(s);if(old.active==="ichigo-j3-lift"&&s.active==="ichigo-j3-lift"&&s.pose==="hurt"){age+=Number(animation);assert.equal(s.hurtAge,age);assert.equal(s.hitGap,Math.max(0,4-age));assert.equal(s.isAllowBeHit,age>=4);}
   frames.add(s.frame);low=Math.min(low,s.y);
 }
 assert.equal(age,21);assert(low<a.y);assert.equal(s.active,"move");assert.equal(s.frame,1);
 assert([932,933,939,63,68,69,73,1].every(f=>frames.has(f)),[...frames]);
 }
 assert.equal(beginStockSakuraJ3Hurt(victim,{...hit,hpAfter:0}),null);
 assert.equal(beginStockSakuraJ3Hurt({...victim,inAir:true,grounded:false},hit),null);
 assert.equal(beginStockSakuraJ3Hurt(victim,{...hit,hitVO:{...hit.hitVO,hitType:5}}),null);
});

test("ordinary Sakura hurt keeps original animation stamina cooldown and overload recovery",()=>{
 let a=beginStockSakuraJ3Hurt({...victim,energy:28.7,energyMax:100,energyCooldown:2,energyOverLoad:true},hit);
 const t={camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}}};
 const step=animation=>a=stepStockSakuraJ3Hurt(a,{...t,animation},XIANSHI_STAGE);
 step(false);assert.equal(a.energyCooldown,2);assert.equal(a.energy,28.7);
 step(true);assert.equal(a.energyCooldown,1);assert.equal(a.energy,28.7);
 step(false);assert.equal(a.energyCooldown,1);
 step(true);assert.equal(a.energyCooldown,0);assert.equal(a.energy,28.7);
 step(true);assert(Math.abs(a.energy-29.3)<1e-9);assert(a.energyOverLoad);
 step(true);assert(Math.abs(a.energy-29.9)<1e-9);assert(a.energyOverLoad);
 step(true);assert(Math.abs(a.energy-30.5)<1e-9);assert.equal(a.energyOverLoad,false);
 step(false);assert(Math.abs(a.energy-30.5)<1e-9);
 step(true);assert(Math.abs(a.energy-32.5)<1e-9);
 let fall=false,land=false;
 for(let i=0;i<180&&a.active!=="move";i++){const old=a;step(i%2===0);fall||=a.frame===63;land||=a.frame===68;if(i%2===0&&old.energy<98)assert(Math.abs(a.energy-old.energy-2)<1e-9);else if(i%2!==0)assert.equal(a.energy,old.energy);}
 assert(fall&&land&&a.active==="move");
});
