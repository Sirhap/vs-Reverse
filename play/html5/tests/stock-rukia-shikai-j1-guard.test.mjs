import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaJ1GuardContact} from "../core/stock-rukia-j1-guard.mjs";
export function practice(){
 let s=create({training:true,allowWanKai:true,allowMode40J1Hp:true,allowJ1Guard:true,allowJ1GuardBreak:true});
 function go(p1={},p2={}){const n=step(s,{p1,p2},{animation:s.tick%2===1});s=n.state;return n.receipt;}
 go();go({attack:true,jump:true});for(let i=0;i<400&&s.p1.phase!=="idle";i++)go();
 assert.equal(s.p1.actorSymbol,952);
 return {go,get s(){return s;}};
}
test("Transformed genuine front block+break retains #737 fist defense; true rear sword uses #519",()=>{
 const q=practice(),hits=[];
 function strike(rear){
   const g={down:true,...(rear?{right:true}:{left:true})};
   for(let i=0;i<500;i++){
     const {p1:a,p2:b,p1Mode,p2Mode}=q.s,delta=b.x-a.x;
     let key={};
     if(p1Mode==="shikai"){
       if(delta>95)key.right=true;else if(delta<80)key.left=true;
       else if(a.phase==="idle"&&a.facing===1&&b.defenseActive&&!q.s.p1J)key.attack=true;
     }
     const r=q.go(key,g);if(!r.j1GuardContact)continue;
     assert(isStockRukiaJ1GuardContact(r.j1GuardContact));assert(!isStockRukiaJ1GuardContact({...r.j1GuardContact}));return r;
   }
   assert.fail("could not strike from transformed native host");
 }
 for(let i=0;i<300&&hits.at(-1)?.j1GuardContact.kind!=="break";i++)hits.push(strike(false));
 const blocks=hits.slice(0,-1).map(h=>h.j1GuardContact);assert(blocks.length>=16);assert.equal(blocks[0].energyAfter,94);
 assert(blocks.every(c=>c.kind==="block"&&c.hitType===1&&c.hpLost===1.5&&Math.abs(c.energyBefore-c.energyAfter-6)<1e-7&&c.effect.symbolId===571&&c.effect.soundId===14));
 const br=hits.at(-1),c=br.j1GuardContact;assert(c.energyBefore>=0&&c.energyBefore<6);
 assert.deepEqual([c.kind,c.hpLost,c.energyAfter,br.p2.frame,br.p2.mode,br.freeze,c.breakFx.symbolId,c.breakFx.soundId],["break",4.5,0,1033,"hurt",30,679,6]);
 const rear=strike(true).j1GuardContact;assert.deepEqual([rear.reason,rear.kind,rear.hpLost,rear.effect.symbolId,rear.effect.soundId],["rear","hit",30,519,27]);
});
