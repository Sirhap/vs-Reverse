import test from "node:test";import assert from "node:assert/strict";
import {arcadeSaiThreshold,readArcadeSaiDecision} from "../core/stock-arcade-sai-assist.mjs";
test("authored assist threshold for each TARGET state and all six settings; zero never passes even roll zero",()=>{
  for(const s of [-1,0,10,11,12,13,14,16,20,21,22,23,40]){
    const expected=s===20?[0,.02,.05,.1,.3,.5]:s===12||s===13?[0,0,0,0,0,0]:[0,.02,.05,.05,0,0];
    assert.equal(arcadeSaiThreshold(0,s),expected[0]);
    for(const [i,t] of expected.entries()){
      assert.equal(arcadeSaiThreshold(i+1,s),t);
      assert.equal(readArcadeSaiDecision(i+1,s,t/10).assist,false);
      assert.equal(readArcadeSaiDecision(i+1,s,0).assist,t>0);
      if(t>0)assert.equal(readArcadeSaiDecision(i+1,s,t/10-Number.EPSILON).assist,true);
    }
  }
  for(const r of [-1,1,NaN,Infinity])assert.throws(()=>readArcadeSaiDecision(1,0,r));
});
