import test from "node:test";
import assert from "node:assert/strict";
import {readIchigoAirJAttack,resolveIchigoAirJHit,beginIchigoAirJHurt,enterIchigoAirJ,stepIchigoAirJ} from "../core/stock-ichigo-air-j.mjs";
import {createStockJump} from "../core/stock-jump.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const ctx={mode:40,ichigoAirJ:true,animation:false,actionEnabled:true,tick:5,stage:XIANSHI_STAGE,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
test("air J source window and mirrored collision strict boundary",()=>{
 const m=readIchigoAirJAttack(91);assert.deepEqual(readIchigoAirJAttack(92),m);for(const f of [87,90,93,98])assert.equal(readIchigoAirJAttack(f),null);
 assert.equal(m.x,1.05);assert.equal(m.y,-39.9);
 const a={fighterId:"ichigo",actorSymbol:642,active:"ichigo-air-j",actionState:10,alive:true,cachedBodyFrame:91,frame:91,powerRate:1,x:400,y:550,facing:1};
 const b={fighterId:"naruto",actorSymbol:737,active:"move",pose:"idle",grounded:true,alive:true,defending:false,steel:false,hurtOverride:false,canBeHit:true,hitGap:0,cachedBodyFrame:1,frame:1,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:430,y:570,facing:-1};
 const h=resolveIchigoAirJHit(a,b);assert.equal(h.hpAfter,970);assert.deepEqual(h.hurtVelocity,{x:2,y:6});
 assert.equal(resolveIchigoAirJHit(a,{...b,x:490}),null);assert.equal(resolveIchigoAirJHit(a,{...b,cachedBodyFrame:0}),null);
 assert.deepEqual(resolveIchigoAirJHit({...a,facing:-1},{...b,x:370,facing:1}).hurtVelocity,{x:-2,y:6});
 assert.equal(resolveIchigoAirJHit(a,{...b,hp:20}).hpAfter,0);
});
test("original AIR hit clears old vectors, grants horizontal, rejects spent budget and doesn't reset in air",()=>{
 const s=createStockJump("ichigo",{x:410,y:520,facing:1,inAir:true,phase:"rise",frame:59,vecY:-11,dampingY:.5,controllerOnFloor:false,jumping:true});
 const a={...s,id:"ichigo",slot:"p1",alive:true,active:"move",pose:"jump",move:{jumpState:s},grounded:false};
 assert.equal(enterIchigoAirJ({...a,airJSpent:true},{attack:true},ctx),null);
 assert.equal(enterIchigoAirJ(a,{attack:true},{...ctx,ichigoAirJ:false}),null);
 const n=enterIchigoAirJ(a,{attack:true,right:true},ctx);assert.equal(n.frame,87);assert.equal(n.x,413);assert.equal(n.y,514.5);
 assert.deepEqual([n.vecX,n.vecY,n.dampingX,n.dampingY,n.jumpTimes,n.airHitTimes],[0,0,0,0,0,0]);
 const next=stepIchigoAirJ(n,{left:true,jump:true},ctx);assert.equal(next.x,410);assert.equal(next.frame,87);assert(next.y>n.y);assert.equal(next.airJSpent,true);
});

