import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as effect from "../core/stock-hit-effect-freeze.mjs";

test("same-callback EffectCtrl retains the last positive authored effect, not max or last zero",()=>{
 const source=readFileSync(new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/ctrl/EffectCtrl.as",import.meta.url),"utf8");
 const freeze=source.match(/public function freeze\(param1:int\)[\s\S]*?(?=private function)/)[0];
 assert.match(freeze,/if\(param1 < 1\)\s*\{\s*return;/);
 assert.match(freeze,/_freezeFrame = _loc2_;/);
 const cases=[[[5,1],3],[[1,5],24],[[5,0],24],[[0,1,10],3],[[0,10],0],[[],0]];
 for(const [types,ticks] of cases){
  assert.equal(effect.stockLastContactEffectFreezeFrames?.(types.map(hitType=>({kind:"hit",hitType}))),ticks,JSON.stringify(types));
 }
});


test("ordered body clock readiness keeps special, steel, guard and detached receipts out",()=>{
 const ok=effect.stockOrdinaryBodyEffectSample;
 const hitVO={id:"kj1",hitType:5,isBreakDef:true},rect={x:1,y:1,width:2,height:2};
 const plain={hitVO,rect};
 assert(ok(plain));assert(ok({rect,steel:false,hitVO}));assert(ok({...plain,ordinaryBodyHit:true}));
 const no=[
  {...plain,steel:true},{...plain,kind:"block"},{...plain,kind:"break"},
  {...plain,detachedSymbol:283},{...plain,energyBurst:true},{...plain,renjiCounter:true},
  {...plain,hitVO:{id:"sh1",hitType:11,isBreakDef:true}},
  {...plain,hitVO:{id:"cbs",hitType:5,isBreakDef:false}},
  {...plain,hitVO:{...hitVO,isBisha:true}},
  {...plain,ordinaryBodyHit:false},
 ];
 for(const q of no)assert.equal(ok(q),false,JSON.stringify(q));
});

test("ordinary current-owner sourceFrame is accepted; unverified frame or detached proof is not",()=>{
 const sample={hitVO:{id:"kj2",hitType:6,isBreakDef:false},rect:{x:1,y:1,width:2,height:2},sourceFrame:359};
 const ok=effect.stockOrdinaryBodyEffectSample;
 assert(ok(sample,359));
 for(const frame of [undefined,null,false,0,358,360,"359",NaN])assert.equal(ok(sample,frame),false,String(frame));
 for(const frame of [undefined,null,false,0,"359",NaN])assert.equal(ok({...sample,sourceFrame:frame},frame),false);
 assert.equal(ok({...sample,detachedSymbol:283},359),false);
 assert.equal(ok({...sample,steel:true},359),false);
 assert.equal(ok({...sample,energyBurst:true},359),false);
});
