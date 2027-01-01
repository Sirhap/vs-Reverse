import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";

const cpu={pose:"idle",state:0,alive:true,inAir:false,x:610,y:570,facing:-1,energy:100,qi:0};
const target={id:"ichigo",pose:"idle",state:0,alive:true,inAir:false,x:470,y:570,facing:1};
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,ordinaryZhao1:true,
  inRange:{attack:false,skill1:false,skill2:false,zhao1:true,zhao2:true,zhao3:false},
  breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false}};
test("source ordinary remote 招1 roll .02 exact fails, earlier 招2 or ordinary J beats 招1",()=>{
 const tape=Array(14).fill(.95);tape[4]=.01999;
 const read=(tape,fixtureValue=fixture)=>traceStockLevel6Neutral({cpu,target,moveFrame:0,fixture:fixtureValue,tape});
 const r=read(tape);assert.equal(r.commands.zhao1,true);assert.equal(r.draws[4].id,"zhao1");assert.equal(r.draws[4].threshold,.2);
 const edge=tape.slice();edge[4]=.02;assert.equal(read(edge).commands.zhao1,undefined);
 const prior=tape.slice();prior[5]=0;assert.equal(read(prior).boundary,"zhao2");
 assert.equal(read(tape,{...fixture,inRange:{...fixture.inRange,attack:true}}).commands.attack,true);
 assert.equal(read(tape,{...fixture,ordinaryZhao1:false}).boundary,"zhao1");
});
test("signed default CPU decision route grants remote 招1 only with positive range and no extra targets",()=>{
 const make=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
 const s={mode:22,tick:2,outerTick:2,phase:"battle",animation:true,freeze:0,contacts:[],p1:make("ichigo",470,"p1",1),p2:make("naruto",610,"p2",-1)};
 function read(opposingActive,overrides={},ownGroundShot=false){let i=0;const c=createStockCpuLiveNeutral({narutoGroundU:true,narutoZhao3:true,rng:()=>i++===4?.01:.95});
   c.afterWorld({...s,...overrides},{...s,tick:1},true,true,false,{opposingActive,ownGroundShot});return c.next({enabled:true,round:1});}
 assert.equal(read(false).zhao1,true);
 assert.equal(read(true).zhao1,undefined);
 assert.equal(read(false,{},true).zhao1,undefined);
 assert.equal(read(false,{p1:{...s.p1,cachedBodyFrame:null}}).zhao1,undefined);
 assert.equal(read(false,{p1:{...s.p1,x:300,renderX:300}}).zhao1,undefined);
});
test("remote 招1 remains source-legal after high-Qi supers fail and on vulnerable state21",()=>{
 const f={...fixture,ordinaryNarutoHighQi:true,inRange:{...fixture.inRange,bisha:true,bishaUp:true,bishaSuper:true},breaksDefense:{...fixture.breaksDefense,bisha:true,bishaUp:false,bishaSuper:true}};
 const c={...cpu,id:"naruto",qi:150};
 const tape=Array(16).fill(.95);tape[4]=.01;
 const r=traceStockLevel6Neutral({cpu:c,target,moveFrame:0,fixture:f,tape});
 assert(r.commands.zhao1);const supers=tape.slice();supers[7]=0;
 assert.equal(traceStockLevel6Neutral({cpu:c,target,moveFrame:0,fixture:f,tape:supers}).boundary,"bisha");
 const h=Array(12).fill(.95);h[4]=.01;
 assert(traceStockLevel6Neutral({cpu,target:{...target,state:21,pose:"hurt"},moveFrame:0,fixture:{...fixture,ordinaryHurtTarget:true},tape:h}).commands.zhao1);
});
