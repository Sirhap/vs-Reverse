import {test} from "node:test";
import assert from "node:assert/strict";
import {enterOrochimaruFirstJ,stepOrochimaruFirstJ} from "../core/stock-orochimaru-first-j.mjs";
const actor={id:"orochimaru",actorSymbol:559,x:100,y:200,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const opts={alive:true,grounded:true};
test("Orochimaru F164 entry spends old motion before F165 launch; F166 cue, F179 idle",()=>{
 let s=enterOrochimaruFirstJ(actor,{attack:true},opts);assert.equal(s.vecX,0);assert.equal(s.frame,164);
 assert.equal(stepOrochimaruFirstJ(s,{worldRan:false}),s);
 s=stepOrochimaruFirstJ(s,{animation:true});assert.equal(s.x,100);assert.equal(s.vecX,10);assert.equal(s.dampingX,1);assert.equal(s.soundFrame,null);
 s=stepOrochimaruFirstJ(s,{animation:true});assert.equal(s.x,105);assert.equal(s.vecX,9);assert.equal(s.soundFrame,166);
 while(s.frame!==174)s=stepOrochimaruFirstJ(s,{animation:true});assert.equal(s.actionState,40);
 while(s.pose!=="idle")s=stepOrochimaruFirstJ(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Orochimaru source only, grounded, unlocked F10–22 walk with correct speed",()=>{
 assert.equal(enterOrochimaruFirstJ({...actor,actorSymbol:505},{attack:true},opts),null);
 assert.equal(enterOrochimaruFirstJ(actor,{attack:true,down:true},opts),null);
 assert.equal(enterOrochimaruFirstJ({...actor,pose:"walk",frame:23,vecX:10},{attack:true},{...opts,fromWalk:true}),null);
 let s=enterOrochimaruFirstJ({...actor,pose:"walk",frame:20,facing:-1,vecX:-10},{attack:true},{...opts,fromWalk:true});
 s=stepOrochimaruFirstJ(s,{animation:true});assert.equal(s.vecX,-10);
});
