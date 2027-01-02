import {test} from "node:test";
import assert from "node:assert/strict";
import {enterKonanFirstJ,stepKonanFirstJ} from "../core/stock-konan-first-j.mjs";
const actor={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
test("Konan neutral J1 does not propel; original source F163 sound, F175 end and F178 return",()=>{
 const opt={alive:true,grounded:true};
 let s=enterKonanFirstJ(actor,{attack:true},opt);assert.equal(s.frame,161);
 assert.equal(stepKonanFirstJ(s,{worldRan:false}),s);
 const frames=[];
 while(s.pose!=="idle"){
  s=stepKonanFirstJ(s,{animation:true});frames.push([s.frame,s.soundFrame,s.actionState]);
  assert.equal(s.vecX,0);assert.equal(s.x,100);
 }
 assert.deepEqual(frames.filter(f=>f[1]!==null),[[163,163,10]]);
 assert.deepEqual(frames.filter(f=>f[2]===40).map(f=>f[0]),[175,176,177]);
 assert.deepEqual(frames.at(-1),[1,null,0]);
});
test("strict original Konan identity, walk frame and earlier input; source doAction zeros walk velocity",()=>{
 const opt={alive:true,grounded:true,fromWalk:true};
 assert.equal(enterKonanFirstJ({...actor,actorSymbol:561,id:"pain"},{attack:true},opt),null);
 assert.equal(enterKonanFirstJ({...actor,actorSymbol:539},{attack:true},opt),null);
 assert.equal(enterKonanFirstJ(actor,{attack:true,left:true},opt),null);
 assert.equal(enterKonanFirstJ({...actor,pose:"walk",frame:23,vecX:10},{attack:true},opt),null);
 const s=enterKonanFirstJ({...actor,pose:"walk",frame:16,facing:-1,vecX:-10},{attack:true},opt);
 assert.equal(s.vecX,0);assert.equal(stepKonanFirstJ(s,{animation:true}).x,100);
});

import {createStockWalk,advanceStockWalkPosition,stepStockWalk} from "../core/stock-walk.mjs";
import {createStockJump,stepStockJumpWorld} from "../core/stock-jump.mjs";
test("Konan original F23 loop is silent and raw speed 10; K F58 launches with 16",()=>{
 let a=createStockWalk("konan",{x:400,y:570,facing:1}),roots=[];
 for(let n=1;n<=27;n++){
  a=stepStockWalk(advanceStockWalkPosition(a),{right:true,animate:n%2===0});
  if(n===1||n%2===0)roots.push(a.frame);
  assert.equal(a.footstepFrame,null);assert.equal(a.vecX,10);
 }
 assert.deepEqual(roots,[10,11,12,13,14,15,16,17,18,19,20,21,22,10]);assert.equal(a.x,530);
 let j=createStockJump("konan",{x:400,y:570,facing:1});
 for(let n=1;n<=4;n++)j=stepStockJumpWorld(j,{jump:n===2},{animate:n%2===0});
 assert.equal(j.frame,58);assert.equal(j.vecY,-16);assert.equal(j.jumpTimes,1);
});

test("unauthenticated or absent J2 art cannot turn an ordinary or frozen J1 into 砍2",()=>{
 const opt={alive:true,grounded:true},input={attack:true},fake={row(){return {label:"砍2"};}};
 let s=enterKonanFirstJ(actor,input,opt);
 for(let f=162;f<=169;f++)s=stepKonanFirstJ(s,{animation:true,input,chainPack:fake});
 assert.equal(s.frame,169);assert.equal(stepKonanFirstJ(s,{worldRan:false,input,chainPack:fake}),s);
 assert.throws(()=>stepKonanFirstJ({...s},{input,chainPack:fake}),TypeError);
 for(let f=170;f<178;f++){s=stepKonanFirstJ(s,{animation:true,input,chainPack:fake});assert.equal(s.frame,f);assert.equal(s.actionLabel,"砍1");}
 assert.equal(stepKonanFirstJ(s,{animation:true,input}).frame,1);
});
