import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaJump as create,stepStockRukiaJump as step} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirDash as enter,stepStockRukiaAirDash as advance,ownsStockRukiaDashBisha as grant} from "../core/stock-rukia-dash.mjs";
import {enterStockRukiaAirBisha as bisha} from "../core/stock-rukia-air-bisha.mjs";
const L={dash:true},I={super:true},cost={energy:100};
function jump(dir){let p=create({x:500,y:570,facing:dir}),i=0;do{p=step(p,{jump:true},{animation:i++%2===1}).state;}while(p.y>515);return p;}
test("genuine K grants one air dash costing 30 with old vertical move spent; never turns on opposite direction",()=>{
 for(const dir of [-1,1]){
  const p=jump(dir),src={...L,left:dir===1,right:dir!==1};
  assert(!enter({...p},src,cost));assert(!enter(p,src,{energy:29,energyOverLoad:true}));assert(enter(p,src,{energy:0}).events[0].energyOverLoad);
  const d=enter(p,src,cost);let s=d.state;assert.equal(s.facing,dir);assert.equal(s.jumpTimes,0);
  assert.equal(s.y,p.y+p.vecY*.5);assert.equal(d.events[0].energyAfter,70);const y=s.y,x=s.x;
  for(let i=0;i<30&&s.phase==="air-dash";i++){
    const n=advance(s,{animation:i%2===1});s=n.state;assert.equal(s.y,y);
    if(s.frame===29&&n.events.length){assert.equal(n.events[0].effect,365);assert.equal(n.events[0].sound,18);}
    assert(!grant(s));assert(!enter(s,L,cost));if(s.phase==="air-dash")assert(!bisha(s,I,{qi:300}));
  }
  assert.equal(s.frame,63);assert.equal(s.phase,"fall");assert.equal(s.isApplyG,true);assert((s.x-x)*dir>150);
  assert.equal(bisha(s,I,{qi:300}).state.from,"air-dash-fall");
  let landed=null,i=0;while(s.phase!=="idle"&&i<250){const r=advance(s,{animation:i++%2===1});s=r.state;if(r.events.some(v=>v.type==="land"))landed=s.y;}
  assert.equal(s.phase,"idle");assert(landed===570||Math.abs(landed-492.2)<.01||Math.abs(landed-493.2)<.01);assert.equal(s.jumpTimes,2);
 }
});
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
test("native mode-40 K→L thirty stamina, stop mid-air, floor supers never fire while hovering, F63→I uses air grant",()=>{
 for(const link of [false,true]){
  let s=createStockRukiaNarutoPractice({training:true,allowDash:true,allowAirDash:true,allowAirBisha:true,allowGroundBisha:true,allowSuperBisha:true});
  const go=p=>{const r=stepStockRukiaNarutoPractice(s,{p1:p},{animation:s.tick%2===1});s=r.state;return r.receipt;};
  go({jump:true});while(s.p1.y>515)go({});
  const d=go(L);assert.equal(d.p1.mode,"air-dash");assert.equal(d.p1.energy,70);assert(d.events.some(e=>e.type==="air-dash-enter"));
  let launch=d.events.some(e=>e.effect===365);while(s.p1.phase==="air-dash"){const r=go({super:true,down:true});launch||=r.events.some(e=>e.effect===365);assert.equal(s.p1Mode,"air-dash");}
  assert(launch);assert.equal(s.p1.frame,63);if(link){assert.equal(go(I).p1.mode,"air-bisha");assert.equal(s.p1.from,"air-dash-fall");}
  else{for(let i=0;i<300&&s.p1Mode!=="walk";i++)go({});assert.equal(s.p1Mode,"walk");assert.equal(s.p1.frame,1);}
 }
});
