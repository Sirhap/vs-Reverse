import {test} from "node:test";
import assert from "node:assert/strict";
import {enterNarutoXianrenFirstJ,stepNarutoXianrenFirstJ} from "../core/stock-naruto-xianren-first-j.mjs";
const actor={id:"naruto_xianren",actorSymbol:539,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
test("Sage Naruto F147 action spends prior motion only once then F159→收45/46→F47 idle",()=>{
 const opt={alive:true,grounded:true};
 let s=enterNarutoXianrenFirstJ(actor,{attack:true},opt);assert.equal(s.frame,147);assert.equal(s.vecX,4.5);assert.equal(s.dampingX,.45);
 assert.equal(stepNarutoXianrenFirstJ(s,{worldRan:false}),s);
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.equal(s.frame,148);assert.equal(s.x,100);assert.equal(s.vecX,4.5);
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.equal(s.frame,149);assert.equal(s.x,102.25);assert.equal(s.vecX,4.05);
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.equal(s.frame,150);assert.equal(s.soundFrame,150);
 while(s.frame!==156)s=stepNarutoXianrenFirstJ(s,{animation:true});assert.equal(s.actionState,40);
 while(s.frame!==158)s=stepNarutoXianrenFirstJ(s,{animation:true});
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.deepEqual([s.frame,s.pose,s.actionLabel,s.actionState,s.vecX],[45,"recover","收",0,0]);
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.equal(s.frame,46);assert.equal(s.pose,"recover");
 s=stepNarutoXianrenFirstJ(s,{animation:true});assert.deepEqual([s.frame,s.pose,s.actionLabel,s.actionState],[1,"idle","站立",0]);
});
test("Sage original F2 identity and walk cancellation; no other form or unknown earlier action",()=>{
 const opt={alive:true,grounded:true,fromWalk:true};
 for(const symbol of [737,1256])assert.equal(enterNarutoXianrenFirstJ({...actor,actorSymbol:symbol},{attack:true},opt),null);
 assert.equal(enterNarutoXianrenFirstJ({...actor,id:"naruto"},{attack:true},opt),null);
 assert.equal(enterNarutoXianrenFirstJ(actor,{attack:true,left:true},opt),null);
 assert.equal(enterNarutoXianrenFirstJ({...actor,pose:"walk",frame:25,vecX:9},{attack:true},opt),null);
 const s=enterNarutoXianrenFirstJ({...actor,pose:"walk",frame:14,facing:-1,vecX:-9},{attack:true},opt);
 assert.equal(s.vecX,-4.5);assert.equal(stepNarutoXianrenFirstJ(s,{animation:true}).x,100);
});
