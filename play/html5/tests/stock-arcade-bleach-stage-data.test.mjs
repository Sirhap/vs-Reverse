import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as mission from '../core/stock-arcade-mission.mjs';

const bytes=await readFile(new URL('../assets/stock-arcade/mission.json',import.meta.url));
const catalog=await mission.decodeOriginalArcadeMission(bytes);
assert(catalog);
const design=mission.originalArcadeDesign(catalog,1,1);
const selection={comicType:1,p1:'naruto',assist:'kon',aiLevel:1,keyMode:1};
const read=state=>mission.readStockArcadeBleachStage(state);
const win=state=>mission.noteStockArcadeResult(state,{winner:1});
const advance=(state,options={},random=()=>0)=>mission.advanceStockArcadeStage(win(state),options,random);

test('opposite-faction source descriptor returns the exact signed SINGLE stage for every source draw, with no new random draw',()=>{
  // Component test intentionally chooses each equal-probability pool member.
  // It does not assert that the real host can start or win these battles.
  const stages=[
    [['uryuu','chad','ichigo_zero'],'orihime','jianchang'],
    [['ichigo','rukia','renji'],'kon','xianshi'],
    [['ichigo_wanjie','rukia_shijie','byakuya'],'uryuu','liuhunjie'],
    [['kenpachi','ikkaku','toushirou'],'yachiru','zoulang'],
    [['ichigo_xuhua'],'orihime','shihunjietongdao'],
    [['toushirou_wanjie','byakuya_wanjie','mayuri'],'kenpachi','shuangji'],
    [['ulquiorra','yin'],'grimmjow','jingyantin'],
    [['aizen'],'yin','shuangji'],
  ];
  for(const [i,[pool,assister,map]] of stages.entries()){
    for(const [j,enemy] of pool.entries()){
      let draws=0;
      const random=()=>{draws++;return (j+.25)/pool.length;};
      let state=mission.createStockSingleArcade(catalog,selection,i===0?random:()=>0);
      while(state.index<i)state=advance(state,{aiLevel:1+i%6,keyMode:i%2},state.index===i-1?random:()=>0);
      assert.equal(draws,1);
      const descriptor=read(state);
      assert.equal(descriptor,design.stages[i]);
      assert.equal(descriptor.fighters,state.enemyPool);
      assert.deepEqual(descriptor,{fighters:pool,assister,map,attackRate:1,hpRate:1});
      assert.deepEqual(state.p2,{fighter:enemy,assister});
      assert.equal(state.map,map);
      assert(Object.isFrozen(descriptor)&&Object.isFrozen(descriptor.fighters));
      assert.equal(read(state),descriptor);assert.equal(draws,1);
      assert.equal(mission.isStockArcadeBleachFirstStage(state),i===0);
    }
  }
});

test('reject copied, wrong faction, mismatched hero/assist, and tampered or wrong-stage source descriptions',()=>{
  const state=advance(mission.createStockSingleArcade(catalog,selection,()=>0));
  assert(read(state));
  const team=mission.originalArcadeDesign(catalog,1,0);
  assert.equal(team.stages[4].hpRate,1.5);
  for(const bad of [null,undefined,{...state},{...state,index:2},{...state,enemyPool:[...state.enemyPool]},
    {...state,map:'jianchang'},{...state,p2:{...state.p2,fighter:'aizen'}},{...state,p2:{...state.p2,assister:'orihime'}},
    {...state,hpRate:1.5},{...state,attackRate:1.5},{...state,mode:12},{...state,keyMode:2},{...state,aiLevel:0},
    {...state,catalog:{...catalog}},{...state,stageCount:7},
    mission.createStockSingleArcade(catalog,{...selection,comicType:0},()=>0),
    mission.createStockSingleArcade(catalog,{...selection,p1:'ichigo'},()=>0),
    mission.createStockSingleArcade(catalog,{...selection,assist:'garra'},()=>0)]){
    assert.equal(read(bad),null);
  }
  for(const keyMode of [0,1])for(const aiLevel of [1,6]){
    // Both control modes and all native difficulties are legal mission data;
    // the descriptor itself makes no assertion of attached host support.
    const legal=mission.createStockSingleArcade(catalog,{...selection,keyMode,aiLevel},()=>0);
    assert.equal(read(legal),design.stages[0]);
  }
  for(const config of [{...selection,aiLevel:0},{...selection,aiLevel:7},{...selection,keyMode:2}])
    assert.throws(()=>mission.createStockSingleArcade(catalog,config,()=>0));
});

