// Test-only wrapper contract. Synthetic observations here test the fixture's
// classification/refusal, NOT real R2 win, R3 loading, or any battle claim.
import test from 'node:test';import assert from 'node:assert/strict';import {runInNewContext} from 'node:vm';
import {installArcadeBleachThirdProbe} from './helpers/arcade-bleach-third-live.mjs';
function probe(){
 const window={};class Canvas{drawImage(){}}class Audio{start(){}};
 const context={window,CanvasRenderingContext2D:Canvas,AudioBufferSourceNode:Audio,addEventListener(){}};
 runInNewContext(`(${installArcadeBleachThirdProbe.toString()})()`,context);
 return {window,api:window.__bvnR3Fixture};
}
test('third source draw refuses wrong stage, missing real result witness, generic resume and wrong draw count',()=>{
 const {window,api}=probe(),stack='Error\n at initSingle (...)\n at advanceStockArcadeStage (...)';
 assert.equal(api.controlledRoll({stack,missionDraws:3}),null);
 window.bvnStockArcadeEvidence={mission:{index:1,p1:{fighter:'naruto'}},series:{winner:1,p1Wins:2,cause:'ko'},seriesClock:{sourceIndex:1}};
 for(const draw of [1,2,4])assert.equal(api.controlledRoll({stack,missionDraws:draw}),null);
 assert.equal(api.controlledRoll({stack:'at initSingle (...)\n at resumeStockArcadeSelection (...)',missionDraws:3}),null);
 assert.equal(api.controlledRoll({stack,missionDraws:3}),0);
 assert.deepEqual(JSON.parse(JSON.stringify(api.observe().rows)),[{kind:'mission',index:2,draw:3,roll:0}]);
});
test('fixture never supplies any CPU sample or non-mission draw',()=>{
 const {window,api}=probe();
 window.bvnStockBleachThirdIntro={id:'ichigo_wanjie',playable:true,ground:{}};
 assert.equal(api.controlledRoll({stack:'at sampleArcadeBleachThirdNeutral (...)',missionDraws:3}),null);
 assert.equal(api.controlledRoll({stack:'at unrelated (...)',missionDraws:3}),null);
 assert.deepEqual(JSON.parse(JSON.stringify(api.observe().rows)),[]);
});
