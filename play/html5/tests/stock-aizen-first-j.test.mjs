import test from 'node:test';
import assert from 'node:assert/strict';
import {enterAizenFirstJ as enter,stepAizenFirstJ as step} from '../core/stock-aizen-first-j.mjs';
const base={id:'aizen',actorSymbol:638,pose:'idle',frame:1,x:100,y:570,vecX:0,vecY:0,facing:1};
const start=(a=base,input={attack:true})=>enter(a,input,{alive:true,grounded:true,fromWalk:true});
test('Aizen F178 raw quarter-unit movement/damping; F180 audio; no speed scaling',()=>{
 let a=start();assert.deepEqual([a.x,a.vecX,a.frame],[100,0,177]);
 a=step(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX],[178,100,.25,.01]);
 a=step(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[179,100.125,.24]);
 assert.equal(step(a,{animation:true,worldRan:false}),a);
 a=step(a,{animation:true});assert.equal(a.soundFrame,180);assert.equal(step(a).soundFrame,null);
 while(a.frame<191)a=step(a,{animation:true});assert.equal(a.actionState,40);
 while(a.frame!==1)a=step(a,{animation:true});
 assert.deepEqual([a.actionState,a.vecX,a.pose],[0,0,'idle']);
});
test('Aizen F185 only grants original J2; from walk F10–26 and opposite direction',()=>{
 let a=start({...base,pose:'walk',frame:26,vecX:-13,facing:-1});
 while(a.frame<185)a=step(a,{animation:true,input:{attack:true}});
 assert.equal(step(a,{input:{attack:true}}).frame,199);
 assert.equal(start({...base,pose:'walk',frame:27,vecX:13}),null);
 assert.equal(start({...base,actorSymbol:13}),null);assert.equal(start(base,{attack:true,up:true}),null);
});
