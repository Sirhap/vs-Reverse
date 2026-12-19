import assert from "node:assert/strict";
import test from "node:test";
import {createStockKonAssist,advanceStockKonAssist,applyStockKonPowerBuff,stepStockKonPowerBuff,
  STOCK_KON_ASSIST_HIT,STOCK_KON_ASSIST_POWER} from "../core/stock-kon-assist-state.mjs";

const create=(owner={})=>createStockKonAssist({ownerId:"p1",x:374.1,y:569.85,direct:1,...owner});
const step=(prev,source=prev.cinematic?"effect":"world")=>advanceStockKonAssist(prev,{source,animation:true});
const seek=(start,frame)=>{let s=start;while(s.active&&s.frame<frame)s=step(s);return s;};

test("Kon spawns on F2 at the owner's anchor minus a signed 30, portal faces source default 1",()=>{
  const a=create(),b=create({ownerId:"p2",x:637.1,direct:-1});
  assert.deepEqual([a.x,a.y,a.direct,a.frame,a.ownerId],[344.1,569.85,1,2,"p1"]);
  assert.deepEqual([b.x,b.y,b.direct,b.frame,b.ownerId],[667.1,569.85,-1,2,"p2"]);
  assert.deepEqual(b.events,[{type:"kon-portal",frame:2,phase:"enter",symbolId:336,soundId:20,
    effect:"fz_bleach",ownerId:"p2",x:667.1,y:569.85,direct:1}]);
  assert.throws(()=>create({direct:0}),TypeError);
});

test("F15 excludes world callbacks, uses the dedicated effect clock until F30, and permits source resumption",()=>{
  const f14=seek(create(),14);
  assert.equal(step(f14,"effect").frame,14);
  assert.equal(advanceStockKonAssist(f14,{source:"world",animation:false}).frame,14);
  const f15=step(f14);
  assert.equal(f15.cinematic,true);
  assert.deepEqual(f15.events,[{type:"kon-cinematic-start",frame:15,symbolId:842,soundId:8,effect:"bisha",super:false,
    pauseWorld:true,hitEnabled:false,mapVisible:false,filtersVisible:false,cameraFocus:false,
    x:344.1,y:519.85,direct:1}]);
  let frozen=f15;
  for(let i=0;i<20;i++)frozen=step(frozen,"world");
  assert.equal(frozen.frame,15);
  assert.deepEqual(frozen.events,[]);
  const f29=seek(frozen,29);
  const f30=step(f29,"effect");
  assert.equal(f30.cinematic,false);
  assert.deepEqual(f30.events,[{type:"kon-scene-restore",frame:30,pauseWorld:false,hitEnabled:true,
    mapVisible:true,filtersVisible:true,cameraResume:true}]);
  assert.equal(step(f30,"effect").frame,30);
  // EffectCtrl runs before main world; the genuinely due world callback can
  // advance again on that same 60 Hz wall; no callback must be simulated here.
  assert.equal(step(f30,"world").frame,31);
});

test("ATM1 geometry window F37–64 is distinct from attack end F67; sound receipts are root-source exact",()=>{
  let s=create();
  const atms=[],cues=[];
  while(s.active){
    if(s.hitActive)atms.push(s.frame);
    for(const event of s.events)if(event.type==="kon-source-sound")cues.push(event);
    if(s.frame===65||s.frame===66)assert.equal(s.attacking,true);
    if(s.frame===67){
      assert.equal(s.attacking,false);
      assert.equal(s.visible,true);
      assert.deepEqual(s.events,[{type:"kon-attack-end",frame:67}]);
    }
    s=step(s);
  }
  assert.deepEqual(atms,Array.from({length:28},(_,i)=>i+37));
  assert.deepEqual(cues,[{type:"kon-source-sound",frame:37,soundId:19},
    {type:"kon-source-sound",frame:62,soundId:44,outPoint44100:70420}]);
  assert.deepEqual(STOCK_KON_ASSIST_HIT,{id:"atm1",power:10,powerRate:1,hitType:2,hitx:1,hity:0,hurtTime:300,
    hurtType:0,checkDirect:true,isBreakDef:false});
});

test("Kon's F69 applies owner-only buff and actor continues through visible F100; F101 portals then removes",()=>{
  const start=create({ownerId:"p2",direct:-1});
  const f69=seek(start,69);
  assert.equal(f69.active,true);
  assert.equal(f69.attacking,false);
  assert.deepEqual(f69.events,[{type:"kon-owner-power",frame:69,ownerId:"p2",...STOCK_KON_ASSIST_POWER,
    startEffect:"buff_effect_power",holdEffect:"buff_power",startSymbolId:159,holdSymbolId:141}]);
  const f100=seek(f69,100);
  assert.equal(f100.visible,true);
  const f101=step(f100);
  assert.deepEqual([f101.frame,f101.parkedFrame,f101.visible,f101.active],[101,1,false,false]);
  assert.deepEqual(f101.events.map(e=>[e.type,e.frame,e.soundId]),[["kon-portal",101,20],["kon-remove",101,undefined]]);
  assert.deepEqual(step(f101).events,[]);
  assert.equal(step(f101).frame,101);
});

test("attack rate restores the captured base exactly on the 300th owner render, no effect-clock ticks or stacking",()=>{
  const render=(prev,ownerId="p1")=>stepStockKonPowerBuff(prev,{ownerId,ownerRendered:true});
  const base=1.15;
  const granted=applyStockKonPowerBuff(null,{ownerId:"p1",attackRate:base});
  assert.deepEqual([granted.resumeValue,granted.attackRate,granted.remaining],[base,base+.3,300]);
  assert.equal(render(granted,"p2"),granted);
  assert.equal(stepStockKonPowerBuff(granted,{ownerId:"p1",ownerRendered:false}),granted);
  let s=granted;
  for(let i=0;i<299;i++)s=render(s);
  assert.deepEqual([s.remaining,s.attackRate,s.finished],[1,base+.3,false]);
  const expired=render(s);
  assert.deepEqual([expired.remaining,expired.attackRate,expired.finished],[0,base,true]);
  assert.equal(render(expired),expired);
  const refreshed=applyStockKonPowerBuff(s,{ownerId:"p1",attackRate:s.attackRate});
  assert.deepEqual([refreshed.remaining,refreshed.resumeValue,refreshed.attackRate],[300,base,base+.3]);
  assert.throws(()=>applyStockKonPowerBuff(s,{ownerId:"p2",attackRate:1}),TypeError);
});