test('a consumed ready descriptor and its terminal/continue phases are stale; legal same-index reroll has fresh authority',()=>{
  const initial=mission.createStockSingleArcade(catalog,selection,()=>0);
  const independent=mission.createStockSingleArcade(catalog,selection,()=>.95);
  assert.equal(read(initial),design.stages[0]);
  for(const outcome of [{winner:0},{winner:1,score:-1},{winner:2,score:2.5}]){
    assert.throws(()=>mission.noteStockArcadeResult(initial,outcome));
    assert.equal(read(initial),design.stages[0]);
  }
  const won=win(initial);assert.equal(read(won),null);assert.equal(read(initial),null);
  // A repeated old transition remains the existing model’s behavior; it
  // cannot make the old stage or the winner object eligible again.
  assert.equal(read(win(initial)),null);assert.equal(read(initial),null);
  // Legacy first-stage predicate is unchanged; read is a new explicit source gate.
  assert.equal(mission.isStockArcadeBleachFirstStage(initial),true);
  assert.equal(read(independent),design.stages[0]);
  const second=mission.advanceStockArcadeStage(won,{},()=>.05);assert.equal(read(second),design.stages[1]);
  const lost=mission.noteStockArcadeResult(second,{winner:2,score:12000});
  const no=mission.chooseStockArcadeContinue(lost,false),yes=mission.chooseStockArcadeContinue(lost,true);
  for(const stale of [second,lost,no,yes])assert.equal(read(stale),null);
  const continued=mission.resumeStockArcadeSelection(yes,selection,()=>.95);
  assert.equal(continued.index,1);assert.equal(continued.score,2000);assert.equal(continued.p2.fighter,'renji');
  assert.equal(read(continued),design.stages[1]);
  const switched=mission.resumeStockArcadeSelection(yes,{...selection,comicType:0,p1:'ichigo'},()=>.95);
  assert.equal(switched.index,1);assert.equal(read(switched),null);
  let last=continued;while(last.index<7)last=advance(last);
  assert.equal(read(last),design.stages[7]);
  const congratulations=win(last);assert.equal(congratulations.phase,'congratulations');assert.equal(read(last),null);assert.equal(read(congratulations),null);
});

test("Naruto original eighth source Aizen terminal never generates a ninth draw or +4000 (source data only)",()=>{
  let draws=0;
  const random=()=>{draws++;return 0;};
  let run=mission.createStockSingleArcade(catalog,selection,random);
  for(let i=0;i<7;i++)run=advance(run,{},random);
  assert.equal(draws,8);
  assert.deepEqual([run.index,run.stageCount,run.p2.fighter,run.p2.assister,run.map,run.score],
    [7,8,"aizen","yin","shuangji",28000]);
  assert.equal(read(run),design.stages[7]);
  assert.deepEqual(run.enemyPool,["aizen"]);
  const actualScoreBoundary=189184; // source-data arithmetic only; never a real score receipt
  const terminal=mission.noteStockArcadeResult(run,{winner:1,score:actualScoreBoundary});
  assert.deepEqual([terminal.index,terminal.stageCount,terminal.phase,terminal.score],[7,8,"congratulations",actualScoreBoundary]);
  assert.equal(draws,8);
  assert.throws(()=>mission.advanceStockArcadeStage(terminal,{},random));
  assert.equal(draws,8);
  assert.equal(read(terminal),null);
});
