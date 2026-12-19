import assert from "node:assert/strict";
import test from "node:test";
import {createStockAssistSelect,updateStockAssistSelect} from "../core/stock-assist-select-state.mjs";

const ids=[
  "kon orihime yoruichi uryuu kenpachi itachi tenten ino temari garra",
  "ichigo_white2 yachiru stake halibel grimmjow jiraiya minato tsuchikage tsunate hinata",
  "soifon nemu ichigo_padipata yin rangiku obito shikamaru kimimaro sai suigetsu",
  "byakuya - - - - - - - - -",
  "- - - yamamoto shishio madara - - - -",
  "- - - random_bleach random random_naruto - - - -",
].flatMap(row=>row.split(" "));
const grid={schema:"bvn33-assist-grid/v1",mode:21,columns:10,rows:6,defaultSlots:[0,9],
  slots:ids.map((id,i)=>({column:i%10,row:Math.floor(i/10),id:id==="-"?null:id,random:id.startsWith("random")}))};
const fighters=Object.freeze(["ichigo","naruto"]),entered=1000;
const at=n=>entered+500+n*34;
const confirm=seat=>({inputs:seat===1?[{confirm:true},{}]:[{}, {confirm:true}]});
function run(options={}){
  let state=createStockAssistSelect(grid,{now:entered,random:()=>.5,fighters,...options});
  return {read:()=>state,step:(now,opts={})=>state=updateStockAssistSelect(state,{now,random:()=>.5,animation:true,...opts})};
}

test("Mode40 independently chooses each original assist in sequence, not via physical P2",()=>{
  const {step}=run({mode:40});
  const tick=(n,one={},two={})=>step(at(n),{inputs:[one,two]});
  assert.deepEqual(tick(0,{}, {confirm:true}).events,[{type:"assist-input-ready",mode:40}]);
  tick(1,{right:true});tick(2);tick(3,{right:true});tick(4,{confirm:true});
  for(let i=5;i<12;i++)tick(i,{confirm:true});
  const turn=tick(12,{confirm:true});
  assert(turn.events.some(e=>e.type==="training-assist-turn"&&e.mode===40&&e.inputSeat===1));
  const ready=tick(13,{confirm:true},{right:true,confirm:true});
  assert(turn.seats[0].hidden);assert.deepEqual([ready.seats[1].slot,ready.seats[1].lockedId],[9,null]);
  for(let i=14;i<20;i++)tick(i,i%2===0?{}:{right:true});
  assert.deepEqual(tick(20,{confirm:true}).seats.map(p=>p.lockedId),["yoruichi","yoruichi"]);
  for(let i=21;i<=28;i++)tick(i);
  assert.deepEqual(step(at(28)+300).events,[{type:"init-map",fighters,assists:["yoruichi","yoruichi"],mode:40}]);
});

test("original assistant defaults, authored 37 tile entrances and fresh 500ms latch-respecting input lock",()=>{
  const {read,step}=run({latches:[{confirm:true},{confirm:true}]});
  assert.deepEqual(read().seats.map(s=>s.slot),[0,9]);
  assert.equal(read().tiles.length,37);
  assert.ok(read().tiles.every(tile=>tile.delay===100));
  assert.equal(step(at(0)-1,confirm(1)).phase,"enter");
  const ready=step(at(0),{inputs:[{confirm:true},{confirm:true}]});
  assert.deepEqual(ready.events,[{type:"assist-input-ready",mode:21}]);
  assert.deepEqual(ready.seats.map(s=>s.confirmFrame),[null,null]);
  step(at(1));
  const selection=step(at(2),{inputs:[{confirm:true},{confirm:true}]});
  assert.deepEqual(selection.seats.map(s=>s.lockedId),["kon","garra"]);
  assert.deepEqual(selection.fighters,["ichigo","naruto"]);
});

test("sparse rows preserve source horizontal wrap, alternating column fallback and directional edges",()=>{
  const {step}=run();
  assert.deepEqual(step(at(0),{inputs:[{left:true},{right:true}]}).seats.map(s=>s.slot),[9,0]);
  assert.deepEqual(step(at(1),{inputs:[{left:true},{right:true}]}).events,[]);
  const focus=step(at(2),{inputs:[{up:true},{up:true}]});
  assert.deepEqual(focus.seats.map(s=>s.slot),[55,53]);
  assert.deepEqual(step(at(3),{inputs:[{up:true},{up:true}]}).events,[]);
  step(at(4));
  assert.deepEqual(step(at(5),{inputs:[{up:true},{up:true}]}).seats.map(s=>s.slot),[45,43]);
  step(at(6));
  assert.deepEqual(step(at(7),{inputs:[{up:true},{up:true}]}).seats.map(s=>s.slot),[30,30]);
});

