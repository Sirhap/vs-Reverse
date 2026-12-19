import test from "node:test";
import assert from "node:assert/strict";
import {createRoundOpeningPaint} from "../core/local-duel-opening-paint.mjs";

test("opening painter selects native round-glyph variants and draws exactly one trusted source crop", () => {
  const calls=[],atlas={width:2047,height:2519};
  const ctx={drawImage(...args){calls.push(args)}};
  const pack={state:"verified",atlas};
  const pattern={sx:290,sy:278,sw:242,sh:104,x:282,y:200.1,width:242,height:104};
  const paint=createRoundOpeningPaint(ctx,pack,(_,frame,round)=>{
    if(frame===54) assert.equal(round,2);
    if(frame===88) return {blank:true};
    return pattern;
  });
  assert.equal(paint({rootFrame:54,round:2}).rootFrame,54);
  assert.deepEqual(calls[0],[atlas,290,278,242,104,282,200.1,242,104]);
  assert.equal(paint({rootFrame:88,round:2,rootIntentionalBlank:true}),null);
  assert.equal(paint({rootFrame:88,round:2,actionEnabled:true}),null);
  assert.equal(calls.length,1);
});
