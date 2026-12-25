import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
const J={attack:true},SU={down:true,skill:true},G={down:true},rear={down:true,right:true};
function setup(p2,allow=true){
  let s=create({training:true,allowMode40J1Hp:allow,allowJ1Guard:true,allowJ1GuardBreak:true,allowGuard:true,allowDownU:true});
  const rows=[];
  function go(p1={},p2={}){
    const n=step(s,{p1,p2},{animation:s.tick%2===1});s=n.state;rows.push(n.receipt);return n.receipt;
  }
  let caught=0;for(let t=0;t<3500&&caught<33;t++)if(go(t<82?{right:true}:t===82?{}:SU,p2).downUContact)caught++;
  assert.equal(caught,33);assert.equal(s.p2Hp,10);
  return {go,rows,get s(){return s}};
}
test("from 33 genuine S+U hits to 10 HP, rear J1 clamps to zero, no KO, retains real hurt and can be hit at 0 before restoring",()=>{
  const q=setup(rear);let fired=0;
  for(let i=0;i<240&&fired<2;i++){const r=q.go(q.s.p1Mode==="walk"&&q.s.p2Mode==="guard"?J:{},rear);if(r.j1GuardContact)fired++;}
  const hits=q.rows.filter(r=>r.j1GuardContact);assert.equal(hits.length,2);
  assert.deepEqual(hits.map(r=>[r.j1GuardContact.hpBefore,r.p2.hp,r.j1GuardContact.hpLost,r.j1GuardContact.reason,r.p2.mode,r.p2.frame,r.freeze]),
    [[10,0,10,"rear","hurt",1033,3],[0,0,0,"rear","hurt",1033,3]]);
});
import {readStockRukiaJ1HpDebit,resolveStockRukiaJ1Contact,enterStockRukiaJ1,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {resolveStockRukiaJ1GuardContact,stepStockNarutoPracticeGuard,isStockRukiaJ1GuardContact} from "../core/stock-rukia-j1-guard.mjs";
test("stand at 10, stand at zero, then exactly 60 running callbacks after hurt to restore; no defeat/victory",()=>{
  const q=setup({});let hits=0,wait=0;
  for(let i=0;i<230&&hits<2;i++){
    if(q.s.p2Mode==="idle")wait++;
    const r=q.go(q.s.p1Mode==="walk"&&q.s.p2Mode==="idle"&&wait>=9?J:{});
    if(r.contact)hits++;
  }
  const rs=q.rows.filter(r=>r.contact?.hitVO.id==="k1");assert.equal(rs.length,2);
  assert.deepEqual(rs.map(r=>[r.contact.victimFrame,r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost,r.p2.alive,r.p2.frame,r.contact.effect.symbolId]),
    [[1,10,0,10,true,1033,662],[1,0,0,0,true,1033,662]]);
  let healed;
  for(let i=0;i<150&&!healed;i++){const r=q.go();if(r.restore.patches.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===0&&p.after===1000))healed=r;}
  assert(healed);const tail=q.rows.slice(q.rows.indexOf(rs[1]),q.rows.indexOf(healed)+1);
  const hurt=tail.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===21);assert(hurt>0);
  assert.equal(tail.slice(hurt+1).filter(r=>r.worldRan).length,60);assert.equal(healed.p2.mode,"idle");
});
test("real P2 late defense at 10 HP takes 30 raw/10 actual; true front guard at zero still costs stamina and shows only the defense spark",()=>{
  const q=setup({});let wait=0,first,second;
  for(let i=0;i<230&&!second;i++){
    if(q.s.p2Mode==="idle")wait++;
    const jab=q.s.p1Mode==="walk"&&(first?q.s.p2Mode==="guard":q.s.p2Mode==="idle"&&wait>=9);
    const p2=first?{...G,left:true}:q.s.p1.frame===150||q.s.p2Mode==="guard"?G:{};
    const r=q.go(jab?J:{},p2);if(r.j1GuardContact){if(!first)first=r;else second=r;}
  }
  assert.deepEqual([first.j1GuardContact.reason,first.j1GuardContact.hpLost,first.p2.hp,first.j1GuardContact.victimFrame],["startup",10,0,1016]);
  const c=second.j1GuardContact;assert(isStockRukiaJ1GuardContact(c));
  assert.deepEqual([c.kind,c.reason,c.hpBefore,c.hpAfter,c.hpLost,c.chip,c.energyBefore,c.energyAfter,c.effect.symbolId,c.effect.soundId,second.freeze,second.p2.alive],
    ["block","front",0,0,0,1.5,100,94,571,14,3,true]);
});
test("source arithmetic only: nominal full/rear, front, break thresholds include exact debit, already-zero and two independently clamped deductions",()=>{
  for(const [kind,hp,afterFirst,hpAfter] of [
    ["hit",30,0,0],["hit",30.5,.5,.5],["hit",0,0,0],["block",1.75,.25,.25],["block",1.5,0,0],["block",.5,0,0],
    ["break",5,3.5,.5],["break",4.5,3,0],["break",2.5,1,0],["break",1.5,0,0],["break",.5,0,0],["break",0,0,0]]){
    assert.deepEqual(readStockRukiaJ1HpDebit(hp,kind),{hpBefore:hp,afterFirst,hpAfter,hpLost:hp-hpAfter});
    assert(!isStockRukiaJ1GuardContact(readStockRukiaJ1HpDebit(hp,kind)));
  }
});
test("strict diagnostics cannot forge this training pair with a mode number or copied receipt; min HP does not infer KO either",()=>{
  let a=enterStockRukiaJ1(createStockRukiaWalk({x:500,y:570,facing:1}),J,{alive:true,grounded:true});
  a=stepStockRukiaJ1(stepStockRukiaJ1(a,{animation:true}),{animation:true});
  for(const hp of [0,1,1.5,4.5]){
    let b=createStockWalk("naruto",{x:515,y:570,facing:-1});
    for(let i=0;i<4;i++)b=stepStockNarutoPracticeGuard(b,G,{hp,energy:4,energyCooldown:24,animation:true});
    const fake={mode:40,allowMode40J1Hp:true,allowBreak:true,animation:true,opposingPair:true,counterContact:false};
    assert.equal(resolveStockRukiaJ1GuardContact(a,b,fake),null);
    const stand={...b,frame:1,actionLabel:"站立",actionState:0,cachedBodyFrame:1,defending:false};
    assert.equal(resolveStockRukiaJ1Contact({...fake,animationTick:true,attacker:a,victim:stand}),null);
  }
  assert.equal(create({training:false,allowMode40J1Hp:true}).allowMode40J1Hp,false);
});

