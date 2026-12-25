import test from 'node:test';
import assert from 'node:assert/strict';
import {enterDidalaFirstJ as enter,stepDidalaFirstJ as step} from '../core/stock-didala-first-j.mjs';
const base={id:'didala',actorSymbol:524,x:200,y:570,vecX:0,vecY:0,facing:1,pose:'idle',frame:1},options={alive:true,grounded:true,fromWalk:true};
test('Didala F125 stationary J1, F128 voice, no invented endAct; F136 idle',()=>{
 let a=enter(base,{attack:true},options);assert.equal(a.frame,125);
 while(a.frame<128)a=step(a,{animation:true});
 assert.equal(a.soundFrame,128);assert.equal(step(a,{animation:true,worldRan:false}),a);assert.equal(step(a).soundFrame,null);
 while(a.frame<135){a=step(a,{animation:true});assert.deepEqual([a.x,a.vecX,a.actionState],[200,0,10]);}
 a=step(a,{animation:true});assert.deepEqual([a.pose,a.frame,a.actionState],['idle',1,0]);
});
test('Didala F130 grants J2, not before; exact source identity and walking range',()=>{
 let a=enter({...base,pose:'walk',frame:26,vecX:-10,facing:-1},{attack:true},options);
 while(a.frame<130)a=step(a,{animation:true,input:{attack:true}});assert.equal(a.frame,130);
 assert.deepEqual([step(a,{input:{attack:true}}).frame,a.vecX],[141,0]);
 assert.equal(enter({...base,actorSymbol:638},{attack:true},options),null);assert.equal(enter({...base,pose:'walk',frame:27,vecX:10},{attack:true},options),null);
 assert.equal(enter(base,{attack:true,up:true},options),null);
});
