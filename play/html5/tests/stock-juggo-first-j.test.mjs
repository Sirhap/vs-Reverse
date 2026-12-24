import {test} from "node:test";
import assert from "node:assert/strict";
import {enterJuggoFirstJ,stepJuggoFirstJ} from "../core/stock-juggo-first-j.mjs";
const actor={id:"juggo",actorSymbol:505,x:100,y:200,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
test("original Juggo F120 pays the previously spent frame only once, F121 cue and F134 idle",()=>{
 const opt={alive:true,grounded:true};
 let s=enterJuggoFirstJ(actor,{attack:true},opt);assert.equal(s.frame,120);assert.equal(s.vecX,7);assert.equal(s.dampingX,.7);
 assert.equal(stepJuggoFirstJ(s,{worldRan:false}),s);
 s=stepJuggoFirstJ(s,{animation:true});assert.equal(s.frame,121);assert.equal(s.x,100);assert.equal(s.soundFrame,121);
 s=stepJuggoFirstJ(s,{animation:true});assert.equal(s.x,103.5);assert.equal(s.frame,122);assert.equal(s.vecX,6.3);
 while(s.frame!==131)s=stepJuggoFirstJ(s,{animation:true});assert.equal(s.actionState,40);
 while(s.pose!=="idle")s=stepJuggoFirstJ(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("identity, valid original walk and directional priority are strict",()=>{
 const opt={alive:true,grounded:true,fromWalk:true};
 assert.equal(enterJuggoFirstJ({...actor,actorSymbol:602},{attack:true},opt),null);
 assert.equal(enterJuggoFirstJ(actor,{attack:true,left:true},opt),null);
 assert.equal(enterJuggoFirstJ({...actor,pose:"walk",frame:23,vecX:7},{attack:true},opt),null);
 const s=enterJuggoFirstJ({...actor,pose:"walk",frame:15,facing:-1,vecX:-7},{attack:true},opt);
 assert.equal(s.vecX,-7);assert.equal(stepJuggoFirstJ(s,{animation:true}).x,100);
});

import {createStockWalk,stepStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
test("original Juggo walk F15/20 steps and 14-power one K with six-cell animated child",()=>{
 let w=createStockWalk("juggo",{x:400,y:570,facing:1});
 const cues=[];
 for(let i=0;i<26;i++){w=stepStockWalk(w,{left:true,animate:true});assert.equal(w.vecX,-7);assert(w.frame>=10&&w.frame<=22);if(w.footstepFrame)cues.push(w.footstepFrame);}
 assert.deepEqual(cues,[15,20,15,20]);
 let s=createJumpPreviewState(createStockWalk("juggo",{x:400,y:570,facing:-1}));const rows=[];
 for(let i=1;i<=100;i++){s=stepJumpPreview(s,{jump:i===2},{world:i,animation:i%2===0});rows.push(s.evidence);}
 const launch=rows.find(r=>r.event==="launch");
 assert.equal(launch.frame,49);assert.equal(launch.vecY,-14);
 assert.deepEqual(new Set(rows.filter(r=>r.frame===49).map(r=>r.childFrame)),new Set([1,2,3,4,5,6]));
 assert.deepEqual(new Set(rows.filter(r=>r.frame===54).map(r=>r.childFrame)),new Set([1,2,3,4,5,6]));
 assert(rows.some(r=>r.frame===70));assert.equal(s.actor.frame,1);assert.equal(s.actor.y,570);
});
