import assert from "node:assert/strict";
import test from "node:test";
import {createStockGroundDashFx,isVerifiedStockGroundDashFx,stockGroundDashSourceFrame,STOCK_GROUND_DASH_CUE}
  from "../core/stock-ground-dash-fx.mjs";

test("ground dash effect duplicates launch F1 then removes at exact source F19",()=>{
  assert.deepEqual(Array.from({length:21},(_,age)=>stockGroundDashSourceFrame(age)),
    [1,1,...Array.from({length:17},(_,i)=>i+2),null,null]);
  for(const invalid of [-1,.5,Infinity,"1",NaN])assert.equal(stockGroundDashSourceFrame(invalid),null);
});

test("ordinary launch is F35 / XG_rush #386 / shared snd_dash_air #18, never a fabricated pack",()=>{
  assert.deepEqual(STOCK_GROUND_DASH_CUE,{frame:35,effectId:386,soundId:18});
  const fake={image:{},frames:[],audio:{18:{}}};
  assert.equal(isVerifiedStockGroundDashFx(fake),false);
  assert.throws(()=>createStockGroundDashFx(fake,{playSound(){},acceptLaunch:()=>true}),TypeError);
});

test("the air effect uses #365's two extra frames but the same #18 sound",async()=>{
  const {stockAirDashSourceFrame,STOCK_AIR_DASH_CUE}=await import("../core/stock-ground-dash-fx.mjs");
  assert.deepEqual(STOCK_AIR_DASH_CUE,{frame:35,effectId:365,soundId:18});
  assert.deepEqual(Array.from({length:23},(_,age)=>stockAirDashSourceFrame(age)),
    [1,1,...Array.from({length:19},(_,i)=>i+2),null,null]);
  for(const invalid of [-1,.5,Infinity,"1",NaN])assert.equal(stockAirDashSourceFrame(invalid),null);
});
