import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
const cfg={training:true,allowAirJump:true,allowAirJ:true,allowAirU:true,allowAirBisha:true,allowAirDash:true,allowDash:true,allowUpJ:true,allowGuard:true,allowJ1Guard:true};
function setup(){
 let s=create(cfg),i=0;const rows=[];
 const tick=(p1={})=>{const r=step(s,{p1},{animation:++i%2===0});s=r.state;rows.push(r.receipt);return r.receipt;};
 const until=(predicate,held={})=>{for(let n=0;n<900;n++){if(predicate(s))return;tick(held);}throw Error("free source missing "+JSON.stringify([s.p1Mode,s.p1.frame,s.p1.x,s.p1.y]));};
 const roof=()=>{tick({jump:true});until(s=>s.p1.inAir&&s.p1.y<550);until(s=>s.p1.x<285,{left:true});until(s=>s.p1Mode==="walk"&&Math.abs(s.p1.y-493.2)<.001);};
 return {tick,until,roof,rows,get state(){return s}};
}
for(const origin of ["air-dash-fall","platform-fall","drop","up-j-fall"]){
 for(const action of ["attack","skill","super","jump","dash"]){
 test("genuine original "+origin+" F63 "+action+" grant or capacity gate",()=>{
  const f=setup();
  if(origin==="air-dash-fall"){f.tick({jump:true});f.until(s=>s.p1.inAir&&s.p1.y<551);f.tick({dash:true});f.until(s=>s.p1Mode==="air-dash"&&s.p1.phase==="fall");}
  else if(origin==="up-j-fall"){f.tick({up:true,attack:true});f.until(s=>s.p1Mode==="up-j"&&s.p1.phase==="fall");}
  else {f.roof();if(origin==="drop"){f.tick({jump:true,down:true});f.until(s=>s.p1Mode==="jump"&&s.p1.phase==="drop");}else f.until(s=>s.p1Mode==="platform-fall",{right:true});}
  assert.equal(f.state.p1.frame,63);const mark=f.rows.length;f.tick({[action]:true});for(let n=0;n<350;n++)f.tick();
  const events=f.rows.slice(mark).flatMap(r=>r.events),type={attack:"air-j-request",skill:"air-u-request",super:"air-bisha-request",jump:"fall-air-k",dash:"air-dash-enter"}[action],e=events.find(e=>e.type===type);
  const denied=(origin==="air-dash-fall"||origin==="drop")&&["jump","dash"].includes(action);
  if(denied){assert(!e);assert(!events.some(e=>e.type==="air-launch"||e.type==="air-dash-enter"));}
  else{
   assert(e,"missing true source action");assert.equal(e.from,origin==="up-j-fall"&&action==="jump"?"up-j":origin);
   if(action==="jump"){assert(events.some(e=>e.type==="air-launch"&&e.frame===53));}
   else{assert.equal(e.grantFrame,63);if(action==="dash")assert.equal(e.energyBefore-e.energyAfter,30);}
  }
  assert.equal(f.state.p1Mode,"walk");assert.equal(f.state.p2Hp,1000);
 });
 }
}
test("walking off original roof retains two jump uses; first actual F63 air K takes one, second takes last, third is refused",()=>{
 const f=setup();f.roof();f.until(s=>s.p1Mode==="platform-fall",{right:true});assert.equal(f.state.p1.jumpTimes,2);
 f.tick({jump:true});f.until(s=>s.p1.frame===53);assert.equal(f.state.p1.jumpTimes,1);
 f.until(s=>s.p1.frame===58);f.until(s=>s.p1.frame===53,{jump:true});assert.equal(f.state.p1.jumpTimes,0);
 const mark=f.rows.length;for(let n=0;n<95&&f.state.p1Mode!=="walk";n++)f.tick({jump:true});
 assert(!f.rows.slice(mark).some(r=>r.events.some(e=>e.type==="air-launch")));
});
test("active W+J F317 lacks Air J; only the subsequent actual F329 fall grants it",()=>{
 const f=setup();f.tick({up:true,attack:true});f.until(s=>s.p1Mode==="up-j"&&s.p1.frame===317);
 const early=f.tick({attack:true});assert(!early.events.some(e=>e.type==="air-j-request"));
 f.until(s=>s.p1Mode==="up-j"&&s.p1.phase==="fall");
 const row=f.tick({attack:true});const e=row.events.find(e=>e.type==="air-j-request");
 assert.deepEqual([e.from,e.grantFrame],["up-j-fall",63]);
});
