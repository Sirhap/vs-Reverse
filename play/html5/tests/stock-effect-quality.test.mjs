import assert from "node:assert/strict";
import test from "node:test";
import {createFirstJFx} from "../core/first-j-fx-playback.mjs";
import {createStockHitEffectTrack} from "../core/stock-hit-effect-track.mjs";
import {loadStockQuality,saveStockQuality,stockQualityProfile} from "../core/stock-effect-quality.mjs";
const profiles={low:[30,15,false],medium:[60,30,false],high:[60,30,false],best:[60,60,true]};
test("the four visible SetBtnGroup qualities use the exact ConfigVO rates; hidden higher is not an option",()=>{
 let value;const get=()=>({getItem:()=>value,setItem:(k,v)=>{value=v;}});
 assert.equal(loadStockQuality(get),"medium");
 for(const [name,fields] of Object.entries(profiles)){
   assert(saveStockQuality(get,name));assert.equal(loadStockQuality(get),name);
   const p=stockQualityProfile(name);assert.deepEqual([p.gameFps,p.shineFps,p.smooth],fields);
 }
 assert.equal(saveStockQuality(get,"higher"),false);assert.equal(value,"best");
});
test("EffectView sampling is local, does not leak to other painters, and does not change receipt, clock or cues",()=>{
 for(const [quality,[,,smooth]] of Object.entries(profiles)){
  const samples=[],cues=[],cell={sx:0,sy:0,sw:4,sh:4,x:0,y:0};
  const ctx={imageSmoothingEnabled:!smooth,save(){this.old=this.imageSmoothingEnabled},restore(){this.imageSmoothingEnabled=this.old},
   translate(){},rotate(){},drawImage(){samples.push(this.imageSmoothingEnabled)}};
  const fx=createFirstJFx({quality,atlas:{},frames:Array(8).fill(cell),play:v=>cues.push(v),random:()=>.5});
  fx.advance({animation:true,contact:{hitType:1,hitCenter:{x:10,y:20}}});fx.draw(ctx);
  assert.deepEqual(fx.witness(),{source:519,frame:1,rotation:180});assert.deepEqual(cues,["hit"]);
  const track=createStockHitEffectTrack(()=>({image:{},cell}),{quality});
  track.mark({source:651,x:0,y:0,facing:1,age:0});track.draw(ctx);
  assert.deepEqual(samples,[smooth,smooth]);assert.equal(ctx.imageSmoothingEnabled,!smooth);
 }
});
test("ShineEffectView native steady-wall alpha sequences, including the LOW stage's 30 callbacks/second",()=>{
 for(const [quality,expected] of Object.entries({
   low:[.20,.18,.18,.16],medium:[.18,.16,.14,.12],high:[.18,.16,.14,.12],best:[.19,.18,.17,.16],
 })){
   const track=createStockHitEffectTrack(()=>null,{quality});track.flash(.2);
   const actual=[false,true,false,true].map(animation=>{track.advance(animation);return track.witness().shine;});
   assert.deepEqual(actual,expected);
 }
});
