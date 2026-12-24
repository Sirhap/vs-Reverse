import {pollStockRukiaShikaiDownJ} from "../core/stock-rukia-shikai-down-j.mjs";
import {pollStockRukiaShikaiUpU} from "../core/stock-rukia-shikai-up-u.mjs";
import {pollStockRukiaShikaiUpJ} from "../core/stock-rukia-shikai-up-j.mjs";
import {pollStockRukiaShikaiGroundU} from "../core/stock-rukia-shikai-ground-u.mjs";
import {pollStockRukiaShikaiGroundBisha} from "../core/stock-rukia-shikai-ground-bisha.mjs";
import {pollStockRukiaShikaiSuperBisha} from "../core/stock-rukia-shikai-super-bisha.mjs";
import assert from "node:assert/strict";import test from "node:test";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost as walk} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiJ1 as enter,stepStockRukiaShikaiJ1 as step,readStockRukiaShikaiJ1Body as body,isStockRukiaShikaiJ1Return as back,applyStockRukiaShikaiJ1Recoil as recoil} from "../core/stock-rukia-shikai-j1.mjs";
import {resolveStockRukiaShikaiJ1Hit as hit,stockShikaiJ1NarutoHurt as rx} from "../core/stock-rukia-shikai-j1-hit.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect} from "../core/stock-second-j.mjs";
function form(face){
 const born=createStockRukiaWalk({x:400,y:570,facing:face});assert.equal(enter(born,{attack:true}),null);
 let s=pollStockRukiaWanKai(born,{attack:true,jump:true},{qi:300}).motion.state;
 while(s.frame!==1097)s=stepStockRukiaWanKai(s,{animation:true}).state;
 s=acceptStockRukiaShikaiHandoff(s).state;while(s.phase==="opening"){assert.equal(enter(s,{attack:true}),null);s=walk(s,{animation:true}).state;}
 return s;
}
test("Only transformed neutral J: spend old walking movement, immediate raw 18/1.8, true first marker, F160 grants, F171 return",()=>{
 for(const face of [-1,1]){
   const host=form(face);
   for(const flag of ["up","down","left","right","dash","jump","super","skill","assist"])assert.equal(enter(host,{attack:true,[flag]:true}),null);
   assert.equal(enter({...host},{attack:true}),null);
   for(const p of [host,walk(host,{left:face===-1,right:face===1,animation:true}).state]){
     const first=enter(p,{attack:true}).state;assert.deepEqual([first.frame,first.x,first.vecX,first.dampingX],[151,p.x+p.vecX*.5,face*18,1.8]);
     assert.equal(body(first),null);const half=step(first).state;assert.equal(half.x,first.x+9*face);assert.equal(half.vecX,16.2*face);
     assert.equal(step(half,{animation:true,worldRan:false}).state,half);assert.throws(()=>step({...half}));
     assert.equal(enter(p,{attack:true},{animation:true}).state.frame,152);
     let s=half;const active=[],grants=[],events=[];
     while(!back(s)){
       const q=step(s,{animation:true});s=q.state;events.push(...q.receipt.events);
       if(s.attackActive)active.push(s.frame);if(s.actionGrants.attack)grants.push(s.frame);
       if(s.frame!==171){const bbox=body(s);assert(bbox.width>21&&bbox.width<22);}
     }
     assert.deepEqual(active,[155,156]);assert.deepEqual(events.map(e=>[e.type,e.frame,e.soundId]),[["swing",154,72],["shikai-j1-end",171,undefined]]);
     assert.deepEqual(grants,Array.from({length:11},(_,i)=>160+i));assert(back(s)&&!back({...s}));assert.throws(()=>step(s));
   }
 }
});
test("Fresh #952 k1 catches only positive area, carries KAN heat/qi into authenticated #737 300ms grounded hurt; reject unsupported states",()=>{
 for(const face of [-1,1]){
   let s=enter(form(face),{attack:true}).state;while(s.frame<155)s=step(s,{animation:true}).state;
   const local=stockSecondJWorldRect(readNarutoSecondJTargetBody(1),{x:0,y:570,facing:-face});
   const left=s.x+(face===1?-8.3:8.3-1319*63444/65536/20),w=1319*63444/65536/20;
   const x=face===1?left+w-local.left:left-local.right;
   const v={fighterId:"naruto",id:"naruto",actorSymbol:737,y:570,x:x-face*.01,facing:-face,frame:1,cachedBodyFrame:1,
     grounded:true,inAir:false,alive:true,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true,allowLoseHP:true,
     defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,isTouchSide:false};
   const args={attacker:s,victim:v,animationTick:true,opposingPair:true,counterContact:false};
   for(const c of [{attacker:{...s}},{attacker:step(step(s,{animation:true}).state,{animation:true}).state},{animationTick:false},{counterContact:true},{opposingPair:false}])assert.equal(hit({...args,...c}),null);
   for(const vv of [{x:x+face*.01},{cachedBodyFrame:null},{hp:30},{actorSymbol:952},{defending:true},{y:480},{hitGap:1}])assert.equal(hit({...args,victim:{...v,...vv}}),null);
   const wall=hit({...args,victim:{...v,isTouchSide:true}});assert.equal(recoil(s,{...wall}),s);
   const bounced=recoil(s,wall);assert.equal(bounced.vec2X,-3*face*1.4);assert.equal(recoil(s,wall),s);
   const c=hit(args);assert.equal(recoil(s,c),s);assert.equal(c.hitVO.id,"k1");assert(Math.abs(c.hitRect.width-.01)<1e-6);assert.equal(c.attackRect.top,s.y-72.2);
   assert.deepEqual([c.hpAfter,c.hitType,c.effect.symbolId,c.effect.soundId,c.effect.freezeMs,c.effect.defaultFreezeCounter,c.ownerQiDelta,c.targetQiDelta],[970,1,519,27,50,3,30*.17,30*.08]);
   assert.equal(rx.begin({...v},c),null);assert.equal(rx.begin(v,{...c}),null);
   let h=rx.begin(v,c).state;assert.equal(rx.begin(v,c),null);assert.deepEqual([h.frame,h.hp,h.vecX,h.vecY,h.hitGap,h.cachedBodyFrame],[1033,970,3*face,0,4,null]);
   assert.equal(rx.step(h,{animation:true,worldRan:false}).state,h);const xx=h.x;
   for(let i=1;i<=13;i++){h=rx.step(h,{animation:true}).state;
      if(i===1){assert(Math.abs(h.x-(xx+1.5*face))<1e-9);assert.equal(h.cachedBodyFrame,1034);}
      if(i===4)assert(h.canBeHit&&h.hitGap===0);if(i===12)assert.equal(h.frame,1040);}
   assert.deepEqual([h.phase,h.frame,h.cachedBodyFrame,h.hp],["idle",1,null,970]);
 }
});

