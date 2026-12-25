import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaGroundUContact} from "../core/stock-rukia-ground-u-contact.mjs";

function match(options={}){
  let s=createStockRukiaNarutoPractice({training:true,allowGroundU:true,...options});
  const rows=[];
  const step=(p1={},p2={})=>{
    const next=stepStockRukiaNarutoPractice(s,{p1,p2},{animation:s.tick%2===0});
    s=next.state;rows.push(next.receipt);return next.receipt;
  };
  const repeat=(n,input)=>{for(let i=0;i<n;i++)step(input);};
  return {step,repeat,rows,state:()=>s};
}
test("Mode 40 neutral U at normal births: original cels, gains, freeze and both living floor reactions",()=>{
  const m=match();m.step();m.step({skill:true});m.repeat(200);
  const impactIndex=m.rows.findIndex(r=>r.groundUContact),hit=m.rows[impactIndex];
  assert(hit,"neutral U must be admitted from the actual training seat");
  assert(isStockRukiaGroundUContact(hit.groundUContact));assert(!isStockRukiaGroundUContact({...hit.groundUContact}));
  assert.deepEqual([hit.contact.chain,hit.contact.sourceFrame,hit.contact.hpBefore,hit.contact.hpAfter,hit.freeze],
    ["ground-u",345,1000,900,24]);
  assert.deepEqual([hit.contact.hitVO.id,hit.contact.ownerQiDelta,hit.contact.targetQiDelta,hit.p1.energy],["zh1",15,8,100]);
  assert.deepEqual([hit.p2.mode,hit.p2.frame,hit.p2.vecX,hit.contact.effect.symbolId],["ground-u-fly",1033,10,679]);
  assert(m.rows.slice(impactIndex+1,impactIndex+24).every(r=>!r.worldRan&&r.p2.x===hit.p2.x&&r.p2.frame===1033));
  assert(m.rows[impactIndex+24].worldRan);
  const events=m.rows.flatMap(r=>r.events),qi=events.filter(e=>e.type==="qi");
  assert.deepEqual(qi.map(e=>[e.frame,e.gain,e.before,e.after]),[[338,5,300,300]]);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[339,77],[341,82]]);
  assert.deepEqual(events.filter(e=>e.type==="ground-u-shine").map(e=>[e.frame,e.color,e.alpha]),[[341,0x2ab3fb,.2]]);
  assert.deepEqual(events.filter(e=>e.type==="hurt-fly-voice").map(e=>e.soundId),[1]);
  assert.deepEqual(events.filter(e=>e.effects).map(e=>[e.type,e.frame,e.effects[0].symbol,e.effects[0].soundId]),[
    ["normal-floor",1061,543,16],["low-floor",1070,261,22]]);
  assert(m.rows.some(r=>r.p2.frame===1046&&r.p2.childFrame===2));
  assert(m.rows.some(r=>r.p2.frame===1061&&r.p2.inAir));
  assert(m.rows.some(r=>r.p2.frame===1079));
  assert.equal(m.rows.filter(r=>r.groundUContact).length,1);
  assert.equal(m.state().p2Mode,"idle");assert.equal(m.state().p2Hp,1000);
});

test("all five growing marker contacts use actual spacing; mirrored attack and far whiff are not birth aliases",()=>{
  for(const [walks,expected] of [[65,341],[47,342],[35,343],[22,344],[0,345],[108,341],[-20,null]]){
    const m=match();
    m.repeat(Math.abs(walks),walks<0?{left:true}:{right:true});
    m.repeat(14); // warm settled stance, including facing Naruto after crossing
    const {p1,p2}=m.state();
    m.step({skill:true});m.repeat(60);
    const hits=m.rows.filter(r=>r.groundUContact);
    assert.deepEqual(hits.map(r=>r.contact.sourceFrame),expected?[expected]:[],`walks=${walks}`);
    assert(m.rows.some(r=>r.events.some(e=>e.type==="swing"&&e.frame===341)));
    if(expected){
      const c=hits[0].groundUContact;
      assert.deepEqual([c.attacker.x,c.attacker.facing,c.target.x,c.hurtVelocity.x],
        [p1.x,p1.facing,p2.x,10*p1.facing]);
    }
  }
});

test("a displaced, already damaged Naruto takes U without respawn; busy/directional/mixed attempts do not queue",()=>{
  const m=match();m.repeat(75,{right:true});m.step();m.step({attack:true});
  for(let i=0;i<110&&(m.state().p1Mode!=="walk"||m.state().p2Mode!=="idle");i++)m.step();
  assert.equal(m.state().p2Hp,970);const x=m.state().p2.x;assert(x>637.1);
  m.step({skill:true});m.repeat(150);
  const hit=m.rows.find(r=>r.groundUContact);
  assert(hit);assert.deepEqual([hit.contact.hpBefore,hit.contact.hpAfter,hit.groundUContact.target.x],[970,870,x]);
  for(const [p1,p2,opts] of [[{skill:true}, {},{allowGroundU:false}],
    [{skill:true,attack:true}, {},{}],[{skill:true,right:true},{},{}],[{skill:true},{attack:true},{}]]){
    const g=match(opts);g.step();g.step(p1,p2);g.repeat(80);
    assert(!g.rows.some(r=>r.p1.mode==="ground-u"||r.groundUContact));
  }
});

