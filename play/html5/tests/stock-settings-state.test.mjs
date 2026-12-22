import test from "node:test";
import assert from "node:assert/strict";
import {stockSettingsRows,stockSettingsDefaults,createStockSettings,updateStockSettings} from "../core/stock-settings-state.mjs";

const key=(s,key)=>updateStockSettings(s,{animation:true,inputs:{[key]:true}});
const pointer=(s,kind,index,target)=>updateStockSettings(s,{pointer:{kind,index,target}});
const types=s=>s.events.map(e=>e.type);

test("authored order/defaults; only supported control changes are admitted",()=>{
  assert.deepEqual(stockSettingsRows.map(r=>r.label),[
    "P1 KEY SET","P2 KEY SET","COM LEVEL","OPERATE MODE","LIFE","TIME","SOUND","BGM","QUALITY","APPLY"]);
  assert.deepEqual(stockSettingsDefaults,{AI_level:1,keyInputMode:1,fighterHP:1,fightTime:60,soundVolume:.7,bgmVolume:.7,quality:"medium"});
  const s=createStockSettings({values:{soundVolume:.3,bgmVolume:.81}});
  assert.equal(s.values.soundVolume,.3);
  assert.equal(s.values.bgmVolume,.7);
  assert.equal(s.events[0].soundId,223);
});
test("keyboard is edge-triggered, wraps, and captures old row during simultaneous input",()=>{
  let s=createStockSettings({latch:{confirm:true}});
  s=key(s,"confirm");
  assert.deepEqual(types(s),[]);
  s=key(s,"up");
  assert.equal(s.index,9);
  assert.equal(key(s,"up").index,9);
  s=pointer(s,"mouse",6);
  s=updateStockSettings(s,{animation:true,inputs:{down:true,right:true}});
  assert.equal(s.index,7);
  assert.equal(s.values.soundVolume,1);
  assert.equal(s.values.bgmVolume,.7);
  assert.deepEqual(types(s),["settings-focus","settings-value","settings-option-sound"]);
});
test("click changes arrows only; touch focuses then wraps forward",()=>{
  let s=createStockSettings({values:{soundVolume:0,bgmVolume:1}});
  s=pointer(s,"click",6,"center");
  assert.equal(s.values.soundVolume,0);
  s=pointer(s,"click",6,"prevArrow");
  assert.equal(s.values.soundVolume,1);
  s=pointer(s,"touch",7,"prevArrow");
  assert.equal(s.values.bgmVolume,1);
  s=pointer(s,"touch",7,"prevArrow");
  assert.equal(s.values.bgmVolume,0);
  assert.equal(s.values.soundVolume,1);
  s=key(s,"confirm");
  assert.deepEqual(types(s),["settings-confirm"]);
});
test("browse-only controls fail closed, APPLY emits a single receipt before cue",()=>{
  let s=pointer(createStockSettings(),"click",0);
  assert.deepEqual(types(s),["settings-unsupported","settings-confirm"]);
  s=pointer(s,"click",3,"nextArrow");
  assert.equal(s.values.fighterHP,1);
  assert.equal(s.values.AI_level,1);
  s=pointer(s,"touch",9);
  assert.equal(s.applied,null);
  s=pointer(s,"touch",9);
  assert.deepEqual(s.applied,{soundVolume:.7,bgmVolume:.7,AI_level:1,fighterHP:1,fightTime:60,quality:"medium"});
  assert.deepEqual(types(s),["settings-apply","settings-confirm"]);
  s=pointer(s,"click",9);
  assert.deepEqual(types(s),[]);
});