test("source each sword callback has only its own exact six distinct special grants and refuses copied states",()=>{
 const choices=[
  [pollStockRukiaShikaiSuperBisha,{down:true,super:true},{qi:300},798,[[190,197]]],
  [pollStockRukiaShikaiDownJ,{down:true,attack:true},{},292,[[190,197],[222,227]]],
  [pollStockRukiaShikaiUpU,{up:true,skill:true},{},492,[[222,227]]],
  [pollStockRukiaShikaiGroundBisha,{super:true},{qi:100},593,[[259,265]]],
  [pollStockRukiaShikaiUpJ,{up:true,attack:true},{target:{x:550,y:570}},353,[[259,265]]],
  [pollStockRukiaShikaiGroundU,{skill:true},{},399,[[160,171],[259,265]]],
 ];
 for(const facing of [-1,1])for(const chain of [1,2,3,4]){
  let a=enter(form(facing),{attack:true}).state;
  while(a.chainIndex!==chain)a=step(a,{animation:true,held:{attack:true}}).state;
  while(!back(a)){
   for(const [poll,held,opts,start,ranges] of choices){
    const ready=ranges.some(([start,end])=>a.frame>=start&&a.frame<end),q=poll(a,held,opts);
    assert.equal(!!q,ready);assert(!poll({...a},held,opts));
    if(q){assert.equal(q.state.frame,start);const e=q.receipt.events[0];assert.equal(e.grantFrame,a.frame);assert.equal(e.from,"shikai-j1");}
   }
   assert(!pollStockRukiaShikaiGroundBisha(a,{super:true},{qi:99}));assert(!pollStockRukiaShikaiSuperBisha(a,{down:true,super:true},{qi:299}));
   a=step(a,{animation:true}).state;
  }
 }
});