test("pointer events use the first enabled seat, ignore blank clicks and achieve same-assist selection",()=>{
  const {step}=run();
  const p=(kind,slot)=>step(at(0),{animation:false,pointer:{kind,slot}});
  assert.deepEqual(p("click",31).events,[{type:"assist-input-ready",mode:21}]);
  assert.equal(p("touch",2).seats[0].lockedId,null);
  assert.equal(p("touch",2).seats[0].lockedId,"yoruichi");
  assert.equal(p("mouse",2).seats[1].slot,2);
  assert.equal(p("click",9).seats[1].lockedId,"yoruichi");
});

test("random tile remains browsable but cannot substitute an invented assist",()=>{
  const {step}=run();
  step(at(0),{pointer:{kind:"mouse",slot:54}});
  const result=step(at(1),confirm(1));
  assert.equal(result.seats[0].slot,54);
  assert.equal(result.seats[0].confirmFrame,null);
  assert.deepEqual(result.events,[]);
});

test("staggered source F13 callbacks and true 300ms map boundary preserve fighter/assist distinction",()=>{
  const {step}=run();
  assert.equal(step(at(0),confirm(1)).seats[0].confirmFrame,5);
  for(let n=1;n<7;n++)step(at(n));
  step(at(7),confirm(2));
  const first=step(at(8));
  assert.deepEqual(first.seats.map(s=>[s.hidden,s.confirmFrame]),[[true,13],[false,6]]);
  assert.equal(first.phase,"close");
  assert.equal(first.closeStart,at(8));
  assert.deepEqual(first.events,[{type:"select-fighter-step",seat:1,frame:13,fighters:["kon"]}]);
  for(let n=9;n<15;n++)step(at(n));
  const second=step(at(15));
  assert.deepEqual(second.events,[{type:"select-fighter-step",seat:2,frame:13,fighters:["garra"]}]);
  assert.equal(second.closeStart,first.closeStart);
  assert.equal(step(at(8)+299,{animation:false}).phase,"close");
  const end=step(at(8)+300,{animation:false});
  assert.equal(end.phase,"map-pending");
  assert.deepEqual(end.events,[{type:"init-map",fighters:["ichigo","naruto"],assists:["kon","garra"]}]);
  assert.deepEqual(end.selected,["kon","garra"]);
  assert.deepEqual(step(at(8)+301).events,[]);
});

test("rejects another stage or a missing fighter handoff",()=>{
  assert.throws(()=>createStockAssistSelect({...grid,mode:22},{fighters}),TypeError);
  assert.throws(()=>createStockAssistSelect(grid,{fighters:["ichigo",null]}),TypeError);
  assert.throws(()=>createStockAssistSelect(grid),TypeError);
});

test("Mode22 assist F13 hands the same board to P1-controlled seat two without held-J leakage",()=>{
  const {step}=run({mode:22});
  const ready=step(at(0),confirm(2));
  assert.deepEqual(ready.events,[{type:"assist-input-ready",mode:22}]);
  assert.deepEqual(ready.seats.map(s=>[s.slot,s.hidden,s.frame??null]),[[0,false,null],[9,true,null]]);
  const first=step(at(1),confirm(1));
  assert.equal(first.seats[0].lockedId,"kon");
  let handoff;
  for(let i=2;i<=9;i++)handoff=step(at(i),confirm(1));
  assert(handoff.events.some(e=>e.type==="cpu-assist-turn"&&e.inputSeat===1&&e.seat===2));
  assert.deepEqual(handoff.seats.map(s=>[s.hidden,s.confirmFrame]),[[true,13],[false,null]]);
  assert.equal(step(at(10),confirm(1)).seats[1].lockedId,null);
  assert.equal(step(at(11),confirm(2)).seats[1].lockedId,null);
  assert.equal(step(at(12),confirm(1)).seats[1].lockedId,"garra");
});
