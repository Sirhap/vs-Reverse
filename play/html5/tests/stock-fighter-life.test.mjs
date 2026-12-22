import assert from "node:assert/strict";
import test from "node:test";
import {stockLifeRates,loadStockFighterLife,saveStockFighterLife,stockFighterHpLimit} from "../core/stock-fighter-life.mjs";
import {createLocalDuel,restartLocalDuelRound} from "../core/local-duel-state.mjs";
import {createLocalStockActor as createActor} from "../core/local-duel-actors.mjs";
test("only source LIFE choices survive ConfigVO write/read; unrecognized values do not replace the setting",()=>{
  let value=null;const storage=()=>({getItem:()=>value,setItem:(k,v)=>{value=v;}});
  for(const r of stockLifeRates){assert(saveStockFighterLife(storage,r));assert.equal(loadStockFighterLife(storage),r);}
  for(const bad of [0,1.5,4,"2",NaN])assert.equal(saveStockFighterLife(storage,bad),false);
  assert.equal(value,"5");value="4";assert.equal(loadStockFighterLife(storage),1);
});
test("initFight and resetFight give BOTH ordinary seats the configured cap; other modes keep source defaults",()=>{
  for(const rate of stockLifeRates){
    const b=createLocalDuel({createActor,mode:22,mode22Life:rate});
    const restart=restartLocalDuelRound({...b,p1:{...b.p1,hp:12},phase:"time-over",result:{outcome:{draw:true}}},{createActor,verifiedDraw:true});
    for(const bout of [b,restart])for(const a of [bout.p1,bout.p2])assert.deepEqual([a.hp,a.hpMax,stockFighterHpLimit(a)],[1000*rate,1000*rate,1000*rate]);
    for(const mode of [21,40])assert.equal(createLocalDuel({createActor,mode,mode22Life:rate}).p1.hp,1000);
  }
});
