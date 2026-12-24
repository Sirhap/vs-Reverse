import test from "node:test";
import assert from "node:assert/strict";
import {enterRenjiFirstJ,stepRenjiFirstJ,readRenjiFirstJHitVO} from "../core/stock-renji-first-j.mjs";
const base={id:"renji",actorSymbol:696,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterRenjiFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
test("Renji source entry pays no duplicate x on F131, writes raw move16/damp1.6, F135 sound, F147 idle",()=>{
 let a=go();assert.deepEqual([a.frame,a.vecX,a.dampingX],[131,16,1.6]);
 a=stepRenjiFirstJ(a,{animation:false});assert.equal(a.x,200);
 a=stepRenjiFirstJ(a,{animation:true});assert.equal(a.frame,132);near(a.x,208);near(a.vecX,14.4);
 assert.equal(stepRenjiFirstJ(a,{animation:true,worldRan:false}),a);
 while(a.frame<135)a=stepRenjiFirstJ(a,{animation:true});
 assert.equal(a.soundFrame,135);near(a.x,227.2);near(a.vecX,9.6);
 a=stepRenjiFirstJ(a);assert.equal(a.soundFrame,null);near(a.x,232);
 while(a.frame<143)a=stepRenjiFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 for(let i=0;i<4;i++)a=stepRenjiFirstJ(a,{animation:true});
 assert.deepEqual([a.pose,a.frame,a.x],["idle",1,244]);assert.equal(readRenjiFirstJHitVO({},a),null);
});
test("Renji F137 grant only and legal source movement entry",()=>{
 assert.equal(go({...base,actorSymbol:541}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:8,frame:27},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-8,frame:26},{fromWalk:true});
 while(a.frame<137)a=stepRenjiFirstJ(a,{animation:true,input:{attack:true}});
 const hand=stepRenjiFirstJ(a,{input:{attack:true}});assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[150,"handoff","砍2"]);
 assert.equal(enterRenjiFirstJ(base,{attack:true,up:true},{alive:true,grounded:true}),null);
});
