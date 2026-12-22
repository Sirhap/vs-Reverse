import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaDownUContact} from "../core/stock-rukia-down-u.mjs";
import {isStockRukiaJ1GuardContact} from "../core/stock-rukia-j1-guard.mjs";
const SU={down:true,skill:true},G={down:true};
function lab(options={}){
  let state=create({training:true,allowGuard:true,allowDownU:true,allowMode40DownUHp:true,...options});
  const hits=[];
  const go=(p1={},p2={})=>{
    const n=step(state,{p1,p2},{animation:state.tick%2===1});state=n.state;
    if(n.receipt.downUContact)hits.push(n.receipt);return n.receipt;
  };
  for(let i=0;i<72;i++)go({right:true},G);go({},G);
  for(let i=0;i<3400&&hits.length<33;i++)go(SU,G);
  assert.equal(hits.length,33);assert.equal(state.p2Hp,10);
  return {go,hits,get state(){return state}};
}
test("hold the actual two keys for 35 casts: canonical warm, stopped #737 F1033 takes 10→0 and 0→0, not a J1 or guard break",()=>{
  const q=lab();
  for(let i=0;i<240&&q.hits.length<35;i++)q.go(SU,G);
  assert.deepEqual(q.hits.slice(33).map(r=>{const c=r.downUContact;return [isStockRukiaDownUContact(c),isStockRukiaJ1GuardContact(c),c.victimFrame,c.hitVO.id,c.hpBefore,c.hpAfter,c.hpLost,c.rawDamage,c.effect.symbolId,c.effect.soundId,r.freeze,r.p2.alive,r.p2.mode]}),
    [[true,false,1033,"zh2",10,0,10,30,397,25,24,true,"down-u-hurt"],[true,false,1033,"zh2",0,0,0,30,397,25,24,true,"down-u-hurt"]]);
});
test("after releasing keys at ten HP, actual F1 and held guard F1018 both take S+U, even at zero: 34 animators release, restore after 60 live callbacks",()=>{
  for(const guarding of [false,true]){
    const q=lab(),target=guarding?G:{};
    for(let wanted=34;wanted<=35;wanted++){
      for(let i=0;i<130&&(q.state.p2Mode!==(guarding?"guard":"idle")||guarding&&q.state.p2.frame!==1018||q.state.p1Mode!=="walk");i++)q.go({},target);
      assert.equal(q.state.p2Mode,guarding?"guard":"idle");assert.equal(q.state.p2Hp,wanted===34?10:0);
      for(let i=0;i<60&&q.hits.length<wanted;i++)q.go(SU,target);
      const r=q.hits[wanted-1],c=r.downUContact;
      assert.deepEqual([c.victimFrame,c.bypassedGuard,c.hpBefore,c.hpAfter,r.p2.energy,r.p2.alive,r.p2.frame,r.freeze],
        [guarding?1018:1,guarding,wanted===34?10:0,0,100,true,1033,24]);
    }
    const rows=[];
    for(let i=0;i<200;i++){const r=q.go({},target);rows.push(r);
      if(r.restore.patches.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===0&&p.after===1000))break;}
    assert(rows.slice(0,23).every(r=>!r.worldRan));assert(rows[23].worldRan);
    const anim=rows.filter(r=>r.worldRan&&(r.tick-1)%2===1);
    assert.deepEqual(anim.slice(0,33).map(r=>r.p2.frame),Array(33).fill(1033));
    assert.deepEqual(anim.slice(0,5).map(r=>r.p2.hitGap),[3,2,1,0,0]);
    assert.deepEqual([anim[33].p2.frame,anim[33].p2.mode,anim[33].p2.alive],[1,"idle",true]);
    const lastHurt=rows.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===21);
    assert.equal(rows.slice(lastHurt+1).filter(r=>r.worldRan).length,60);assert.equal(rows.at(-1).p2.hp,1000);
  }
});
test("a J1-only training grant does not admit low S+U, nor does an S+U-only grant authorize J1; non-training never admits either",()=>{
  const j=lab({allowMode40DownUHp:false,allowMode40J1Hp:true});
  for(let i=0;i<99;i++)j.go(SU,G);assert.equal(j.hits.length,33);
  const su=lab({allowMode40J1Hp:false,allowJ1Guard:true});
  for(let i=0;i<130&&!(su.state.p1Mode==="walk"&&su.state.p2Mode==="guard"&&su.state.p2.frame===1018);i++)su.go({}, {down:true,right:true});
  const rows=[su.go({attack:true},{down:true,right:true})];for(let i=0;i<25;i++)rows.push(su.go({},{down:true,right:true}));
  assert(rows.some(r=>r.p1.frame===151));assert(!rows.some(r=>r.contact));assert.equal(su.state.p2Hp,10);
  assert.equal(create({training:false,allowDownU:true,allowMode40DownUHp:true}).allowMode40DownUHp,false);
  assert.equal(create({training:true,allowDownU:false,allowMode40DownUHp:true}).allowMode40DownUHp,false);
});
