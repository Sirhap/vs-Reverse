import test from "node:test";
import assert from "node:assert/strict";
import {enterByakuyaFirstJ,stepByakuyaFirstJ,readByakuyaFirstJHitVO,hasByakuyaChainGrant} from "../core/stock-byakuya-first-j.mjs";
const base={id:"byakuya",actorSymbol:640,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterByakuyaFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
test("ordinary #640 J1 moves only from F133, F135 cue, no invented endAct, F145 idle",()=>{
 let a=go();assert.deepEqual([a.frame,a.vecX,a.dampingX],[131,0,0]);
 a=stepByakuyaFirstJ(a,{animation:true});assert.equal(a.x,200);assert.equal(a.frame,132);
 a=stepByakuyaFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX],[133,200,3,.3]);
 assert.equal(stepByakuyaFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepByakuyaFirstJ(a,{animation:true});near(a.x,201.5);near(a.vecX,2.7);
 a=stepByakuyaFirstJ(a,{animation:true});assert.equal(a.soundFrame,135);near(a.x,202.85);near(a.vecX,2.4);
 a=stepByakuyaFirstJ(a);assert.equal(a.soundFrame,null);near(a.x,204.05);
 while(a.frame<144){a=stepByakuyaFirstJ(a,{animation:true});assert.equal(a.actionState,10);}
 a=stepByakuyaFirstJ(a,{animation:true});assert.deepEqual([a.pose,a.frame,a.actionState],["idle",1,0]);near(a.x,208.25);
 assert.equal(readByakuyaFirstJHitVO({},a),null);
});
test("ordinary #640 F137 grant only and legal walking source",()=>{
 assert.equal(go({...base,actorSymbol:1054}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:10,frame:27},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-10,frame:26},{fromWalk:true});
 while(a.frame<137)a=stepByakuyaFirstJ(a,{animation:true,input:{attack:true}});
 assert(hasByakuyaChainGrant(a,"j2"));const denied=stepByakuyaFirstJ(a,{input:{attack:true}});assert.deepEqual([denied.frame,denied.pose,denied.actionLabel],[137,"attack","砍1"]);
 assert.equal(enterByakuyaFirstJ(base,{attack:true,up:true},{alive:true,grounded:true}),null);
});
