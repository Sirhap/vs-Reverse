import test from "node:test";
import assert from "node:assert/strict";
import {createStockGroundDashShadowPainter,tintStockGroundDashShadowPixels} from "../core/stock-ground-dash-shadow-paint.mjs";

test("original RGB offsets saturate each channel without multiplying pixels or alpha",()=>{
  const rgba=new Uint8ClampedArray([230,199,255,255, 51,10,90,96, 14,22,199,0]);
  assert.deepEqual([...tintStockGroundDashShadowPixels(rgba,[-200,-200,-200])],
    [30,0,55,255, 0,0,0,96, 14,22,199,0]);
  assert.deepEqual([...tintStockGroundDashShadowPixels(rgba,[255,0,0])],
    [255,199,255,255, 255,10,90,96, 14,22,199,0]);
  assert.deepEqual([...rgba],[230,199,255,255, 51,10,90,96, 14,22,199,0]);
  assert.throws(()=>tintStockGroundDashShadowPixels(rgba,[1,2,300]),TypeError);
  assert.throws(()=>createStockGroundDashShadowPainter({images:{}}),TypeError);
});
