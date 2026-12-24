import test from "node:test";
import assert from "node:assert/strict";
import {startArcadeGroundUFly,startArcadeGroundUDeathActor,advanceArcadeGroundUFly,staysOnArcadeFlyFloor} from "../core/stock-arcade-ground-u-fly.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const victim={id:"kakashi",alive:true,pose:"idle",inAir:false,isFighter:true,isTouchBottom:true,isTouchSide:false,
  x:500,y:570,frame:1,hp:500,qi:0,vecX:0,vecY:0,vec2X:0};
const hit={power:80,hitType:5,facing:1},camera={zoom:1.2};
test("living Kakashi's original F1210/F1214 move and stop spend eight half-speed ticks",()=>{
 for(const face of [-1,1]){
 const shot={...hit,facing:face};let a=startArcadeGroundUFly(victim,shot);assert(a&&a.hp===420);
 const marks=new Map(),events=[];
 for(let i=0;i<200&&a.pose!=="idle";i++){
   a=advanceArcadeGroundUFly(a,{animation:i%2===0,camera},XIANSHI_STAGE,(...e)=>events.push(e[0]));
   if(!marks.has(a.frame))marks.set(a.frame,[a.x,a.vecX,a.actionState]);
 }
 assert.equal(marks.get(1210)[1],-8*face);assert.equal(marks.get(1214)[1],0);
 assert.equal(marks.get(1214)[0]-marks.get(1210)[0],-32*face);
 assert.deepEqual(events,[543,261]);assert.equal(a.frame,1);assert.equal(a.hp,420);assert.equal(a.actionState,0);
 }
 for(const opt of [{...victim,hp:80},{...victim,alive:false},{...victim,id:"naruto"},{...victim,isTouchSide:true}])assert.equal(startArcadeGroundUFly(opt,hit),null);
 assert.equal(startArcadeGroundUFly(victim,{...hit,hitType:1}),null);
});

test("fatal candidate pose uses the down cel and never the living rise callback",()=>{
 let a=startArcadeGroundUDeathActor({...victim,id:"sasuke",hp:60},hit),seen=new Set();
 assert(a&&!a.alive&&a.hp===0);
 for(let i=0;i<300&&a.actionState!==30;i++){
   a=advanceArcadeGroundUFly(a,{animation:i%4===0,camera,speedPlus:.25},XIANSHI_STAGE,()=>{});
   seen.add(a.frame);
 }
 assert.equal(a.actionState,30);assert.equal(a.frame,835);assert(!seen.has(844));assert(seen.has(811)&&seen.has(826));
 assert.equal(advanceArcadeGroundUFly(a,{animation:true,camera},XIANSHI_STAGE,()=>{}),a);
 assert.equal(startArcadeGroundUDeathActor({...victim,hp:81},hit),null);
});

test("the platform cache may be cold during the original bounce but cannot switch platforms",()=>{
 const floor={xFrom:202.25,xTo:1415.1143035888672,y:315.05},a={flyFloor:floor};
 const v={x:700,y:309.8,inAir:true,platformContact:null};
 assert(staysOnArcadeFlyFloor(a,v));
 assert(staysOnArcadeFlyFloor(a,{...v,inAir:false,y:floor.y,platformContact:floor}));
 for(const q of [{...v,x:floor.xTo},{...v,y:floor.y+5.01},{...v,platformContact:{...floor}},{...v,inAir:false}])assert(!staysOnArcadeFlyFloor(a,q));
});

test("a living source fly replaces an actual prior warm hurt controller, retaining its underlying AI grants",()=>{
 const warm={...victim,pose:"hurt",active:"hurt",actionState:21,retainedGrant:"walk",retainedGrantFrame:13,hurt:{}};
 const a=startArcadeGroundUFly(warm,hit);
 assert.equal(a.hurt,null);assert.equal(a.retainedGrant,"walk");assert.equal(a.retainedGrantFrame,13);
 assert.equal(startArcadeGroundUFly({...warm,hurt:null},hit),null);
 const dead=startArcadeGroundUDeathActor({...warm,hp:60},hit);assert.equal(dead.alive,false);assert.equal(dead.hurt,null);assert.equal(dead.retainedGrant,"walk");
 assert.equal(startArcadeGroundUDeathActor({...warm,hp:60,hurt:null},hit),null);
});