test("air J only uses original Naruto warmed air frames and signed downward ordinary hurt",()=>{
 const a={fighterId:"ichigo",actorSymbol:642,active:"ichigo-air-j",actionState:10,alive:true,cachedBodyFrame:91,frame:91,powerRate:1,x:400,y:490,facing:1};
 const b={fighterId:"naruto",actorSymbol:737,active:"move",pose:"jump",grounded:false,inAir:true,alive:true,defending:false,steel:false,hurtOverride:false,canBeHit:true,hitGap:0,cachedBodyFrame:54,frame:54,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:435,y:490,facing:-1,gravity:2};
 const hit=resolveIchigoAirJHit(a,b);assert(hit.targetAirborne);assert.deepEqual(hit.hurtVelocity,{x:2,y:6});
 const hurt=beginIchigoAirJHurt(b,hit);assert.deepEqual([hurt.frame,hurt.actionState,hurt.hurtHold,hurt.hitGap,hurt.vecX,hurt.vecY,hurt.dampingX,hurt.dampingY],[1033,21,14,4,2,6,.1,.5]);
 assert.equal(beginIchigoAirJHurt(b,{...hit}),null);
 assert.equal(resolveIchigoAirJHit(a,{...b,frame:53,cachedBodyFrame:53}),null);
 assert.equal(resolveIchigoAirJHit(a,{...b,cachedBodyFrame:53}),null);
 assert.equal(resolveIchigoAirJHit(a,{...b,y:600}),null);
 assert.equal(resolveIchigoAirJHit(a,{...b,hitGap:1}),null);
});
test("original Type1 air J guard costs 6, chip 1.5 and low-stamina break 4.5",()=>{
 const a={fighterId:"ichigo",actorSymbol:642,active:"ichigo-air-j",actionState:10,alive:true,cachedBodyFrame:91,frame:91,powerRate:1,x:400,y:550,facing:1};
 const b={fighterId:"naruto",actorSymbol:737,active:"guard",pose:"guard",actionState:20,grounded:true,inAir:false,alive:true,defending:true,defenseType:1,defenseActive:true,energy:100,steel:false,hurtOverride:false,canBeHit:true,hitGap:0,cachedBodyFrame:1018,frame:1018,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:430,y:570,facing:-1};
 const h=resolveIchigoAirJHit(a,b);assert.deepEqual([h.kind,h.hpAfter,h.energyCost,h.energyAfter,h.holdAnimation,h.hitGap,h.guardFx.symbolId,h.guardFx.soundId],["block",998.5,6,94,5,4,571,14]);
 const b2=resolveIchigoAirJHit(a,{...b,energy:5.99});assert.deepEqual([b2.kind,b2.hpAfter,b2.energyAfter,b2.holdAnimation,b2.vectorX,b2.breakFx.symbolId,b2.breakFx.freezeMs],["break",995.5,0,42,5,679,500]);
 assert.equal(resolveIchigoAirJHit(a,{...b,energy:6}).kind,"block");
 assert.equal(resolveIchigoAirJHit(a,{...b,defenseActive:false}).hpAfter,970);
 assert.equal(resolveIchigoAirJHit(a,{...b,facing:1}).hpAfter,970);
 assert.deepEqual(resolveIchigoAirJHit(a,{...b,isTouchSide:true}).wallRecoil,{x:-2.8,y:0,dampingX:.9});
});
test("positive air J hity drops a grounded upper-platform victim through the source threshold",()=>{
 const floor={xFrom:200,xTo:1400,y:315.05};
 const a={fighterId:"ichigo",actorSymbol:642,active:"ichigo-air-j",actionState:10,alive:true,cachedBodyFrame:91,frame:91,powerRate:1,x:400,y:295,facing:1};
 const b={fighterId:"naruto",actorSymbol:737,active:"move",pose:"idle",grounded:true,inAir:false,alive:true,defending:false,steel:false,hurtOverride:false,canBeHit:true,hitGap:0,cachedBodyFrame:1,frame:1,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:430,y:315.05,facing:-1,gravity:4,platformContact:floor};
 const h=resolveIchigoAirJHit(a,b);assert(h.targetPlatform);assert(!h.targetAirborne);
 const next=beginIchigoAirJHurt(b,h);assert.equal(next.vecY,6);assert.equal(next.platformContact,floor);assert.equal(beginIchigoAirJHurt({...b,platformContact:null},h),null);
});
test("grounded wall air J uses signed positive hurt and the source secondary owner recoil",()=>{
 const a={fighterId:"ichigo",actorSymbol:642,active:"ichigo-air-j",actionState:10,alive:true,cachedBodyFrame:91,frame:91,powerRate:1,x:2005,y:534,facing:1};
 const b={fighterId:"naruto",actorSymbol:737,active:"move",pose:"idle",grounded:true,inAir:false,alive:true,defending:false,steel:false,hurtOverride:false,canBeHit:true,hitGap:0,cachedBodyFrame:1,frame:1,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,x:2037,y:554,facing:-1,isTouchSide:true};
 const h=resolveIchigoAirJHit(a,b);assert.deepEqual(h.wallRecoil,{x:-2.8,y:0,dampingX:.9});assert.equal(h.targetPlatform,false);
 assert.deepEqual([beginIchigoAirJHurt(b,h).vecY,beginIchigoAirJHurt(b,h).dampingY],[6,.5]);
 assert.equal(resolveIchigoAirJHit(a,{...b,isTouchSide:false}).wallRecoil,null);
 assert.deepEqual(resolveIchigoAirJHit({...a,x:32,facing:-1},{...b,x:0,facing:1}).wallRecoil,{x:2.8,y:0,dampingX:.9});
});
