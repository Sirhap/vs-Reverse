import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function match(){
 let s=create({training:true,allowDash:true,allowSuperBisha:true,allowGroundBisha:true,allowGuard:true,allowJ1Guard:true});
 const go=(p={},b={})=>{const n=step(s,{p1:p,p2:b},{animation:s.tick%2===1});s=n.state;return n.receipt;};
 const until=(fn,p={},b={},n=650)=>{while(n-->0){const r=go(p,b);if(fn(r))return r;}throw Error("missing source state "+JSON.stringify(s.p1));};
 return {go,until,get s(){return s;}};
}
test("actual F28 passes through Naruto; F29..37 transitions into owned I or S+I on either side, never fake 上必杀",()=>{
 for(const superMove of [false,true]){
  const q=match();for(let i=0;i<77;i++)q.go({right:true});q.go();
  const d=q.go({dash:true});assert.equal(d.p1.mode,"dash");assert.equal(d.p1.energy,80);
  while(q.s.p1.frame<35)q.go();assert(q.s.p1.x>q.s.p2.x);
  q.go({up:true,super:true});assert.equal(q.s.p1Mode,"dash");
  const c=q.go({super:true,down:superMove}),ev=c.events.find(e=>e.from==="dash");
  assert.equal(c.p1.mode,superMove?"super-bisha":"ground-bisha");assert(ev.grantFrame>=29&&ev.grantFrame<=37);assert.equal(ev.qiBefore-ev.qiAfter,superMove?300:100);
 }
});
test("holding L repeats genuine dashes, overload gates the next one and recovers slowly; no private-mode flag",()=>{
 const q=match(),p={dash:true},ent=[];q.until(r=>{const e=r.events.find(e=>e.type==="dash-enter");if(e)ent.push([e.energyBefore,e.energyAfter,e.energyOverLoad]);return ent.length===6;},p);
 // Successive F43 callbacks give a few 30Hz regen pulses before the next entry.
 assert.equal(ent[0][0],100);assert.equal(ent.at(-1)[1],0);assert.equal(ent.at(-1)[2],true);
 q.until(r=>r.events.some(e=>e.type==="dash-idle"));for(let i=0;i<20;i++)assert(!q.go(p).events.some(e=>e.type==="dash-enter"));
 const next=q.until(r=>r.events.some(e=>e.type==="dash-enter"),p);assert(next.events[0].energyBefore>=20);
 const inactive=create({allowDash:true});assert.equal(step(inactive,{p1:p}).state.p1Mode,"walk");
});
test("actual Naruto F132/F133 overlap cannot hit phased shunpo, but the same J punishes its real brake",()=>{
 for(const [walk,at,shouldHit] of [[48,6,false],[12,13,true]]){
  const q=match();for(let i=0;i<walk;i++)q.go({right:true});q.go();
  const rows=[];for(let i=0;i<31;i++)rows.push(q.go(i===0?{dash:true}:{},i===at?{attack:true}:{}));
  const near=rows.find(r=>r.p2.frame===132);assert(near);assert(Math.abs(near.p1.x-near.p2.x)<50);
  const hit=rows.find(r=>r.contact?.targetSeat===1);assert.equal(!!hit,shouldHit);
  if(hit){assert.equal(hit.p1.hp,980);assert(hit.events.some(e=>e.type==="dash-hurt"&&e.frame>=38&&e.frame<43));}
  else assert(near.p1.frame>=29&&near.p1.frame<38);
 }
});

test("floor source poll: J/U/guard/I precede held L, but L wins against K; nonexistent upper I does not cancel L",()=>{
 for(const [keys,mode] of [[{attack:true},"j1"],[{skill:true},"ground-u"],[{down:true},"guard"],[{super:true},"ground-bisha"],
    [{super:true,down:true},"super-bisha"],[{up:true,super:true},"dash"],[{jump:true},"dash"]]){
   let s=create({training:true,allowDash:true,allowGroundU:true,allowGuard:true,allowSuperBisha:true,allowGroundBisha:true});
   s=step(s,{}).state;const r=step(s,{p1:{dash:true,...keys}});assert.equal(r.state.p1Mode,mode);assert.equal(r.state.p1.energy,mode==="dash"?80:100);
 }
});
test("caster-only pause advances just the casting FighterMain's stamina clock after an actual L cancel",()=>{
 for(const [mode,keys] of [["ground-bisha",{super:true}],["super-bisha",{down:true,super:true}]]){
   const q=match();q.go({dash:true});q.until(r=>r.p1.frame===29);q.go(keys);
   q.until(()=>q.s.p1.casterOnly);const start=q.s,held=[];
   while(q.s.p1.casterOnly){const anim=q.s.tick%2===1;held.push([anim,q.go()]);}
   let energy=start.p1Energy,cooldown=start.p1EnergyCooldown;
   for(const [anim,r] of held){
     assert.equal(r.worldRan,false);assert.equal(r.restore.worldRan,false);assert.equal(r.p2.x,start.p2.x);
     if(anim){if(cooldown>0)cooldown--;else if(energy<100)energy+=1.1;}
     assert.equal(r.p1.energy,energy);assert.equal(r.p1.energyCooldown,cooldown);
   }
   assert.equal(q.s.p1Mode,mode);assert(energy>80);
 }
});
