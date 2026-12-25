import {pollStockRukiaShikaiDownJ} from "../core/stock-rukia-shikai-down-j.mjs";
import {pollStockRukiaShikaiDownU} from "../core/stock-rukia-shikai-down-u.mjs";
import {createStockGuard,RUKIA_SHIKAI_GUARD_PROFILE} from "../core/stock-guard.mjs";
import {pollStockRukiaShikaiSuperBisha} from "../core/stock-rukia-shikai-super-bisha.mjs";
import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiGuardReturn,enterStockRukiaShikaiHurt} from "../core/stock-rukia-shikai-host.mjs";
import {enterStockGuardNarutoJ1,stepStockGuardNarutoJ1} from "../core/stock-rukia-guard.mjs";
import {enterStockRukiaShikaiGuard,stepStockRukiaShikaiGuard,readStockRukiaShikaiGuardBody,resolveStockRukiaShikaiGuardContact,applyStockRukiaShikaiGuardContact} from "../core/stock-rukia-shikai-guard.mjs";
function host(facing){const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;
 for(let i=0;i<8;i++)s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;}
function attack(dir){let a=enterStockGuardNarutoJ1({...createStockWalk("naruto",{x:400+40*dir,y:570,facing:-dir}),grounded:true,alive:true});
 while(a.frame<132)a=stepStockGuardNarutoJ1(a,{animation:true});return a;}
function guard(h,energy,warm=true){
 let a=enterStockRukiaShikaiGuard(h,{hp:1000,energy,qi:0,energyCooldown:24,energyOverLoad:false});
 a=stepStockRukiaShikaiGuard(a,{down:true},{animation:true}).state;
 if(warm)while(!(a.frame===929&&a.defenseActive))a=stepStockRukiaShikaiGuard(a,{down:true},{animation:true}).state;
 return a;
}
test("transformed #952 original cold/front/rear guard, exact 4-energy/3HP break boundary and sticky release",()=>{
 for(const dir of [-1,1]){
  const h=host(dir),att=attack(dir);assert(!enterStockRukiaShikaiGuard({...h},{hp:1000,energy:100,qi:0}));
  const cold=guard(h,100,false);assert.equal(cold.frame,927);assert(!cold.defenseActive);assert(readStockRukiaShikaiGuardBody(cold));
  const early=resolveStockRukiaShikaiGuardContact(att,cold,{animation:true});assert(early&&early.kind==="hit"&&early.hpAfter===980);
  const v=guard(h,4);assert.equal(v.defenseType,0);assert(v.defenseActive&&v.frame===929);const cancel=pollStockRukiaShikaiSuperBisha(v,{down:true,super:true},{qi:300});assert(cancel&&cancel.receipt.events[0].from==="shikai-guard"&&cancel.state.qi===0&&!cancel.state.defenseActive);
  const block=resolveStockRukiaShikaiGuardContact(att,v,{animation:true});assert(block&&block.kind==="block"&&block.hpAfter===999&&block.energyAfter===0&&block.guardFx.symbolId===571);
  let b=applyStockRukiaShikaiGuardContact(v,block);assert(b&&b.defenseHiting&&b.defenseHold===5);assert(!pollStockRukiaShikaiSuperBisha(b,{down:true,super:true},{qi:300}));assert(!applyStockRukiaShikaiGuardContact(v,block));
  for(let i=0;i<90&&b.pose!=="idle";i++)b=stepStockRukiaShikaiGuard(b,{down:false},{animation:true}).state;
  const back=acceptStockRukiaShikaiGuardReturn(b).state;assert.equal(back.frame,1);assert.equal(back.idleChildFrame,2);assert(!back.defenseActive);
  const rear=resolveStockRukiaShikaiGuardContact(att,guard(host(-dir),100),{animation:true});assert(rear&&rear.kind==="hit"&&rear.hpAfter===980);
  const exhausted=guard(h,3),br=resolveStockRukiaShikaiGuardContact(att,exhausted,{animation:true});assert(br&&br.kind==="break"&&br.hpAfter===997&&br.energyAfter===0&&br.breakFx.symbolId===679);
  let hurt=enterStockRukiaShikaiHurt(exhausted,br).state;assert.equal(hurt.frame,950);for(let i=0;i<42;i++)hurt=stepStockRukiaShikaiHost(hurt,{animation:true}).state;
  assert.equal(hurt.phase,"hurt");hurt=stepStockRukiaShikaiHost(hurt,{animation:true}).state;assert.equal(hurt.phase,"idle");
 }
});

test("Original #952 shared guard profile accepts only both actual roles and preserves FighterVO id",()=>{
 for(const id of ["rukia","rukia_shijie"]){
   const s=createStockGuard({fighterId:id,actorSymbol:952,x:400,y:570,facing:1},{profile:RUKIA_SHIKAI_GUARD_PROFILE});
   assert.equal(s.id,id);assert.equal(s.fighterId,id);assert.equal(s.actorSymbol,952);
 }
 for(const [fighterId,actorSymbol] of [["rukia_shijie",499],["naruto",952]])assert.throws(()=>createStockGuard({fighterId,actorSymbol,x:400,y:570,facing:1},{profile:RUKIA_SHIKAI_GUARD_PROFILE}));
});

test("only an authentic, non-stunned defense may grant source skill1 and zhao2",()=>{
 const a=host(1),g=guard(a,100),att=attack(1),blocked=applyStockRukiaShikaiGuardContact(g,resolveStockRukiaShikaiGuardContact(att,g,{animation:true}));
 let recovery=g;while(recovery.pose==="guard")recovery=stepStockRukiaShikaiGuard(recovery,{down:false},{animation:true}).state;
 assert.equal(recovery.frame,932);
 for(const [action,key] of [[pollStockRukiaShikaiDownJ,"attack"],[pollStockRukiaShikaiDownU,"skill"]]){
  const held={down:true,[key]:true},entry=action(g,held);assert.equal(entry?.receipt.events[0].grantFrame,929);assert(!entry.state.defenseActive&&!entry.state.isDefensing);
  assert.equal(action(recovery,held)?.receipt.events[0].grantFrame,932);
  assert.equal(action({...g},held),null);assert.equal(action(blocked,held),null);assert.equal(action(g,held,{enabled:false}),null);
 }
});
