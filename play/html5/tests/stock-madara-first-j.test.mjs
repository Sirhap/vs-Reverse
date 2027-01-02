import test from "node:test";
import assert from "node:assert/strict";
import {enterMadaraFirstJ,stepMadaraFirstJ,readMadaraFirstJHitVO,hasMadaraJ2Grant} from "../core/stock-madara-first-j.mjs";
const base={id:"madara",actorSymbol:906,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterMadaraFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
test("Madara F115 entry, F116 original sound, F117 movement and no fake endAct before idle at F127",()=>{
 let a=go();assert.equal(a.frame,115);
 a=stepMadaraFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[116,200,0,116]);
 a=stepMadaraFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[117,200,14,null]);near(a.dampingX,1.4);
 assert.equal(stepMadaraFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepMadaraFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.soundFrame],[118,207,null]);near(a.vecX,12.6);
 a=stepMadaraFirstJ(a);near(a.x,213.3);near(a.vecX,11.2);
 while(a.frame<126){a=stepMadaraFirstJ(a,{animation:true});assert.equal(a.actionState,10);}
 a=stepMadaraFirstJ(a,{animation:true});assert.deepEqual([a.pose,a.frame,a.vecX,a.actionState],["idle",1,0,0]);
 near(a.x,238.5);assert.equal(readMadaraFirstJHitVO({},a),null);
});
test("Madara J2 handoff F121 only; reject other figure and airborne or non-neutral input",()=>{
 assert.equal(go({...base,actorSymbol:622}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:14,frame:17},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-14,frame:16},{fromWalk:true});
 while(a.frame<121)a=stepMadaraFirstJ(a,{animation:true,input:{attack:true}});
 assert(hasMadaraJ2Grant(a));const hand=stepMadaraFirstJ(a,{input:{attack:true}});assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[121,"attack","砍1"]); // no signed J2 art: fail closed
 const fake=stepMadaraFirstJ(a,{input:{attack:true},chainPack:{}});assert.equal(fake.frame,121);
 assert.equal(enterMadaraFirstJ(base,{attack:true,up:true},{alive:true,grounded:true}),null);
});
