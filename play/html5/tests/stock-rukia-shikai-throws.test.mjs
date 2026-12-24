import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiThrowReturn} from "../core/stock-rukia-shikai-host.mjs";
import {enterStockRukiaThrow as enter,stepStockRukiaThrow as step,readStockRukiaThrowMarker as marker,readStockRukiaShikaiThrowBody as body} from "../core/stock-rukia-throws.mjs";
import {resolveStockRukiaThrowHit as hit,beginStockNarutoThrowHeld as begin,stepStockNarutoThrowHeld as hold,stockThrowJReaction as jab,stockThrowMidReaction as mid} from "../core/stock-rukia-throw-hit.mjs";
import {beginStockNarutoThrowFly} from "../core/stock-naruto-ground-u-fly.mjs";
const v0=(x,f)=>({id:"naruto",fighterId:"naruto",actorSymbol:737,x,y:570,facing:f,alive:true,hp:1000,hpMax:1000,pose:"idle",frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hitGap:0,grounded:true,inAir:false,canBeHit:true,allowLoseHP:true,steel:false,defending:false,hurtOverride:false,flatDefense:0,defenseRate:1,isTouchSide:false});
function host(facing){let w=pollStockRukiaWanKai(createStockRukiaWalk({x:410,y:570,facing}),{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;
 return stepStockRukiaShikaiHost(s,{animation:true}).state;
}
test("signed #952 throws preserve both facings, exact five source marker windows and real airborne finish ownership",()=>{
 for(const f of [1,-1])for(const two of [false,true]){
  const h=host(f),b0=v0(h.x+19*f,-f),keys={right:true},opts={ownerWarm:true,targetWarm:true,qi:100,[two?"skillBuffer":"attackBuffer"]:{left:6}};
  assert(!enter({...h},b0,keys,opts));assert(!enter(h,{...b0,x:h.x+90*f},keys,opts));assert(!enter(h,{...b0,inAir:true,y:565},keys,opts));assert(!enter(h,b0,{},opts));
  let a=enter(h,b0,keys,opts).state,b=b0;const markers=[],contacts=[],events=[];
  assert.equal(a.frame,two?557:532);assert(!body(a));
  while(a.phase==="throw"){
   const n=step(a,{animation:true});a=n.state;events.push(...n.receipt.events);
   if(b.phase==="throw-held")b=hold(b,true);else if(mid.ownsVictim(b))b=mid.step(b,{animation:true}).state;else if(jab.ownsVictim(b))b=jab.step(b,{animation:true}).state;
   if(a.phase==="throw")assert(body(a)&&!body({...a}));
   if(!marker(a))continue;markers.push(a.frame);const call=v=>hit({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false}),c=call(b);if(!c)continue;
   contacts.push([c.sourceFrame,c.hitType,c.rawDamage,c.hurtVelocity]);
   if(c.hitType===11)b=begin(b,c);else if(c.hitVO.id==="sh21"){assert.equal(c.effect.symbolId,519);b=mid.begin(b,c).state;}
   else if(two){assert.equal(c.effect.symbolId,765);assert(!call({...b}));assert(beginStockNarutoThrowFly(b,c));break;}
   else {assert.equal(c.effect.symbolId,765);b=jab.begin(b,c).state;}
  }
  assert.deepEqual(contacts,two?[[558,11,0,{x:0*f,y:0}],[566,1,50,{x:5*f,y:-11}],[570,8,100,{x:10*f,y:-13}]]:[[533,11,0,{x:0*f,y:0}],[539,8,50,{x:5*f,y:0}]]);
  while(a.phase==="throw"){a=step(a,{animation:true}).state;if(marker(a))markers.push(a.frame);}
  assert.deepEqual(markers,two?[558,559,566,567,569,570]:[533,534,539,540]);assert.equal(a.qi,two?120:110);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[two?564:537,142],[two?564:537,143]]);
  assert.equal(acceptStockRukiaShikaiThrowReturn(a).state.actorSymbol,952);assert(!acceptStockRukiaShikaiThrowReturn({...a}));
 }
});
