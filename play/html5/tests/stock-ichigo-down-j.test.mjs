import test from 'node:test';import assert from 'node:assert/strict';
import {enterIchigoDownJ,advanceIchigoDownJ,readIchigoDownJAttack,resolveIchigoDownJHit,resolveIchigoDownJCounter} from '../core/stock-ichigo-down-j.mjs';
import {beginStockNarutoIchigoDownJFly} from '../core/stock-naruto-ground-u-fly.mjs';
const p={id:'ichigo',fighterId:'ichigo',slot:'p1',actorSymbol:642,frame:1,actionLabel:'站立',actionState:0,active:'move',pose:'idle',x:250,y:570,facing:1,grounded:true,alive:true,hp:1000,hpMax:1000,defenseRate:1,flatDefense:0,energy:100,hitGap:0,canBeHit:true,allowLoseHP:true,qi:50,powerRate:1};
const n={id:'naruto',fighterId:'naruto',slot:'p2',actorSymbol:737,frame:1,cachedBodyFrame:1,actionLabel:'站立',actionState:0,active:'move',x:300,y:570,facing:-1,grounded:true,alive:true,hp:1000,hpMax:1000,hitGap:0,canBeHit:true,allowLoseHP:true,energy:100,defenseRate:1,flatDefense:0,powerRate:1};
test('Source #642 砍技1 neutral/J3 grant, steel 190–198, original two cues and end state40',()=>{
 const mode={enabled:true},press={attack:true,down:true};assert(!enterIchigoDownJ(p,{attack:true},mode));assert(!enterIchigoDownJ(p,press,{enabled:false}));
 const chain={...p,active:'attack',frame:173,actionLabel:'砍3',actionState:10,actionGrants:{skill1:'砍技1'}};assert(enterIchigoDownJ(chain,press,mode));assert(!enterIchigoDownJ({...chain,frame:172},press,mode));
 let a=enterIchigoDownJ(p,press,mode),cues=[];while(a.frame!==1){if(a.downJCue)cues.push([a.frame,a.downJCue]);if(a.frame>=190&&a.frame<=198)assert(a.steelBody);else assert(!a.steelBody);if(a.frame===200)assert(a.downJShake);if(a.frame===212)assert.equal(a.actionState,40);a=advanceIchigoDownJ(a,{animation:true});}assert.deepEqual(cues,[[195,84],[196,172]]);assert.equal(a.qi,60);
});
test('source small and wide marker windows, exact target geometry, ordinary living fly and guard cost',()=>{
 assert(!readIchigoDownJAttack(196));assert(!readIchigoDownJAttack(199));assert(!readIchigoDownJAttack(203));assert.equal(readIchigoDownJAttack(197),readIchigoDownJAttack(198));assert.equal(readIchigoDownJAttack(201),readIchigoDownJAttack(202));
 const a={...p,active:'ichigo-down-j',actionLabel:'砍技1',actionState:11,frame:197,cachedBodyFrame:197};assert(!resolveIchigoDownJHit(a,n));
 let b={...n,x:270,hp:60};const close=resolveIchigoDownJHit(a,b);assert(close);assert.equal(close.hpAfter,0);assert.deepEqual(close.hurtVelocity,{x:8,y:0});const fly=beginStockNarutoIchigoDownJFly(b,close);assert.equal(fly.state.actionState,22);assert.equal(fly.state.alive,true);assert(!beginStockNarutoIchigoDownJFly(b,close));
 const wide={...a,frame:201,cachedBodyFrame:201};assert(resolveIchigoDownJHit(wide,n));assert(!resolveIchigoDownJHit(wide,{...n,x:380}));assert(!resolveIchigoDownJHit(wide,{...n,hitGap:1}));
 b={...n,active:'guard',actionLabel:'防御',actionState:20,frame:1018,cachedBodyFrame:1018,defenseType:1,defenseActive:true};const guard=resolveIchigoDownJHit(wide,b);assert.deepEqual([guard.kind,guard.hpAfter,guard.energyAfter,guard.hitGap,guard.holdAnimation],['block',996,10,8,10]);const broken=resolveIchigoDownJHit(wide,{...b,energy:89});assert.deepEqual([broken.kind,broken.hpAfter,broken.energyAfter,broken.hitGap,broken.holdAnimation],['break',988,0,10,42]);
 const rear=resolveIchigoDownJHit(wide,{...b,facing:1});assert.equal(rear.kind,'hit');
});
test('Naruto physical counter during source steel is reduced without interruption, outside is ordinary hit',()=>{
 const a={...n,x:274,frame:132,cachedBodyFrame:132,actionLabel:'砍1',actionState:10};
 const b={...p,active:'ichigo-down-j',actionLabel:'砍技1',actionState:11,frame:190,cachedBodyFrame:190,steelBody:true};
 const c=resolveIchigoDownJCounter(a,b);assert(c);assert.deepEqual([c.kind,c.hpAfter,c.energyAfter],['steel',987,92]);
 assert.equal(resolveIchigoDownJCounter(a,{...b,frame:199,cachedBodyFrame:199,steelBody:false}).kind,'hit');
});
