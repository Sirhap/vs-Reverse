import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaGuardPose,stepStockRukiaGuardPose} from "../core/stock-rukia-guard.mjs";
import {enterStockRukiaDownJ} from "../core/stock-rukia-down-j.mjs";
import {enterStockRukiaDownU} from "../core/stock-rukia-down-u.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost} from "../core/stock-rukia-shikai-host.mjs";
import {enterStockRukiaShikaiGuard,stepStockRukiaShikaiGuard} from "../core/stock-rukia-shikai-guard.mjs";
import {pollStockRukiaShikaiDownJ} from "../core/stock-rukia-shikai-down-j.mjs";
import {pollStockRukiaShikaiDownU} from "../core/stock-rukia-shikai-down-u.mjs";
const walk=()=>createStockRukiaWalk({x:400,y:570,facing:1});
function gigai(){
 let p=enterStockRukiaGuardPose(walk(),{hp:1000,energy:100,qi:299});
 for(let i=0;i<6;i++)p=stepStockRukiaGuardPose(p,{down:true,animation:true}).state;
 assert(p.defenseActive);return p;
}
function shikai(){
 let w=pollStockRukiaWanKai(walk(),{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let p=acceptStockRukiaShikaiHandoff(w).state;while(p.phase==="opening")p=stepStockRukiaShikaiHost(p,{animation:true}).state;
 p=enterStockRukiaShikaiGuard(p,{hp:1000,energy:100,qi:299});
 for(let i=0;i<6;i++)p=stepStockRukiaShikaiGuard(p,{down:true},{animation:true}).state;
 assert(p.defenseActive);return p;
}
for(const [id,guard,j,u,frames] of [[499,gigai,enterStockRukiaDownJ,enterStockRukiaDownU,[251,385]],[952,shikai,pollStockRukiaShikaiDownJ,pollStockRukiaShikaiDownU,[292,442]]])
 test("native #"+id+" guard retained slots and insufficient super falls through",()=>{
  const g=guard(),jKeys={down:true,attack:true,jump:true,skill:true},uKeys={up:true,down:true,skill:true,jump:true};
  assert.equal(j(g,jKeys,{qi:299}).state.frame,frames[0]);assert.equal(u(g,uKeys,{qi:299}).state.frame,frames[1]);
  for(const [fn,k,f] of [[j,jKeys,frames[0]],[u,uKeys,frames[1]]]){
   assert.equal(fn(g,{...k,super:true},{qi:300}),null);
   assert.equal(fn(g,{...k,super:true},{qi:299}).state.frame,f);
   assert.equal(fn({...g},k,{qi:299}),null);
   assert.equal(fn(g,{...k,assist:true},{qi:299}),null);
  }
 });
test("true Gigai neutral transformation still takes precedence and costs all 300; low qi rejects",()=>{
 const h={attack:true,jump:true};assert.equal(pollStockRukiaWanKai(walk(),h,{qi:300}).motion.state.frame,1077);
 assert.equal(pollStockRukiaWanKai(walk(),h,{qi:299}).reason,"insufficient-qi");
 assert.equal(pollStockRukiaWanKai(gigai(),{...h,down:true},{qi:300}),null);
});
