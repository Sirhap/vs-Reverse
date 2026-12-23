import assert from "node:assert/strict";import test from "node:test";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff as accept,stepStockRukiaShikaiHost as step,isStockRukiaShikaiHost as is,readStockRukiaShikaiBody as body} from "../core/stock-rukia-shikai-host.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
function enter(face){const p=createStockRukiaWalk({x:177,y:stage.playerBottom,facing:face});
 let s=pollStockRukiaWanKai(p,{attack:true,jump:true},{qi:300}).motion.state;
 while(s.frame<1097){assert.equal(accept(s),null);s=stepStockRukiaWanKai(s,{animation:true,worldRan:!s.casterOnly}).state;}
 assert.equal(accept({...s}),null);return accept(s);
}
test("F1097 relinks same roster and anchor to native #952 opening, not to a fresh separate roster or instant idle",()=>{
 for(const facing of [1,-1]){
  let {state:s,receipt}=enter(facing);assert.deepEqual([s.id,s.actorSymbol,s.facing,s.x,s.actionState,s.frame],["rukia",952,facing,177,50,1035]);
  assert(is(s)&&!is({...s}));assert.throws(()=>step({...s}));assert.equal(accept(s),null);
  const log=[...receipt.events];const visible=[];
  for(let f=1035;f<=1095;f++){
   assert.equal(s.frame,f);visible.push(f);assert.equal(body(s),null);assert.equal(s.casterOnly,f<1085);
   assert.equal(step(s,{paused:true,animation:true}).state,s);
   if(f>=1085)assert.equal(step(s,{animation:true,worldRan:false}).state,s);
   const q=step(s,{animation:true,worldRan:f>=1085,constrainedX:179});
   assert.equal(q.state.x,f<1085?177:179);log.push(...q.receipt.events);s=q.state;
  }
  assert.equal(visible.length,61);assert.deepEqual(log.map(e=>[e.type,e.frame]),[["shikai-start",1035],["shikai-voice",1037],["wankai-end",1085],["shikai-idle",1]]);
  assert.deepEqual(log[1].sounds,[330,651]);assert.equal(log.at(-1).callbackFrame,1096);
  assert.deepEqual([s.phase,s.actorSymbol,s.frame,s.idleChildFrame,s.actionState],["idle",952,1,3,0]);
  assert.equal(body({...s}),null);const b=body(s);assert(b.width>21&&b.width<22&&b.height>44&&b.height<45);
  assert.equal(b.x,179+(facing>0?-11.35:11.35-b.width));
  const phases=[];for(let i=0;i<12;i++){s=step(s,{animation:true,targetX:0}).state;phases.push(s.idleChildFrame);assert.equal(s.frame,1);}
  assert.deepEqual(phases,[4,5,6,7,8,9,10,11,12,1,2,3]);assert.equal(s.facing,-1);
 }
});
