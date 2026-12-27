import test from "node:test";
import assert from "node:assert/strict";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim} from "../core/stock-naruto-zhao3-victim.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
function run(y){
 const a=createLocalStockActor("ichigo",{x:440,y:570,facing:1,slot:"p1"});
 let v=beginNarutoZhao3Victim(a,{id:"tz",kind:"hit",hpAfter:900,hitVO:{power:100,hurtType:1},hurtVelocity:{x:-6,y}});
 const frames=[],floor=[];let down=0;
 for(let n=0;n<300&&v.active!=="move";n++){
  const animation=n%2===1;v=stepNarutoZhao3Victim(v,{animation});
  if(animation){frames.push(v.frame);if(v.frame===814)down++;floor.push(...(v.zhao3Events??[]).filter(e=>e.type.includes("floor")).map(e=>[e.type,e.soundId,e.shakeY]));}
 }
 assert.equal(v.active,"move");return {frames,floor,down};
}
test("first-form Ichigo's original positive fly velocity boundary: strictly above five uses 30 heavy-down callbacks, not bounce",()=>{
 const ordinary=run(5),heavy=run(6);
 assert(ordinary.frames.includes(805));assert.equal(ordinary.down,15);assert.deepEqual(ordinary.floor.map(e=>e[0]),["normal-floor","low-floor"]);
 assert(!heavy.frames.includes(805));assert(heavy.frames.includes(795));assert.equal(heavy.down,30);assert.deepEqual(heavy.floor,[["heavy-floor",19,2]]);
});
