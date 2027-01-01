import {bindRenjiZhao3Sfx} from "../core/stock-arcade-bleach-second-ground.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {createRenjiZhao3RollControl} from "./helpers/arcade-renji-second-zhao3-probe.mjs";
import {chooseRenjiZhao3Approach} from "./helpers/arcade-renji-second-zhao3-live.mjs";
import {readArcadeBleachSecondNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const lines={dash:203,skill:208,move:221};
const source=()=>createRenjiZhao3RollControl({lines,marker:readArcadeBleachSecondNeutralGrant("renji","zhao3").body,idleBody:readStockFirstJFrame("naruto",1).body});
const mission={index:1,p1:{fighter:"naruto"},p2:{fighter:"renji"},map:"xianshi",aiLevel:1};
const common={alive:true,hp:500,actionState:0,pose:"idle",frame:1,cachedBodyFrame:1,vecX:0,vecY:0,isAllowBeHit:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,y:570};
const g={phase:"battle",tick:24,p1:{...common,id:"naruto",actorSymbol:737,x:450,facing:1},p2:{...common,id:"renji",actorSymbol:696,x:537,facing:-1}};
const roll=(controller,ground,line,m=mission)=>controller.roll({g:ground,mission:m,stack:"at sampleNeutral (http://example/core/stock-arcade-candidate-ai.mjs:"+line+":1)\nat sampleArcadeBleachSecondNeutral (source)"});
test("one source zhao3 roll at the correct stationary or moving grant slot, never earlier or repeated",()=>{
 for(const count of [3,5]){
  const c=source(),actor=count===3?{...g,p2:{...g.p2,pose:"walk",frame:15,cachedBodyFrame:15}}:g;
  assert.equal(roll(c,actor,lines.dash),.95);
  assert.deepEqual(Array.from({length:count},()=>roll(c,actor,lines.skill)),[...Array(count-1).fill(.95),.001074]);
  assert.equal(c.stats.chosen.key,"zhao3");assert.equal(c.stats.chosen.gap,87);
  roll(c,{...actor,tick:26},lines.dash);
  assert(Array.from({length:count},()=>roll(c,{...actor,tick:26},lines.skill)).every(v=>v===.95));
 }
});
test("refuse dead, wrong mission, moving P1, wrong facing, cold body or out-of-range skill; physical approach stops permanently",()=>{
 for(const b of [{...g,p1:{...g.p1,alive:false}},{...g,p1:{...g.p1,pose:"walk",frame:10,cachedBodyFrame:10}},
  {...g,p1:{...g.p1,cachedBodyFrame:null}},{...g,p1:{...g.p1,vecX:8}},{...g,p2:{...g.p2,facing:1}},
  {...g,p2:{...g.p2,x:650}},{...g,p1:{...g.p1,isTouchSide:true}}]){
  const c=source();roll(c,b,lines.dash);assert(Array.from({length:5},()=>roll(c,b,lines.skill)).every(v=>v===.95));assert.equal(c.stats.chosen,null);
 }
 const c=source();assert.equal(roll(c,g,lines.skill,{...mission,index:2}),null);assert.equal(c.stats.forwarded,1);
 assert.equal(roll(c,{...g,p2:{...g.p2,x:600}},lines.move),.15);
 assert.equal(chooseRenjiZhao3Approach({...g,p2:{...g.p2,x:650}},null,false),"d");
 assert.equal(chooseRenjiZhao3Approach(g,null,false),null);
 assert.equal(chooseRenjiZhao3Approach({...g,p2:{...g.p2,x:650}},null,true),null);
});

test("original Renji action frame metadata must not become the host music-loop flag",()=>{
 const calls=[],voice={length:59904,sampleRate:44100,numberOfChannels:2},strike={length:2778,sampleRate:44100,numberOfChannels:1};
 const play=bindRenjiZhao3Sfx((buffer,isMusic=false)=>calls.push({buffer,isMusic}));
 play(voice,381);for(const frame of [383,391,397,405])play(strike,frame);
 assert.deepEqual(calls,[voice,strike,strike,strike,strike].map(buffer=>({buffer,isMusic:false})));
});
