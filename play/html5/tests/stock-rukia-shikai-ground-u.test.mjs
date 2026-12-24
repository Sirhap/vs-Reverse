import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiGroundUReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiJ1,stepStockRukiaShikaiJ1} from "../core/stock-rukia-shikai-j1.mjs";
import {pollStockRukiaShikaiGroundU,stepStockRukiaShikaiGroundU,spawnStockRukiaShikaiBullet,stepStockRukiaShikaiBullet,resolveStockRukiaShikaiBullet,isStockRukiaShikaiBulletHit} from "../core/stock-rukia-shikai-ground-u.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("a single signed original ground-U F407 spawns one detached bullet, with original acceleration, mirrored offset and independent lifetime",()=>{
 for(const facing of [1,-1]){
  const h=host(facing);assert(!pollStockRukiaShikaiGroundU({...h},{skill:true}));assert(!pollStockRukiaShikaiGroundU(h,{skill:true,down:true}));
  let a=pollStockRukiaShikaiGroundU(h,{skill:true}).state,b,fire;
  const events=[];for(let i=0;i<29;i++){
   const next=stepStockRukiaShikaiGroundU(a,{animation:true});a=next.state;events.push(...next.receipt.events);
   for(const e of next.receipt.events)if(e.type==="shikai-u-fire"){assert(!spawnStockRukiaShikaiBullet({...e},1));b=spawnStockRukiaShikaiBullet(e,1);fire=e;assert(!spawnStockRukiaShikaiBullet(e,2));}
  }
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["shikai-u-qi",400],["shikai-u-swing",400],["shikai-u-swing",406],["shikai-u-fire",407],["shikai-u-end",428]]);
  assert.deepEqual([fire.x,fire.y,b.speed,b.hp],[400-25.55*facing-.55,469,10,200]);assert.equal(acceptStockRukiaShikaiGroundUReturn(a).state.frame,1);
  let r=stepStockRukiaShikaiBullet(b,{animation:false}).bullet;assert.equal(r.x,b.x+5*facing);assert.equal(r.speed,11);
  const v={fighterId:"naruto",actorSymbol:737,x:r.x+30*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,
    grounded:true,inAir:false,alive:true,canBeHit:true,hitGap:0,defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0,hpMax:1000,hp:1000,actionState:0};
  assert(!resolveStockRukiaShikaiBullet({...r},v,{animation:true}));assert(!resolveStockRukiaShikaiBullet(r,{...v,hp:0},{animation:true}));assert(!resolveStockRukiaShikaiBullet(r,{...v,x:v.x+300*facing},{animation:true}));
  const hit=resolveStockRukiaShikaiBullet(r,v,{animation:true});assert(hit&&isStockRukiaShikaiBulletHit(hit.contact,v));
  assert.equal(hit.contact.hpAfter,910);assert.equal(hit.contact.hitType,7);assert.equal(hit.contact.ownerQiDelta,9);assert.equal(hit.bullet.frame,10);
  r=hit.bullet;assert(!resolveStockRukiaShikaiBullet(r,v,{animation:true}));r=stepStockRukiaShikaiBullet(r,{animation:true}).bullet;assert.equal(r.frame,11);
  r=stepStockRukiaShikaiBullet(r,{animation:true}).bullet;assert.equal(r.frame,12);assert.equal(stepStockRukiaShikaiBullet(r,{animation:true}).event,"retire");
 }
});

test("only the authentic F160 and F259 neutral-U grants cancel the transformed sword chain",()=>{
 let a=pollStockRukiaShikaiJ1(host(1),{attack:true}).state;
 assert(!pollStockRukiaShikaiGroundU(a,{skill:true}));
 while(a.frame<160)a=stepStockRukiaShikaiJ1(a,{animation:true}).state;
 const grant=pollStockRukiaShikaiGroundU(a,{skill:true}).receipt.events[0];assert.equal(grant.grantFrame,160);assert.equal(grant.fromSwordGrant,true);
 while(a.frame!==259)a=stepStockRukiaShikaiJ1(a,{animation:true,held:{attack:true}}).state;
 assert.equal(pollStockRukiaShikaiGroundU(a,{skill:true}).receipt.events[0].grantFrame,259);
 assert(!pollStockRukiaShikaiGroundU({...a},{skill:true}));
});
