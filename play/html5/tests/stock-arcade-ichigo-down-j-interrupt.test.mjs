import test from "node:test";
import assert from "node:assert/strict";
import {enterStockSakuraJ1,stepStockSakuraJ1} from "../core/stock-sakura-j1.mjs";
import {readIchigoDownJHitVO} from "../core/stock-ichigo-down-j.mjs";
import {startStockArcadeIchigoDownJFly,advanceArcadeGroundUFly,startArcadeGroundUFly} from "../core/stock-arcade-ground-u-fly.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

function fixture(dir=1) {
 let s=enterStockSakuraJ1({id:"sakura",pose:"idle",frame:1,x:590,y:570,facing:-dir,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true,enabled:true,preempted:false});
 for(let i=0;i<11;i++)s=stepStockSakuraJ1(s,{},{animation:true});
 const v={...s,slot:"p2",active:"attack",actionLabel:"砍1",cachedBodyFrame:169,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hitGap:0,isAllowBeHit:true,hp:920,qi:11.5,energy:100,vec2X:0,vec2Y:0,
  strike:{},hurt:null,actionGrants:{attack:"砍2",skill:"招1"}};
 const h={sourceAction:"ichigo-down-j",attacker:"ichigo",target:"sakura",frame:197,power:80,hitVO:readIchigoDownJHitVO(197),hpBefore:920,hpAfter:840,pushX:8*dir,wall:false,recoil:null};
 return {s,v,h};
}
test("actual #629 F169 J1 receives #642 F197 signed 80 launch, loses old strike and returns to native idle",()=>{
 for(const dir of [1,-1]){
  const {s,v,h}=fixture(dir);
  let a=startStockArcadeIchigoDownJFly(v,h,s);assert(a);
  assert.equal(a.active,"ground-u-fly");assert.equal(a.actionState,22);assert.equal(a.frame,932);assert.equal(a.hp,840);assert.equal(a.qi,17.9);
  assert.equal(a.energy,100);assert.equal(a.hitGap,4);assert.equal(a.isAllowBeHit,false);assert.equal(a.strike,null);
  assert.equal(a.hurt,null);assert.equal(a.cancelOpen,false);assert.deepEqual(a.actionGrants,{});assert.equal(a.vecX,8*dir);assert.equal(a.vecY,0);assert.equal(a.flyLeft,15);assert.equal(a.facing,-dir);
  assert.equal(v.strike!==null,true);assert.equal(v.frame,169);assert.equal(v.hp,920);
  const seen=new Set(),events=[],cam={zoom:1.2};let hitGapZero=false;
  for(let i=0;i<220&&a.pose!=="idle";i++){
   a=advanceArcadeGroundUFly(a,{animation:i%2===0,camera:cam},XIANSHI_STAGE,(...e)=>events.push(e[0]));
   assert.equal(a.strike,null);seen.add(a.frame);
   if(a.hitGap===0){assert.equal(a.isAllowBeHit,true);hitGapZero=true;}
  }
  assert.equal(a.pose,"idle");assert.equal(a.active,"move");assert.equal(a.frame,1);assert.equal(a.hp,840);assert(hitGapZero);
  assert([945,952,953,961,968,976,981,1].every(f=>seen.has(f)));
  assert(![170,171,172,182,186].some(f=>seen.has(f)));
  assert.deepEqual(events,[543,261]);
 }
});
test("interrupt proof requires genuine matching post-contact J1, exact first window and ordinary living floor",()=>{
 const {s,v,h}=fixture();
 assert.equal(startStockArcadeIchigoDownJFly(v,h),null);
 assert.equal(startStockArcadeIchigoDownJFly(v,h,{...s}),null);
 assert.equal(startStockArcadeIchigoDownJFly(v,h,stepStockSakuraJ1(s,{},{animation:true})),null);
 for(const p of [{pose:"j2"},{frame:168},{cachedBodyFrame:168},{actionState:40},{active:"sakura-skill2"},{strike:null},{slot:"p1"},{id:"sasuke"},{actorSymbol:642},{isTouchSide:true},{grounded:false},{inAir:true},{isTouchBottom:false},{steel:true},{defending:true},{hurtOverride:true},{hitGap:1},{isAllowBeHit:false},{hp:80}]){
  assert.equal(startStockArcadeIchigoDownJFly({...v,...p},h,s),null,JSON.stringify(p));
 }
 for(const p of [{frame:201},{frame:196},{hitVO:{...h.hitVO}},{power:81},{hpAfter:0},{wall:true},{recoil:1},{sourceAction:"ichigo-air-u"}])assert.equal(startStockArcadeIchigoDownJFly(v,{...h,...p},s),null,JSON.stringify(p));
 assert.equal(startArcadeGroundUFly(v,{power:80,hitType:5,facing:1}),null);
});