import {enterStockRukiaJ2,stepStockRukiaJ2,resolveStockRukiaJ2Contact} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3,resolveStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";
import {isStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";
test("physical old-form J1/J2/J3 retain all three independently clamped original impacts at training zero",()=>{
 const sweep=(allowed)=>{
  let s=create({training:true,allowChain:true,allowFinisher:true,allowMode40J1Hp:allowed,allowDownU:true,allowMode40DownUHp:true}),catches=0;
  const go=(p1={})=>{const r=step(s,{p1},{animation:s.tick%2===1});s=r.state;return r.receipt;};
  for(let t=0;t<3500&&catches<33;t++)if(go(t<82?{right:true}:t===82?{}:SU).downUContact)catches++;
  assert.equal(s.p2Hp,10);
  for(let t=0;t<180&&(s.p1Mode!=="walk"||s.p2Mode!=="idle");t++)go();
  const hits=[];
  for(let i=0;i<180;i++){const r=go(J);if(r.contact)hits.push(r);if(s.p1Mode==="walk"&&i>30)break;}
  return hits;
 };
 const rows=sweep(true);
 assert.deepEqual(rows.map(r=>[r.contact.hitVO.id,r.contact.rawDamage,r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost,r.p2.frame,r.p2.alive,r.freeze]),[
  ["k1",30,10,0,10,1033,true,3],["k2",30,0,0,0,1033,true,3],["k3",80,0,0,0,1033,true,24]]);
 assert.equal(sweep(false).length,0);
});
test("ordinary J2/J3 cannot receive low-HP permission from caller mode numbers, copied victims or hit receipts",()=>{
 let a=enterStockRukiaJ1(createStockRukiaWalk({x:500,y:570,facing:1}),J,{alive:true,grounded:true});
 while(a.frame<157)a=stepStockRukiaJ1(a,{animation:true});
 let b=enterStockRukiaJ2(a,J);while(b.frame<180)b=stepStockRukiaJ2(b,{animation:true});
 const victim=hp=>({...createStockWalk("naruto",{x:b.x+9,y:570,facing:-1}),fighterId:"naruto",actorSymbol:737,alive:true,grounded:true,cachedBodyFrame:1,hitGap:0,canBeHit:true,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000,hp,actionLabel:"站立",actionState:0});
 const args={animationTick:true,opposingPair:true,counterContact:false,mode:40,allowMode40J2Hp:true,allowMode40J3Hp:true};
 for(const hp of [0,1,30])assert.equal(resolveStockRukiaJ2Contact({...args,attacker:b,victim:victim(hp)}),null);
 assert(resolveStockRukiaJ2Contact({...args,attacker:b,victim:victim(1000)}));
 while(b.frame<184)b=stepStockRukiaJ2(b,{animation:true});
 let c=enterStockRukiaJ3(b,J);while(c.frame<211)c=stepStockRukiaJ3(c,{animation:true});
 for(const hp of [0,1,80])assert.equal(resolveStockRukiaJ3Contact({...args,attacker:c,victim:victim(hp)}),null);
 const good=resolveStockRukiaJ3Contact({...args,attacker:c,victim:victim(1000)});assert(isStockRukiaJ3Contact(good));
 assert(!isStockRukiaJ3Contact({...good}));
});
