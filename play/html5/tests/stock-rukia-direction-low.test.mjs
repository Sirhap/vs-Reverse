import test from "node:test";
import assert from "node:assert/strict";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaDownJContact as down} from "../core/stock-rukia-down-j.mjs";
import {isStockRukiaUpJContact as upJ} from "../core/stock-rukia-up-j.mjs";
import {isStockRukiaUpUContact as upU} from "../core/stock-rukia-up-u.mjs";
const config={training:true,allowDownJ:true,allowUpJ:true,allowUpU:true,allowMode40DownUHp:true,allowDownU:true};
for(const kind of ["downLink","upJ","upU"])test("actual original "+kind+" uses signed zero-life directional contacts, not a substituted standing target or KO",()=>{
 let s=create(config),count=0;
 const go=(p1={})=>{const r=step(s,{p1},{animation:s.tick%2===1});s=r.state;return r.receipt;};
 for(let t=0;t<3500&&count<33;t++)if(go(t<82?{right:true}:t===82?{}:{down:true,skill:true}).downUContact)count++;
 assert.equal(count,33);assert.equal(s.p2Hp,10);
 for(let i=0;i<180&&(s.p1Mode!=="walk"||s.p2Mode!=="idle");i++)go();
 let linked=false,rows=[],hits=[];
 for(let i=0;i<250;i++){
  const input=i===0?(kind==="downLink"?{down:true,attack:true}:kind==="upJ"?{up:true,attack:true}:{up:true,skill:true}):
    kind==="downLink"&&!linked&&s.p1Mode==="down-j"&&s.p1.frame===270?(linked=true,{up:true,skill:true}):{};
  const r=go(input);rows.push(r);if(r.contact)hits.push(r);
  if(s.p1Mode==="walk"&&s.p2Mode==="idle"&&i>30)break;
 }
 const shape=hits.map(r=>[r.contact.hitVO.id,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost,r.freeze,r.p2.mode]);
 const expected=kind==="downLink"?[["kj1",266,10,0,10,24,"down-j-hurt"],["zh3",445,0,0,0,24,"up-u-fly"]]:kind==="upJ"?[["kj2",306,10,0,10,3,"up-j-hurt"],["kj2",310,0,0,0,3,"up-j-hurt"]]:[["zh3",445,10,0,10,24,"up-u-fly"]];
 assert.deepEqual(shape,expected);
 for(const r of hits){
  const c=r.downJContact??r.upJContact??r.upUContact,owns=r.downJContact?down:r.upJContact?upJ:upU;assert(owns(c));assert(!owns({...c}));assert.equal(r.p2.frame,1033);
 }
 if(kind==="downLink"){assert(hits[1].upUContact.target.inAir&&hits[1].upUContact.victimFrame===1040&&hits[1].upUContact.hurtVelocity.y===-9);}
 if(kind==="upJ"){assert(hits[1].upJContact.victimFrame>=1034&&hits[1].upJContact.victimFrame<=1040);assert.equal(s.p1.y,stage.floors[1].y);}
 if(kind==="upU")assert.equal(s.p2.y,stage.floors[1].y);
 if(kind!=="upJ")assert(rows.some(r=>r.p2.frame===1046)&&rows.some(r=>r.p2.frame===1070)&&rows.some(r=>r.p2.frame===1079));
 assert.equal(s.p2Hp,0);for(let i=0;i<180&&s.p2Hp===0;i++)go();assert.equal(s.p2Hp,1000);
});
