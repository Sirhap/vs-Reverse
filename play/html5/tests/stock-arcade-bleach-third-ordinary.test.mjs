import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as mission from '../core/stock-arcade-mission.mjs';
import {isStockArcadeBankaiThirdStage,STOCK_ARCADE_BANKAI_ORDINARY} from '../core/stock-arcade-bleach-third-ordinary.mjs';
import {createArcadeBleachThirdContact} from '../core/stock-arcade-bleach-third-contact.mjs';
import {createArcadeBleachSecondGround} from '../core/stock-arcade-bleach-second-ground.mjs';
import {beginArcadeNarutoPlayer} from '../core/stock-arcade-naruto-player.mjs';
import {createArcadeBleachNarutoStrike} from '../core/stock-arcade-bleach-naruto-strike.mjs';
import {sampleArcadeBleachThirdNeutral,readArcadeBleachThirdNeutralGrant} from '../core/stock-arcade-candidate-ai.mjs';
const catalog=await mission.decodeOriginalArcadeMission(await readFile(new URL('../assets/stock-arcade/mission.json',import.meta.url)));
const next=s=>mission.advanceStockArcadeStage(mission.noteStockArcadeResult(s,{winner:1}),{},()=>0);
test('outer F3 Bankai exact ordinary frame windows and signed action, not normal Ichigo',()=>{
 const p=STOCK_ARCADE_BANKAI_ORDINARY;
 assert.deepEqual([p.symbol,p.hurt,p.heavy,p.energy],[1168,826,3,100]);
 assert.deepEqual(p.neutral,[17,145,151,157,157,[],['bisha']]);
 assert.deepEqual(p.dash,[35,36,45,50]);
 assert.equal(readArcadeBleachThirdNeutralGrant('ichigo_wanjie','attack').frame,145);
 const a=p.enter({id:'ichigo_wanjie',actorSymbol:1168,x:50,y:570,facing:1,vecX:0,vecY:0,pose:'idle',frame:1},{attack:true},{alive:true,grounded:true});
 assert.equal(a.frame,145);
 assert.equal(p.step(a,{animation:true}).frame,146);
 assert.equal(p.enter({...a,actorSymbol:642},{attack:true},{alive:true,grounded:true}),null);
});
test('a legal original R3 source-data draw or copy still cannot instantiate actual ordinary lane, player or AI',()=>{
 const first=mission.createStockSingleArcade(catalog,{comicType:1,p1:'naruto',assist:'kon',aiLevel:1,keyMode:1},()=>0);
 const r3=next(next(first));assert.equal(r3.p2.fighter,'ichigo_wanjie');
 for(const m of [null,first,r3,{...r3}]){
  assert.equal(isStockArcadeBankaiThirdStage(m),false);
  if(m!==first)assert.equal(beginArcadeNarutoPlayer(m,{slot:'p1',x:374.1,y:570,facing:1}),null);
  assert.equal(createArcadeBleachNarutoStrike({resources:{mission:m},receipts:[]}),null);
  assert.equal(sampleArcadeBleachThirdNeutral({mission:m}),null);
  assert.equal(createArcadeBleachThirdContact({resources:{mission:m},receipts:[]}),null);
  assert.equal(createArcadeBleachSecondGround({resources:{mission:m},receipts:[]}),null);
 }
});
