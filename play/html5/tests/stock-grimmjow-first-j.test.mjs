import test from 'node:test';
import assert from 'node:assert/strict';
import {enterGrimmjowFirstJ as enter,stepGrimmjowFirstJ as step} from '../core/stock-grimmjow-first-j.mjs';
const base={id:'grimmjow',actorSymbol:515,pose:'idle',frame:1,x:100,y:570,vecX:0,vecY:0,facing:1},opt={alive:true,grounded:true,fromWalk:true};
test('original Grimmjow J1 writes F134 raw speed6 and damping.6; F138 audio; no fake endAct',()=>{
 let a=enter(base,{attack:true},opt);assert.deepEqual([a.frame,a.vecX],[133,0]);
 a=step(a,{animation:true});assert.deepEqual([a.frame,a.vecX,a.dampingX],[134,6,.6]);assert.equal(step(a,{worldRan:false,animation:true}),a);
 a=step(a,{animation:true});assert.equal(a.x,103);assert.equal(a.vecX,5.4);
 while(a.frame<138)a=step(a,{animation:true});assert.equal(a.soundFrame,138);assert.equal(step(a).soundFrame,null);
 while(a.frame<144){a=step(a,{animation:true});assert.equal(a.actionState,10);}
 a=step(a,{animation:true});assert.deepEqual([a.pose,a.frame,a.vecX],['idle',1,0]);
});
test('original F140 J2 grant; walking loop at F18 (no borrowed F28 footstep)',()=>{
 let a=enter({...base,pose:'walk',frame:17,facing:-1,vecX:-12},{attack:true},opt);
 while(a.frame<140)a=step(a,{animation:true,input:{attack:true}});
 assert.equal(step(a,{input:{attack:true}}).frame,150);
 assert.equal(enter({...base,pose:'walk',frame:18,vecX:12},{attack:true},opt),null);
 assert.equal(enter({...base,actorSymbol:245},{attack:true},opt),null);
});
