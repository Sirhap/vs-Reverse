import assert from "node:assert/strict";import test from "node:test";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaGuardPose,stepStockRukiaGuardPose} from "../core/stock-rukia-guard.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3} from "../core/stock-rukia-j3.mjs";
import {enterStockRukiaSuperBisha as enter,stepStockRukiaSuperBisha as step,readStockRukiaSuperBishaMarker as marker,STOCK_RUKIA_SUPER_BISHA as S} from "../core/stock-rukia-super-bisha.mjs";
const si={super:true,down:true},anim={animation:true},walk=facing=>createStockRukiaWalk({x:400,y:570,facing}),J={attack:true};
test("three bars, actual stand/guard/J3; walking lacks S+I, neutral/air/forged and closed grants never start",()=>{
 const w=walk(1),cast=(a,o={},h=si)=>enter(a,h,{qi:300,...o});
 for(const qi of [0,100,299.999,301,NaN])assert(!cast(w,{qi}));for(const h of [{super:true},{down:true},{...si,assist:true}])assert(!cast(w,{},h));
 assert(!cast({...w}));assert(!cast(w,{preempted:true}));assert(!cast(stepStockRukiaWalk(w,{right:true}).state));
 assert.equal(cast(w,{}, {...si,up:true,attack:true}).state.actionState,13);
 const g=stepStockRukiaGuardPose(enterStockRukiaGuardPose(w,{hp:1000,energy:100,qi:300}),{animation:true,down:true}).state;
 assert.equal(cast(g).state.from,"guard");assert(!cast({...g}));
 const advance=(a,fn,n)=>{for(let i=0;i<n;i++)a=fn(a,anim);return a;};
 let j=enterStockRukiaJ1(w,J,{grounded:true,alive:true});j=enterStockRukiaJ2(advance(j,stepStockRukiaJ1,8),J);j=enterStockRukiaJ3(advance(j,stepStockRukiaJ2,6),J);
 for(let f=204;f<=236;f++){assert.equal(!!cast(j),f>=220&&f<236);j=stepStockRukiaJ3(j,anim);}
});
test("38 held source pulses, steel at 767..776, disjoint small and escalating giant rectangles, effect clocks",()=>{
 for(const facing of [1,-1]){
   const cast=enter(walk(facing),si,{qi:300});let s=cast.state;const events=[...cast.receipt.events],markers=[];
   for(let f=726;f<=822;f++){
     assert.equal(s.frame,f);assert.equal(s.casterOnly,f>=729&&f<767);assert.equal(s.superSteel,f>=767&&f<777);assert.equal(s.actionState,f<801?13:40);
     assert.equal(s.bodyWarm,f===727||f>=768);assert.equal(step(s,{...anim,paused:true}).state,s);
     if(!s.casterOnly)assert.equal(step(s,{worldRan:false,...anim}).state,s);
     if(marker(s))markers.push([f,marker(s)]);assert(!marker({...s}));
     const r=step(s,{...anim,worldRan:!s.casterOnly});s=r.state;events.push(...r.receipt.events);
   }
   assert.equal(s.frame,1);assert.equal(s.x,400);assert.deepEqual(events.filter(e=>e.sound).map(e=>[e.frame,e.sound]),[[726,330],[729,4],[785,330]]);
   assert.deepEqual(markers.map(m=>m[0]),Array.from({length:28},(_,i)=>i+769));assert.equal(new Set(markers.map(m=>m[1])).size,4);
   assert.equal(markers[0][1].x,-131.6);assert.equal(markers[0][1].width,810*398604/65536/20);assert(markers.at(-1)[1].height>markers[22][1].height);
   assert.deepEqual([S.initial.power,S.initial.hitType,S.final.power,S.final.hitType],[20,4,450,8]);
 }
});

test("owned Gigai warm roof guard spends original 300 qi but does not project its ice into lower street",async()=>{
 const {XIANSHI_STAGE:stage}=await import("../core/xianshi-stage.mjs");
 const {resolveStockRukiaSuperBishaHit:resolve}=await import("../core/stock-rukia-super-bisha-hit.mjs");
 for(const [floor,facing] of [[stage.floors[0],1],[stage.floors[1],-1]]){
  const x=(floor.xFrom+floor.xTo)/2,w=createStockRukiaWalk({x,y:floor.y,facing});
  let g=enterStockRukiaGuardPose(w,{hp:1000,energy:100,qi:300});
  for(let i=0;i<6;i++)g=stepStockRukiaGuardPose(g,{animation:true,down:true}).state;
  assert.equal(g.frame,833);assert(g.defenseActive);
  assert(!enter({...g},si,{qi:300}));assert(!enter(g,si,{qi:299}));
  const cast=enter(g,si,{qi:300});assert.equal(cast.receipt.events[0].grantFrame,833);
  let a=cast.state;assert.equal(a.qi,0);
  const v={fighterId:"naruto",actorSymbol:737,x:x+40*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  while(a.frame!==1){
   assert(!resolve({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false}));
   a=step(a,{animation:true,worldRan:!a.casterOnly}).state;
   assert.equal(a.x,x);assert.equal(a.y,floor.y);
  }
 }
});
