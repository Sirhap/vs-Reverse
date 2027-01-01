// Test-only wrapper contract. Synthetic observations here test the fixture's
// classification/refusal, NOT real R2 win, R3 loading, or any battle claim.
import test from 'node:test';import assert from 'node:assert/strict';import {runInNewContext} from 'node:vm';
import {installArcadeBleachThirdProbe} from './helpers/arcade-bleach-third-live.mjs';
function probe(){
 const window={};class Canvas{drawImage(){}}class Audio{start(){}};
 const context={window,CanvasRenderingContext2D:Canvas,AudioBufferSourceNode:Audio,addEventListener(){}};
 runInNewContext(`(${installArcadeBleachThirdProbe.toString()})({attackLine:196})`,context);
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
test('fixture controls only actual source sampler and attack call, not all source grants',()=>{
 const {window,api}=probe();const stack=line=>`Error\n at sampleNeutral (http://localhost/core/stock-arcade-candidate-ai.mjs:${line}:33)\n at sampleArcadeBleachThirdNeutral (...)`;
 const ground={tick:10,contacts:[],p1:{x:420,actionState:0},p2:{x:480,pose:'walk',actionState:0}};
 window.bvnStockBleachThirdIntro={id:'ichigo_wanjie',playable:true,ground};
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:2}),null);
 assert.equal(api.controlledRoll({stack:stack(196).replace('ThirdNeutral','SecondNeutral'),missionDraws:3}),null);
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.95);
 ground.contacts.push({kind:'hit',attacker:'p1',hitVO:{id:'k1'}});
 for(const line of [195,200,210,223,224])assert.equal(api.controlledRoll({stack:stack(line),missionDraws:3}),.95);
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.0499);
 ground.p1.actionState=10;assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.95);
 assert.equal(api.observe().rows.filter(x=>x.attack&&x.roll===.0499).length,1);
});