test("inputs consumed during U/fly do not queue; a fresh P2 attack survives HP regeneration after getting up",()=>{
  const m=match();m.step();m.step({skill:true});
  while(m.rows.length<60&&!m.rows.at(-1).groundUContact)m.step();
  assert(m.rows.at(-1).groundUContact);
  const blocked=m.step({skill:true},{attack:true});
  assert.deepEqual(blocked.events.map(e=>[e.seat,e.reason]),[[1,"hitstop"],[2,"hitstop"]]);
  for(let i=0;i<160&&m.state().p2Mode!=="idle";i++)m.step({skill:true},{attack:true});
  assert.equal(m.state().p2Hp,900);assert.equal(m.state().p2Mode,"idle");
  assert.equal(m.rows.flatMap(r=>r.events).filter(e=>e.type==="ground-u-request").length,1);
  assert(!m.rows.some(r=>r.events.some(e=>e.type==="attack-request"&&e.seat===2)));
  m.step();m.step({},{attack:true});m.repeat(32);
  assert(m.rows.some(r=>r.p2.mode==="j1"&&r.restore.patches.some(p=>p.seat==="p2"&&p.key==="hp"&&p.after===1000)));
  assert.equal(m.state().p2Mode,"idle");assert.equal(m.state().p2.hp,1000);
});

test("ground U charges no stamina after real guard chip and regenerates as an active skill, not idle",()=>{
  const m=match({allowGuard:true});m.repeat(74,{right:true});m.step();m.repeat(12,{down:true});
  m.step({down:true},{attack:true});
  for(let n=0;n<50&&m.state().p1Hp===1000;n++)m.step({down:true});
  assert.equal(m.state().p1Energy,96);
  for(let n=0;n<80&&(m.state().p1Mode!=="walk"||m.state().p2Mode!=="idle"||m.state().p1EnergyCooldown>3);n++)m.step();
  m.step({skill:true});
  for(let n=0;n<30&&m.state().p1.frame!==341;n++)m.step();
  assert.equal(m.state().p1.frame,341);assert.equal(m.state().p1Energy,97.1);
});
test("actual original neutral U and F157→U use distinct signed live-zero ordinary fly without killing Naruto",()=>{
 for(const link of [false,true]){
  const m=match({allowDownU:true,allowMode40DownUHp:true,allowChain:true,allowMode40J1Hp:true});
  let catches=0;
  for(let t=0;t<3500&&catches<33;t++)if(m.step(t<82?{right:true}:t===82?{}:{down:true,skill:true}).downUContact)catches++;
  assert.equal(catches,33);assert.equal(m.state().p2Hp,10);
  for(let i=0;i<180&&(m.state().p1Mode!=="walk"||m.state().p2Mode!=="idle");i++)m.step();
  if(link){
   m.step({attack:true});
   for(let i=0;i<60&&m.state().p1.frame!==157;i++)m.step();assert.equal(m.state().p1.frame,157);assert.equal(m.state().p2Hp,0);
  }
  m.step({skill:true});
  let hit;
  for(let i=0;i<70&&!hit;i++){const r=m.step();if(r.groundUContact)hit=r;}
  assert(hit);const c=hit.groundUContact;
  assert(isStockRukiaGroundUContact(c));assert(!isStockRukiaGroundUContact({...c}));
  assert.deepEqual([c.hpBefore,c.hpAfter,c.hpLost,c.rawDamage,c.trainingLivingZero,hit.freeze,hit.p2.frame,hit.p2.mode],[link?0:10,0,link?0:10,100,true,24,1033,"ground-u-fly"]);
  const run=[];for(let i=0;i<230&&m.state().p2Hp<1000;i++)run.push(m.step());
  assert(run.some(r=>r.p2.frame===1046)&&run.some(r=>r.p2.frame===1070)&&run.some(r=>r.p2.frame===1079));
  assert.equal(m.state().p2Hp,1000);assert.equal(m.state().p2Mode,"idle");
 }
});
test("real two-seat ground U on original front, back and stamina-exhausted guard never substitutes the J guards or fake ordinary fly",()=>{
 for(const kind of ["front","rear","break"]){
  const m=match({allowJ1Guard:true,allowJ1GuardBreak:true,allowMode40J1Hp:true}),held={down:true,...(kind==="rear"?{right:true}:{})};
  const go=(p1={})=>m.step(p1,held);
  if(kind==="break"){
   for(let i=0;i<82;i++)go({right:true});go();
   for(let i=0;i<14;i++){while(m.state().p1Mode!=="walk")go();go({attack:true});for(let k=0;k<70;k++){const r=go();if(r.j1GuardContact)break;}}
   while(m.state().p1Mode!=="walk")go();assert.equal(m.state().p2.energy,16);
  }else for(let t=0;t<12;t++)go();
  go({skill:true});let r;
  for(let t=0;t<80&&!r;t++){const n=go();if(n.groundUGuardContact)r=n;}
  assert(r);assert.deepEqual([r.contact.kind,r.contact.effect.symbolId,r.freeze,r.p2.mode],[kind==="rear"?"hit":kind==="break"?"break":"block",kind==="rear"?679:663,kind==="break"?30:24,kind==="rear"?"ground-u-fly":kind==="break"?"hurt":"guard"]);
  if(kind==="break")assert.deepEqual([r.contact.hpLost,r.contact.energyAfter,r.contact.hitGap],[15,0,10]);
 }
});
