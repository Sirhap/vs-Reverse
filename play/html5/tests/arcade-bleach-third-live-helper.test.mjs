// Test-only wrapper contract. Synthetic observations here test the fixture's
// classification/refusal, NOT real R2 win, R3 loading, or any battle claim.
import test from 'node:test';import assert from 'node:assert/strict';import {runInNewContext} from 'node:vm';
import {installArcadeBleachThirdProbe} from './helpers/arcade-bleach-third-live.mjs';
function probe(resultControl=false){
 const window={};class Canvas{drawImage(){}}class Audio{start(){}};
 const context={window,CanvasRenderingContext2D:Canvas,AudioBufferSourceNode:Audio,addEventListener(){}};
 runInNewContext(`(${installArcadeBleachThirdProbe.toString()})({attackLine:196,moveLine:200,resultControl:${JSON.stringify(resultControl)}})`,context);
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


test('R3 CPU source fixture only permits original attack draw while in range and away from left-wall retreat',()=>{
 const {window,api}=probe('cpu-ko'),stack=line=>`Error\n at sampleNeutral (http://localhost/core/stock-arcade-candidate-ai.mjs:${line}:33)\n at sampleArcadeBleachThirdNeutral (...)`;
 const ground={tick:10,round:1,phase:'battle',contacts:[],p1:{x:420,actionState:0},p2:{x:480,pose:'walk',actionState:0}};
 window.bvnStockBleachThirdIntro={id:'ichigo_wanjie',playable:true,ground};
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.0499);
 assert.equal(api.controlledRoll({stack:stack(199),missionDraws:3}),.95);
 ground.p1.x=200;ground.p2.x=245;
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.95);
 ground.p1.isTouchSide=true;
 assert.equal(api.controlledRoll({stack:stack(200),missionDraws:3}),.15);
 ground.p1.isTouchSide=false;ground.p1.x=420;ground.p2.x=480;ground.phase='ko-result';
 assert.equal(api.controlledRoll({stack:stack(196),missionDraws:3}),.95);
 assert.equal(api.observe().rows.filter(x=>x.attack).length,1);
 assert.equal(api.observe().rows.filter(x=>x.move).length,1);
});
test('R3 CPU TIME fixture stops further source attack draws after the actual one lead contact',()=>{
 const {window,api}=probe('cpu-time'),stack='Error\n at sampleNeutral (http://localhost/core/stock-arcade-candidate-ai.mjs:196:33)\n at sampleArcadeBleachThirdNeutral (...)';
 const ground={tick:20,round:1,phase:'battle',contacts:[],p1:{x:420,actionState:0},p2:{x:480,pose:'idle',actionState:0}};
 window.bvnStockBleachThirdIntro={id:'ichigo_wanjie',playable:true,ground};
 assert.equal(api.controlledRoll({stack,missionDraws:3}),.0499);
 ground.contacts.push({round:1,kind:'hit',attacker:'p2',hitVO:{id:'k1'}});
 assert.equal(api.controlledRoll({stack,missionDraws:3}),.95);
 ground.round=2;assert.equal(api.controlledRoll({stack,missionDraws:3}),.0499);
});
