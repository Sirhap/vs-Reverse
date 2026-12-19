import test from "node:test";
import assert from "node:assert/strict";
import {STOCK_VOLUME_PREFS_KEY,STOCK_VOLUME_PREFS_DEFAULTS,validateStockVolumePrefs,
  loadStockVolumePrefs,saveStockVolumePrefs} from "../core/stock-volume-prefs.mjs";

const makeStorage=(initial)=>{
  let value=initial;
  const getItem=key=>{assert.equal(key,"bvn33-native-private-volumes");return value;};
  const setItem=(key,next)=>{assert.equal(key,"bvn33-native-private-volumes");value=next;};
  return {getItem,setItem};
};
test("legacy key and schema round trip with independently set volumes, including zero",()=>{
  const storage=makeStorage('{"soundVolume":0,"bgmVolume":0.3}');
  assert.deepEqual(loadStockVolumePrefs(storage),{soundVolume:0,bgmVolume:.3});
  assert.equal(saveStockVolumePrefs(()=>storage,{soundVolume:1,bgmVolume:0,quality:"best"}),true);
  assert.equal(storage.getItem(STOCK_VOLUME_PREFS_KEY),'{"soundVolume":1,"bgmVolume":0}');
  assert.deepEqual(loadStockVolumePrefs(()=>storage),{soundVolume:1,bgmVolume:0});
});
test("defaults independently only for invalid fields and ignores extra config",()=>{
  assert.deepEqual(validateStockVolumePrefs({soundVolume:"0.1",bgmVolume:.5,fightTime:30}),
    {soundVolume:.7,bgmVolume:.5});
  assert.deepEqual(loadStockVolumePrefs(makeStorage('{"soundVolume":0,"bgmVolume":0.8}')),
    {soundVolume:0,bgmVolume:.7});
  for(const input of ["null","[]","{}",null,"", "{invalid"]){
    assert.deepEqual(loadStockVolumePrefs(makeStorage(input)),STOCK_VOLUME_PREFS_DEFAULTS);
  }
});
test("blocked storage never throws; invalid saves cannot overwrite an existing valid receipt",()=>{
  const rejected=()=>{throw new Error("storage disabled");};
  assert.deepEqual(loadStockVolumePrefs(rejected),STOCK_VOLUME_PREFS_DEFAULTS);
  assert.deepEqual(loadStockVolumePrefs({getItem:rejected}),STOCK_VOLUME_PREFS_DEFAULTS);
  assert.equal(saveStockVolumePrefs(rejected,STOCK_VOLUME_PREFS_DEFAULTS),false);
  assert.equal(saveStockVolumePrefs({setItem:rejected},STOCK_VOLUME_PREFS_DEFAULTS),false);
  assert.equal(saveStockVolumePrefs(undefined,STOCK_VOLUME_PREFS_DEFAULTS),false);
  const initial='{"soundVolume":0.1,"bgmVolume":0.5}';
  const storage=makeStorage(initial);
  assert.equal(saveStockVolumePrefs(storage,{soundVolume:0,bgmVolume:NaN}),false);
  assert.equal(storage.getItem(STOCK_VOLUME_PREFS_KEY),initial);
});
