import test from 'node:test';import assert from 'node:assert/strict';
import {enterIchigoDownU,advanceIchigoDownU,readIchigoDownUChecker,readIchigoDownUContactChecker,readIchigoDownUAttack,resolveIchigoDownUHit,beginIchigoDownUAirHurt} from '../core/stock-ichigo-down-u.mjs';
const a={id:'ichigo',fighterId:'ichigo',slot:'p1',actorSymbol:642,active:'move',pose:'idle',frame:1,actionLabel:'站立',actionState:0,x:250,y:570,facing:1,grounded:true,alive:true,powerRate:1,qi:50,vecX:0,vecY:0};
const b={id:'naruto',fighterId:'naruto',slot:'p2',actorSymbol:737,active:'move',pose:'idle',frame:1,cachedBodyFrame:1,actionLabel:'站立',actionState:0,x:300,y:570,facing:-1,grounded:true,alive:true,canBeHit:true,allowLoseHP:true,hitGap:0,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,energy:100};
test('F306 source admission and grant, F308 raw18 start; natural F320 braking and original PCM, 323 shadow stop',()=>{
 const press={down:true,skill:true},enabled={enabled:true};assert(!enterIchigoDownU(a,{skill:true},enabled));assert(!enterIchigoDownU({...a,frame:15,pose:'walk'},press,enabled));assert(!enterIchigoDownU(a,press,{enabled:false}));
 for(const [frame,label] of [[152,'砍2'],[173,'砍3']])assert(enterIchigoDownU({...a,active:'attack',frame,actionLabel:label,actionState:10,actionGrants:{zhao2:'招2'}},press,enabled));
 let n=enterIchigoDownU(a,press,enabled),launch=false,cues=[];while(n.frame!==1){if(n.downULaunch){assert.deepEqual([n.frame,n.vecX,n.downUChecker,n.downUShadow],[308,18,true,true]);launch=true;}
  if(n.frame===320)assert.deepEqual([n.dampingX,n.actionLabel,n.downUChecker],[3.6,'招21',false]);if(n.downUCue)cues.push([n.frame,n.downUCue]);if(n.frame===323)assert(!n.downUShadow);n=advanceIchigoDownU(n,{animation:true,target:{...b,x:600}});}
 assert(launch);assert.deepEqual(cues,[[320,290]]);assert.equal(n.qi,60);
});
test('checker has strict original marker from F308–318, warm target/cross no damage; trigger stops old vector before actual F321',()=>{
 assert(!readIchigoDownUChecker(307));assert(!readIchigoDownUChecker(319));assert(!readIchigoDownUAttack(320));assert(!readIchigoDownUAttack(324));
 const active={...a,active:'ichigo-down-u',frame:310,cachedBodyFrame:310,downUChecker:true,downUShadow:true,actionLabel:'招2',actionState:11,vecX:18,dampingX:0};
 assert(readIchigoDownUContactChecker(active,b));assert(!readIchigoDownUContactChecker(active,{...b,x:430}));assert(!readIchigoDownUContactChecker(active,{...b,cachedBodyFrame:null}));
 const n=advanceIchigoDownU(active,{target:b,animation:false});assert.deepEqual([n.frame,n.vecX,n.downUTriggered,n.downUChecker,n.downUShadow,n.downUCue],[320,0,true,false,false,290]);assert(!resolveIchigoDownUHit({...n,cachedBodyFrame:320},b));
 const after=advanceIchigoDownU(n,{target:b,animation:true});const h=resolveIchigoDownUHit(after,b);assert.deepEqual([h.id,h.hitType,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],['zh2',6,920,8,-9]);
 const air=resolveIchigoDownUHit(after,{...b,active:"ichigo-j3-hurt",frame:1037,cachedBodyFrame:1037,actionLabel:"被打",actionState:21,grounded:false,inAir:true,y:520});assert(air);assert.equal(air.hurtVelocity.y,-6);assert(!resolveIchigoDownUHit(after,{...b,hitGap:1}));assert(!resolveIchigoDownUHit(after,{...b,x:450}));
 const hurt=beginIchigoDownUAirHurt(b,h);assert.deepEqual([hurt.actionState,hurt.hurtHold,hurt.hp,hurt.isAlive],[21,21,920,true]);
});
