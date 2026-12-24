import test from "node:test";
import assert from "node:assert/strict";
import {enterJiraiyaFirstJ,stepJiraiyaFirstJ,readJiraiyaFirstJHitVO} from "../core/stock-jiraiya-first-j.mjs";
const source={id:"jiraiya",actorSymbol:371,x:210,y:570,pose:"idle",frame:1,facing:1,vecX:0,vecY:0};
const enter=(a=source,opts={})=>enterJiraiyaFirstJ(a,{attack:true},{alive:true,grounded:true,...opts});
test("F134 original J cue and hit precede F135 move10/damp1; F143 end, F147 idle",()=>{
 let a=enter();assert.deepEqual([a.frame,a.x,a.vecX],[133,210,0]);
 a=stepJiraiyaFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[134,210,0,134]);
 assert.equal(stepJiraiyaFirstJ(a,{worldRan:false,animation:true}),a);
 a=stepJiraiyaFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX,a.soundFrame],[135,210,10,1,null]);
 a=stepJiraiyaFirstJ(a);assert.deepEqual([a.frame,a.x,a.vecX],[135,215,9]);
 while(a.frame<143)a=stepJiraiyaFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 for(let i=0;i<4;i++)a=stepJiraiyaFirstJ(a,{animation:true});
 assert.deepEqual([a.pose,a.frame,a.x],["idle",1,237.5]);assert.equal(readJiraiyaFirstJHitVO({},a),null);
});
test("F138 opens only recorded J2 handoff; no wrong form or air entry",()=>{
 assert.equal(enter({...source,actorSymbol:566}),null);assert.equal(enter(source,{grounded:false}),null);
 assert.equal(enter({...source,frame:23,pose:"walk",vecX:10},{fromWalk:true}),null);
 let a=enter({...source,pose:"walk",frame:22,facing:-1,vecX:-10},{fromWalk:true});
 while(a.frame<138)a=stepJiraiyaFirstJ(a,{animation:true,input:{attack:true}});
 assert.equal(a.pose,"attack");a=stepJiraiyaFirstJ(a,{input:{attack:true}});
 assert.deepEqual([a.pose,a.frame,a.actionLabel],["handoff",152,"砍2"]);assert(a.x<210);
});
