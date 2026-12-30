import test from 'node:test';
import assert from 'node:assert/strict';
import {hasIkkakuChainGrant,enterIkkakuFirstJ as enter,stepIkkakuFirstJ as step} from '../core/stock-ikkaku-first-j.mjs';
const base={id:'ikkaku',actorSymbol:437,pose:'idle',frame:1,x:12,y:70,vecX:0,vecY:0,facing:1};
const begin=(a=base,input={attack:true})=>enter(a,input,{alive:true,grounded:true,fromWalk:true});
test('Ikkaku moves only after F155; clip is not retriggered on world-only ticks',()=>{
 let a=begin();assert.deepEqual([a.frame,a.vecX,a.x],[153,0,12]);
 a=step(a,{animation:true});assert.deepEqual([a.frame,a.soundFrame,a.x],[154,null,12]);
 assert.equal(step(a,{worldRan:false,animation:true}),a);
 a=step(a,{animation:true});assert.deepEqual([a.frame,a.soundFrame,a.vecX,a.dampingX,a.x],[155,155,5.5,.55,12]);
 a=step(a);assert.deepEqual([a.frame,a.soundFrame,a.x,a.vecX],[155,null,14.75,4.95]);
 while(a.frame<165)a=step(a,{animation:true});
 assert.equal(a.actionState,40);for(let i=0;i<3;i++)a=step(a,{animation:true});assert.deepEqual([a.pose,a.frame,a.vecX],['idle',1,0]);
});
test('Ikkaku cancel is unavailable before F161 and cannot borrow a rival walk',()=>{
 const held={attack:true};let a=begin({...base,pose:'walk',vecX:-11,facing:-1,frame:21});
 while(a.frame<161)a=step(a,{animation:true,input:held});
 assert(hasIkkakuChainGrant(a,"down-j"));assert(!hasIkkakuChainGrant(a,"u"));
 const next=step(a,{input:held});assert.deepEqual([next.frame,next.actionLabel],[171,'砍2']);
 assert.equal(begin({...base,pose:'walk',vecX:11,frame:22}),null);assert.equal(begin({...base,actorSymbol:503}),null);
 assert.equal(begin(base,{attack:true,up:true}),null);
});
