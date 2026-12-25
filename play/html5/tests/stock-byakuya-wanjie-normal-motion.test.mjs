import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterByakuyaWanjieFirstJ as enterJ,stepByakuyaWanjieFirstJ as stepJ} from "../core/stock-byakuya-wanjie-first-j.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("byakuya_wanjie",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test("Bankai #1054 walk raw13 wraps F17 directly to F10; no source footstep callbacks",()=>{
 const w=trace(()=>({right:true}),30);assert.deepEqual([1,2,10,12,14,16].map(i=>w[i].actor.frame),[10,11,15,16,10,11]);
 assert(w.every(s=>s.actor.vecX===13&&s.actor.footstepFrame===null));
});
test("Bankai #672 four-frame jump runs across F46→F51 without rewinding; F66 lands idle",()=>{
 const w=trace(t=>({jump:t===2}),82),pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,24,26,28,30,32,72,78,80].map(pick),[[41,0],[46,2],[46,4],[46,1],[51,3],[51,4],[51,1],[62,0],[65,0],[1,0]]);
 assert.equal(w[4].actor.vecY,-17);assert(w.some(s=>s.evidence.event==="land"));
});
test("F156 sound once, F167 grant, F173 endAct, F179 idle; never move inputless attack",()=>{
 const a={id:"byakuya_wanjie",actorSymbol:1054,frame:1,pose:"idle",x:300,y:570,facing:1,vecX:0,vecY:0};
 const opts={grounded:true,alive:true};
 assert.equal(enterJ({...a,actorSymbol:640},{attack:true},opts),null);
 let s=enterJ(a,{attack:true},opts),sounds=[];
 while(s.frame!==1){
  if(s.frame===166)assert.notEqual(stepJ(s,{input:{attack:true}}).frame,194);
  if(s.frame===167)assert.equal(stepJ(s,{input:{attack:true}}).frame,194);
  if(s.frame===173)assert.equal(s.actionState,40);
  assert.equal(s.x,300);if(s.soundFrame)sounds.push(s.soundFrame);
  assert.equal(stepJ(s,{animation:true,worldRan:false}),s);
  s=stepJ(s,{animation:true});
 }
 assert.equal(s.pose,"idle");assert.deepEqual(sounds,[156]);
});
