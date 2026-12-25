import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
for(const frame of [833,836])for(const key of ["attack","skill","super"])test(`Original #499 guard at F${frame} grants the authentic ${key} action`,()=>{
 let s=create({training:true,allowGuard:true,allowDownJ:true,allowDownU:true,allowSuperBisha:true});
 const go=(a={})=>{const r=step(s,{p1:a},{animation:s.tick%2===1});s=r.state;return r.receipt;};
 for(let n=0;n<130;n++)go();assert.equal(s.p1Qi,300);
 for(let i=0;i<50&&s.p1.frame!==833;i++)go({down:true});
 assert.equal(s.p1.frame,833);
 if(frame===836)for(let i=0;i<40&&s.p1.frame!==836;i++)go();
 assert.equal(s.p1.frame,frame);
 const r=go({down:true,[key]:true}),dest={attack:"down-j",skill:"down-u",super:"super-bisha"}[key];
 assert.equal(r.p1.mode,dest);const e=r.events.find(x=>x.type===dest+"-request");assert(e&&e.from==="guard"&&e.grantFrame===frame);
});
test("Original guard hit-stop and subsequent defense-hit stun do not authorize new skill",()=>{
 let s=create({training:true,allowGuard:true,allowDownJ:true,allowDownU:true,allowSuperBisha:true,allowJ1Guard:true});
 const go=(a={},b={})=>{const r=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=r.state;return r.receipt;};
 for(let i=0;i<100;i++)go();for(let i=0;i<80&&s.p2.x-s.p1.x>40;i++)go({right:true});go();go();
 for(let i=0;i<30&&s.p1.frame!==833;i++)go({down:true});assert.equal(s.p1.frame,833);
 go({down:true},{attack:true});
 for(let i=0;i<50&&!s.p1.defenseHiting;i++)go({down:true});
 assert(s.p1.defenseHiting);assert.equal(s.p1Hp,999);
 const r=go({down:true,attack:true,skill:true,super:true});assert.equal(r.p1.mode,"guard");assert(!r.events.some(e=>/^(down-j|down-u|super-bisha)-request$/.test(e.type)));
 while(s.freeze>1)go({down:true});assert(s.p1.defenseHiting);
 const post=go({down:true,attack:true});assert.equal(post.p1.mode,"guard");assert(!post.events.some(e=>e.type==="down-j-request"));
});
