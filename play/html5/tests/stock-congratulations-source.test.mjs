import assert from "node:assert/strict";import test from "node:test";
import {createStockCongratulationsTimeline,stepStockCongratulationsTimeline,STOCK_CONGRATULATIONS_MISSING_UI} from "../core/stock-congratulations-source.mjs";
test("source congratulations F2→50, immobile intro and one-pixel original 30Hz roll",()=>{
 // The height below is a deliberate arithmetic fixture; the production
 // original #20 height is not guessed or admitted without its original SWF.
 let s=createStockCongratulationsTimeline({score:216992,winAllHeight:1000});
 assert.deepEqual([s.frame,s.phase,s.score,s.scoreY,s.backY,s.exitHeight],[2,"intro",216992,1700,1844,1380]);
 let r=stepStockCongratulationsTimeline(s,{animation:true,back:true,select:true});s=r.state;
 assert.deepEqual(r.events,[{type:"original-frame-cue",frame:3,symbol:23}]);assert.equal(s.scrollY,0);assert(!s.backEnabled);
 while(s.frame<50){r=stepStockCongratulationsTimeline(s,{animation:true});s=r.state;}
 assert.deepEqual(r.events,[{type:"intro-complete",frame:50,symbol:25},{type:"game-pass-all"}]);
 assert.equal(s.phase,"scroll");assert.equal(stepStockCongratulationsTimeline(s,{select:true}).state.phase,"scroll");
 r=stepStockCongratulationsTimeline(s,{animation:true});s=r.state;assert.deepEqual([s.scrollY,s.bgAlpha,s.backEnabled],[-1,.005,false]);
 r=stepStockCongratulationsTimeline(s,{animation:true,back:true});s=r.state;
 assert.deepEqual([s.scrollY,s.bgAlpha,s.backEnabled,s.phase],[-1381,1,true,"ready"]);assert.deepEqual(r.events,[{type:"select-sound"},{type:"back-enabled"}]);
 r=stepStockCongratulationsTimeline(s,{select:true});assert.equal(r.state.phase,"closed");assert.deepEqual(r.events,[{type:"return-logo"}]);
 assert.throws(()=>createStockCongratulationsTimeline({score:0,winAllHeight:NaN}));
 assert.deepEqual(STOCK_CONGRATULATIONS_MISSING_UI,{binary:225,introSymbol:25,longImageSymbol:20,frameSoundSymbol:23});
});

test("cold and shape-only final music cannot instantiate an original loop owner",async()=>{
 const {createStockCongratulationsMusic}=await import("../core/original-stock-congratulations-media.mjs");
 for(const fake of [null,undefined,{},Object.freeze({bgm:()=>({sampleRate:16000,numberOfChannels:2,length:751680})})])
  assert.equal(createStockCongratulationsMusic(fake),null);
});
