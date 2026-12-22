// Cold VS CPU creates a fresh fighter from the mission singleton, not ConfigVO.
// Keep the original source dependency executable, without introducing a fake arcade switch.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {stockOrdinaryGroundJThreshold} from "../core/stock-level6-neutral.mjs";
import {createStockSettings,updateStockSettings} from "../core/stock-settings-state.mjs";
const root=new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/",import.meta.url);
const read=f=>fs.readFileSync(new URL(f,root),"utf8").replaceAll("\r","");
test("source binds only when mission initializes; ordinary J draws in the same neutral state differ for genuine level-1/6 fighters",()=>{
  const mission=read("data/MessionModel.as"),selector=read("state/SelectFighterStage.as");
  assert.match(mission,/public var AI_LEVEL:int = 6;/);
  assert.equal((mission.match(/AI_LEVEL\s*=/g)??[]).length,1);
  assert.match(mission,/function initMession\(\)[\s\S]*?AI_LEVEL = GameData.I.config.AI_level;/);
  assert.doesNotMatch(mission.split("function reset()")[1].split("function messionComplete")[0],/AI_LEVEL/);
  assert.match(selector,/function startAcradeGame\(\)[\s\S]*?MessionModel.I.initMession\(\);/);
  assert.match(read("ctrl/game_ctrls/GameCtrl.as"),/GameMode.isVsCPU\(false\) \|\| GameMode.isAcrade\(\)[\s\S]*?AILevel = MessionModel.I.AI_LEVEL;/);
  const ai=read("fighter/ctrler/ai/FighterAILogic.as");
  assert.match(ai,/defult = _isConting \? \[1,2,3,6,9,10\] : \[0.5,1,4,6,8,10\]/);
  const pass=level=>.5*10<stockOrdinaryGroundJThreshold(level,0);
  assert.deepEqual([pass(1),pass(6)],[false,true]);
});
test("COM LEVEL cycles authored 1–6 values; APPLY preserves chosen level, with volume unchanged",()=>{
  let s=createStockSettings();const tap=(i,target)=>s=updateStockSettings(s,{pointer:{kind:"click",index:i,target}});
  tap(2,"prevArrow");assert.equal(s.values.AI_level,6);assert.equal(s.applied,null);
  tap(2,"nextArrow");assert.equal(s.values.AI_level,1);
  tap(2,"nextArrow");tap(9);
  assert.deepEqual(s.applied,{soundVolume:.7,bgmVolume:.7,AI_level:2,fighterHP:1,fightTime:60,quality:"medium"});
});

import {loadStockCpuLevel,saveStockCpuLevel,STOCK_CPU_PREF_KEY} from "../core/stock-cpu-level-pref.mjs";
test("only authored integers survive a reload; malformed preferences or denied persistence leave the authored default",()=>{
  const data=new Map(),storage=()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
  for(const saved of ["null","true",'"6"',"{}","7","-1","1.5","garbage"]){
    data.set(STOCK_CPU_PREF_KEY,saved);assert.equal(loadStockCpuLevel(storage),1);
  }
  for(let n=1;n<=6;n++){assert(saveStockCpuLevel(storage,n));assert.equal(loadStockCpuLevel(storage),n);}
  for(const bad of [0,7,1.3,"4",null]){assert.equal(saveStockCpuLevel(storage,bad),false);assert.equal(loadStockCpuLevel(storage),6);}
  const blocked=()=>{throw Error("blocked");};
  assert.equal(loadStockCpuLevel(blocked),1);assert.equal(saveStockCpuLevel(blocked,6),false);
});
