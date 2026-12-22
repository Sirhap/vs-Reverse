import test from 'node:test';
import assert from 'node:assert/strict';
import {createStockSettings,updateStockSettings} from '../core/stock-settings-state.mjs';
import {createBattleClock} from '../core/battle-clock.mjs';
const action=(s,index,target='nextArrow')=>updateStockSettings(s,{pointer:{kind:'click',index,target}});
test('TIME wraps only the four authored values, and APPLY is the commit boundary',()=>{
  let s=createStockSettings();
  const values=[];
  for(let i=0;i<4;i++){s=action(s,5);values.push(s.values.fightTime);assert.equal(s.applied,null);}
  assert.deepEqual(values,[90,-1,30,60]);
  s=action(s,5,'prevArrow');assert.equal(s.values.fightTime,30);
  s=action(s,9);assert.equal(s.applied.fightTime,30);
  assert.equal(createStockSettings().values.fightTime,60);
});
test('30 sec is world-clock time, pauses/freeze do not count, next round restores the chosen maximum',()=>{
  const c=createBattleClock({fightTime:30});
  for(let n=0;n<1000;n++)c.tick({paused:true,p1Hp:10,p2Hp:20});
  assert.equal(c.snapshot().displayTime,30);
  let over;
  for(let n=0;n<30*62;n++)over=c.tick({p1Hp:10,p2Hp:20}).timeOver??over;
  assert.deepEqual(over.outcome,{winner:2,loser:1,draw:false});
  c.nextRound();assert.equal(c.snapshot().displayTime,30);
  const infinite=createBattleClock({fightTime:-1});
  for(let n=0;n<90*62;n++)assert.equal(infinite.tick({p1Hp:10,p2Hp:20}).timeOver,null);
  assert.equal(infinite.snapshot().displayTime,null);
});

test('validated persistence reads only the original four values and leaves invalid writes unchanged',async()=>{
  const {loadStockFightTime,saveStockFightTime,STOCK_FIGHT_TIME_PREF_KEY}=await import('../core/stock-fight-time-pref.mjs');
  const store=new Map(),storage=()=>({getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)});
  assert.equal(loadStockFightTime(storage),60);
  for(const n of [30,60,90,-1]){assert(saveStockFightTime(storage,n));assert.equal(loadStockFightTime(storage),n);}
  assert(!saveStockFightTime(storage,17));assert.equal(loadStockFightTime(storage),-1);
  store.set(STOCK_FIGHT_TIME_PREF_KEY,'"-1"');assert.equal(loadStockFightTime(storage),60);
});
