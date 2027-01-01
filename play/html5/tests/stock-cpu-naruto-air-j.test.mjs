import test from "node:test";
import assert from "node:assert/strict";
import {readOriginalNarutoNeutralRange} from "../core/stock-cpu-opening-trial.mjs";
import {traceStockNarutoAirJumpJ} from "../core/stock-cpu-naruto-air-decision.mjs";
test("user original F2 #737 AImain tkanmian matrix maps exact four corners",()=>{
 const r=readOriginalNarutoNeutralRange("attackAIR");assert.equal(r.x,1.4);
 assert(Math.abs(r.width-39.15378723144531)<1e-9);
 assert(Math.abs(r.y+48.56730194091797)<1e-9);
 assert(Math.abs(r.height-65.75418198877014)<1e-9);
});
test("source-air grounded target must be strictly lower, true range, AIR attack precedes skill/dash",()=>{
 const cpu={state:14,inAir:true,x:510,y:530,energy:100,facing:-1};
 const target={state:0,inAir:false,x:477,y:570,facing:1};
 function read({height=530,attackRange=true,groundTarget=true,skillRange=true}={}){
  let i=0;return traceStockNarutoAirJumpJ({cpu:{...cpu,y:height},target,moveFrame:0,rng:()=>i++===2?0:.95,attackRange,skillRange,groundTarget});
 }
 const r=read();assert(r.commands.airJ);assert.equal(r.draws.find(d=>d.id==="attackAIR").threshold,10);
 assert.equal(read({height:570}).boundary,"skillAIR");assert.equal(read({attackRange:false}).boundary,"skillAIR");
 assert.equal(read({groundTarget:false}).boundary,"airborne-target-air-j");
 assert.equal(read({attackRange:false,skillRange:false}).commands.airJ,undefined);
});

import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
test("real native signed jump state qualifies current range; cold cache, spent air budget and wrong mode refuse",()=>{
 const make=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
 const p1=make("ichigo",477,"p1",1),base=make("naruto",510,"p2",-1);
 const p2={...base,y:530,pose:"jump",inAir:true,grounded:false,actionState:14,frame:64,cachedBodyFrame:64,move:{jumpState:{fighter:"naruto",frame:64,phase:"descent",jumpTimes:1}}};
 const s={mode:22,tick:2,outerTick:2,phase:"battle",animation:true,freeze:0,contacts:[],p1,p2};
 function read(override={}){let i=0;const c=createStockCpuLiveNeutral({narutoAirJ:true,rng:()=>i++===2?.95:.5});
  c.afterWorld({...s,...override},{...s,tick:1},true,true,false,{opposingActive:false});return c.next({enabled:true,round:1});}
 assert.equal(read().airJ,true);
 assert.equal(read({p2:{...p2,airJSpent:true}}).airJ,undefined);
 assert.equal(read({p2:{...p2,cachedBodyFrame:59}}).airJ,undefined);
 assert.equal(read({mode:40}).airJ,undefined);
});

import {stepLocalNarutoAirJGroundHurt} from "../core/local-naruto-air-j.mjs";
import {applyLocalStockHurt} from "../core/local-duel-actors.mjs";
test("stock grounded target hurt with original +8 vertical and absent vectors remains finite, exactly 15 hit callbacks then recovery",()=>{
 const p=createLocalStockActor("ichigo",{x:450,y:570,facing:1,slot:"p1"});
 const hit={hitVO:{id:"tk",power:30,hurtTime:400},hpAfter:970,hurtVelocity:{x:-3,y:8}};
 let a=applyLocalStockHurt(p,hit);
 assert.equal(a.hurtHold,15);assert.equal(a.vec2X,undefined);
 for(let i=1;i<=32;i++){
   a=stepLocalNarutoAirJGroundHurt(a,{animation:i%2===0});
   assert([a.x,a.y,a.vecX,a.vecY].every(Number.isFinite));
   if(i<32)assert.equal(a.active,"hurt");
 }
 assert.equal(a.active,"move");assert.equal(a.frame,1);assert.equal(a.y,570);
});
