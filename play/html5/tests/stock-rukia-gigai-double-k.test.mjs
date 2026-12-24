import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";

function jump({signed=true,training=true,held=true,attack=false}={}){
 let s=create({training,allowAirJump:signed}),rows=[],states=[];
 for(let i=0;i<260;i++){
  const keys=i===0||held?{jump:true,attack:i>0&&attack}:{};
  const n=step(s,{p1:keys},{animation:i%2===1});s=n.state;rows.push(n.receipt);states.push(s);
  if(i>2&&s.p1Mode==="walk")break;
 }
 return {s,states,events:rows.flatMap(r=>r.events)};
}
test("Gigai standard held K takes the one remaining air jump, not a third, spending no energy",()=>{
 const {s,states,events}=jump(),fx=events.filter(e=>e.effectId);
 assert.deepEqual(fx.map(e=>[e.frame,e.effectId,e.soundId]),[[53,181,7],[53,172,7],[68,196,17]]);
 const second=states.findIndex(s=>s.p1.jumpTimes===0);assert.equal(states[second].p1.frame,53);assert.equal(states[second].p1.vecY,-15);
 assert(states.slice(0,second).some(s=>s.p1.frame===58));assert(Math.abs(570-Math.min(...states.map(s=>s.p1.y))-231.6)<.01);
 assert.equal(s.p1Mode,"walk");assert.equal(s.p1.y,570);assert.equal(s.p1Energy,100);
});
test("Gigai K released, live attack, no signed air effect or non-training entry do not synthesize a double jump",()=>{
 for(const opts of [{held:false},{attack:true},{signed:false},{training:false}]){
  const {states,events}=jump(opts);assert.deepEqual(events.filter(e=>e.effectId).map(e=>e.effectId),[181,196]);
  assert.equal(570-Math.min(...states.map(s=>s.p1.y)),116.25);
 }
});
