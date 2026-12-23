import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function run({guard=false,on=true}={}){
 let s=create({training:true,allowThrows:on,allowGuard:true,allowJ1Guard:true,allowGroundU:true,allowDownU:true,allowMode40DownUHp:true,allowSuperBisha:true});const rows=[];
 function go(a={},b=guard?{down:true}:{}){const q=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=q.state;rows.push(q.receipt);return q.receipt;}
 function until(fn,a={},limit=5000){for(let i=0;i<limit;i++){const r=go(a);if(fn(r))return r;}throw Error("timed out "+s.p1Mode+" "+s.p2Mode);}
 return {go,until,rows,get s(){return s;}};
}
test("authentic walking two-seat close J/U and buffered priority, 24/24 hitstop; guard grabbed not broken, full health restored",()=>{
 for(const guarded of [false,true])for(const u of [false,true]){
   const q=run({guard:guarded});for(let i=0;i<81;i++)q.go({right:true});
   const opt={right:true,skill:true,...(!u?{attack:true,down:true,super:true}:{})};let req=q.until(r=>r.events.some(e=>e.type==="throw-request"),opt);
   assert.equal(req.p1.mode,"throw");q.until(r=>!!r.throwContact?.rawDamage);
   const h=q.rows.filter(r=>r.throwContact);assert.deepEqual(h.map(r=>[r.throwContact.hitVO.id,r.p2.mode,r.p2.hp,r.freeze]),u?[["sh2","throw-held",1000,24],["sh22","throw-u-fly",850,24]]:[["sh1","throw-held",1000,24],["sh12","throw-j-hurt",950,24]]);
   assert.equal(h[0].throwContact.bypassedGuard,guarded);assert.equal(h[0].p2.frame,1033);q.until(r=>r.restore.patches.some(p=>p.seat==="p2"&&p.key==="hp"&&p.after===1000));
 }
});
test("out of range cannot throw; real 33 S+U throws reach 10 and genuine near horizontal throw clamps and recovers",()=>{
 const q=run();q.go();for(let i=0;i<8;i++)q.go({left:true,skill:true});assert(!q.rows.some(r=>r.p1.mode==="throw"));
 for(let i=0;i<84;i++)q.go({right:true});q.go();q.go();let n=0;
 q.until(r=>{if(r.downUContact)n++;return n===33;},{down:true,skill:true});q.until(r=>r.p1.mode==="walk"&&r.p2.mode==="idle");
 assert.equal(q.s.p2Hp,10);
 q.until(r=>r.p1.mode==="throw",{right:true,attack:true});q.until(r=>r.throwContact?.hitVO.id==="sh12");
 const h=q.rows.filter(r=>r.throwContact);assert.deepEqual(h.map(r=>r.p2.hp),[10,0]);q.until(r=>r.restore.patches.some(p=>p.seat==="p2"&&p.after===1000));
});
