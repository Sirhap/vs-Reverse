import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaPractice,stepStockRukiaPractice,isStockRukiaPracticeReceipt} from "../core/stock-rukia-practice.mjs";
import {isStockRukiaAirUContact} from "../core/stock-rukia-air-u-contact.mjs";
import {isStockRukiaAirJContact,isStockRukiaAirJReceipt} from "../core/stock-rukia-air-j.mjs";
import {isStockRukiaGroundUContact} from "../core/stock-rukia-ground-u-contact.mjs";
import {isStockRukiaGroundUReceipt} from "../core/stock-rukia-ground-u.mjs";

function harness(options){
  let live=createStockRukiaPractice(options);
  const rows=[];
  function step(key={},opts={}){
    const {state,receipt}=stepStockRukiaPractice(live,key,{animation:live.tick%2===0,...opts});
    assert(isStockRukiaPracticeReceipt(receipt));
    live=state;rows.push(receipt);return receipt;
  }
  return {step,rows,live:()=>live};
}

test("same practice lane walks, lands, whiffs, then hits persistent original Naruto",()=>{
  const h=harness();
  assert.deepEqual([h.live().actor.x,h.live().actor.y,h.live().target.x,h.live().target.hp],[374.1,570,637.1,1000]);
  h.step({right:true});
  const residual=h.step({});
  assert.deepEqual([residual.x,residual.spend],[377.1,3]);

  h.step({jump:true});
  h.step({});
  for(let i=0;i<120&&h.live().mode==="jump";i++)h.step({});
  assert.equal(h.live().mode,"walk");
  assert.equal(h.live().actor.x,residual.x);
  assert.equal(h.live().actor.y,570);
  assert.deepEqual(h.rows.flatMap(r=>r.events.filter(e=>e.soundId).map(e=>e.soundId)),[7,17]);

  h.step({attack:true});
  for(let i=0;i<50&&h.live().mode==="j1";i++)h.step({});
  assert.equal(h.live().target.hp,1000);
  assert(h.rows.some(r=>r.swingSoundId===72));
  const far=h.live().actor.x;
  while(h.live().actor.x<602)h.step({right:true});
  const before=h.live().actor.x;
  const admitted=h.step({attack:true});
  assert.equal(admitted.spend,3);
  assert.equal(admitted.x,before+3);
  assert(admitted.x>far);

  for(let i=0;i<70;i++)h.step({attack:true});
  assert.equal(h.live().target.hp,970);
  const strikes=h.rows.filter(r=>r.contact);
  assert.equal(strikes.length,1);
  assert.equal(strikes[0].targetFrame,1033);
  const index=h.rows.indexOf(strikes[0]);
  assert.deepEqual(h.rows.slice(index,index+4).map(r=>[r.worldRan,r.freeze]),[[true,3],[false,2],[false,1],[true,0]]);
  assert.equal(h.live().target.pose,"idle");
  assert.equal(h.live().target.hp,970);
  assert.equal(h.live().mode,"walk");
});

test("moving and simultaneous K are rejected rather than buffered; air J also needs fresh release",()=>{
  const {step,live,rows}=harness();
  step({right:true});
  assert.equal(step({jump:true}).events[0].reason,"not-settled-central-floor");
  assert.equal(step({jump:true}).mode,"walk");
  step({});
  assert.equal(step({jump:true,attack:true}).events[0].reason,"unsupported-combination");
  step({});
  assert.equal(step({jump:true}).mode,"jump");
  step({});
  assert.equal(step({attack:true}).events[0].reason,"jump-in-progress");
  for(let i=0;i<115;i++)step({attack:true});
  assert.equal(live().mode,"walk");
  assert(!rows.some(r=>r.events.some(e=>e.type==="attack-request")));
  assert(!isStockRukiaPracticeReceipt({...rows[0]}));
  step({});
  assert.equal(step({attack:true}).mode,"j1");
});

import {isStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";

test("opt-in actual birth walk into whole held chain, original heavy token and post-idle walk in one lab",()=>{
  const {step,rows,live}=harness({allowHeldCombo:true});
  step({jump:true});
  for(let i=0;i<120&&live().mode==="jump";i++)step();
  assert(rows.some(r=>r.events.some(e=>e.type==="land")));
  for(let i=0;i<75;i++)step({right:true});
  step(); // pay last 3px old vector at the stationary attack anchor
  assert(Math.abs(live().actor.x-599.1)<1e-9);
  assert.equal(live().target.x,637.1);
  assert.equal(live().target.hp,1000);
  step({attack:true});
  for(let i=0;i<180&&live().mode!=="walk";i++)step({attack:true});
  const hits=rows.filter(r=>r.contact);
  assert.deepEqual(hits.map(r=>[r.sourceFrame,r.contact.chain,r.contact.hitType,r.targetHp]),
    [[151,"j1",2,970],[181,"j2",2,940],[211,"j3",3,860]]);
  const heavy=hits.at(-1);
  assert.equal(heavy.contact.kind,"hit");
  assert(isStockRukiaJ3Contact(heavy.heavyContact));
  assert(!isStockRukiaJ3Contact(heavy.contact));
  const index=rows.indexOf(heavy);
  assert.equal(heavy.freeze,24);
  assert.equal(rows.slice(index+1,index+24).filter(r=>!r.worldRan).length,23);
  assert(rows[index+24].worldRan);
  assert.deepEqual(rows.flatMap(r=>r.events.filter(e=>e.type==="swing").map(e=>e.soundId)),[72,72,142,143]);
  assert(rows.some(r=>r.events.some(e=>e.type==="attack-idle"&&e.chain==="j3")));
  const finishedX=live().actor.x;
  step();step({left:true});step({left:true});
  assert.equal(live().actor.x,finishedX-3);
  assert.equal(live().target.hp,860);
});
test("opt-in early release never buffers J2; opt-out held remains J1",()=>{
  for(const combo of [true,false]){
    const {step,rows,live}=harness({allowHeldCombo:combo});
    for(let i=0;i<75;i++)step({right:true});
    step();
    step({attack:true});
    for(let i=0;i<80;i++)step({attack:!combo});
    assert.equal(live().target.hp,970);
    assert(!rows.some(r=>r.mode==="j2"||r.mode==="j3"||r.heavyContact));
  }
});

test("opt-in far K→Air U→grounded walk→J preserves Qi, motion and the living target",()=>{
  const {step,rows,live}=harness({allowAirU:true});
  step({jump:true});step({skill:true});
  while(!live().actor.inAir)step();
  assert.equal(step().mode,"jump","early released U cannot replay after launch");
  step();const start=step({skill:true});
  assert.equal(start.mode,"air-u");
  assert(start.events.some(e=>e.type==="air-u-request"&&e.frame===111));
  for(let i=0;i<160&&live().mode==="air-u";i++)step();
  assert.equal(live().mode,"walk");
  assert.deepEqual([live().actor.x,live().actor.y,live().target.x,live().target.hp,live().qi],
    [360.35,570,637.1,1000,5]);
  assert.deepEqual(rows.flatMap(r=>r.events.flatMap(e=>e.soundId?[e.soundId]:[])),[7,77,82,17]);
  assert(rows.some(r=>r.mode==="air-u"&&r.pose==="fall"&&r.sourceFrame===63));
  assert(rows.some(r=>r.mode==="air-u"&&r.pose==="landing"&&r.sourceFrame===68));
  assert(!rows.some(r=>r.contact));
  for(let i=0;i<150&&live().actor.x<602;i++)step({right:true});
  step({attack:true});
  for(let i=0;i<90&&live().mode!=="walk";i++)step();
  assert.deepEqual([live().target.hp,live().qi,live().targetQi],[970,5+30*.17,30*.08]);
  assert.equal(rows.filter(r=>r.contact).length,1);
});

test("Air U opt-out, mixed controls and a real near walk cannot enter unsupported contact",()=>{
  for(const [allowAirU,near,mixed] of [[false,false,false],[true,false,true],[true,true,false]]){
    const {step,rows,live}=harness({allowAirU});
    if(near){
      while(live().actor.x<568)step({right:true});
      step();
    }
    step({jump:true});
    while(!live().actor.inAir)step();
    assert.equal(step({skill:true,attack:mixed}).mode,"jump");
    assert.equal(live().qi,0);
    assert(!rows.some(r=>r.events.some(e=>e.type==="air-u-request")));
  }
});

test("same live practice pays far then near Air U and recovers the actual living Naruto without reset",()=>{
  const {step,rows,live}=harness({allowAirU:true,allowAirUContact:true});
  function jumpToU(){
    step({jump:true});
    for(let i=0;i<20&&(!live().actor.inAir||live().actor.y>548.25);i++)step();
    assert(live().actor.inAir);
    assert.equal(step({skill:true}).mode,"air-u");
  }
  jumpToU();
  for(let i=0;i<160&&live().mode!=="walk";i++)step();
  assert.deepEqual([live().actor.x,live().qi,live().target.hp],[360.35,5,1000]);
  for(let i=0;i<59;i++)step({right:true});
  step();
  assert(Math.abs(live().actor.x-537.35)<1e-9);
  jumpToU();
  for(let i=0;i<240;i++)step();
  const hits=rows.filter(r=>r.airUContact);
  assert.equal(hits.length,1);
  const hit=hits[0];
  assert(isStockRukiaAirUContact(hit.airUContact));
  assert(hit.sourceFrame>=116&&hit.sourceFrame<=119);
  assert.deepEqual([hit.contact,hit.targetHp,hit.targetQi,hit.qi,hit.freeze],[null,880,9.6,25,24]);
  assert.deepEqual(hit.airUContact.hurtVelocity,{x:6,y:6});
  assert.deepEqual(rows.slice(rows.indexOf(hit)+1,rows.indexOf(hit)+25).map(r=>r.worldRan),[...Array(23).fill(false),true]);
  assert.deepEqual(rows.flatMap(r=>r.victimEvents.map(e=>e.type)),
    ["hurt-fly-voice","heavy-fly-land","heavy-down","heavy-floor","heavy-get-up","heavy-idle"]);
  assert.deepEqual([live().mode,live().qi,live().targetQi,live().target.hp,live().target.frame],["walk",25,9.6,880,1]);
  assert.notEqual(live().target.x,637.1);
  const before=live().actor.x;
  step({left:true});step({left:true});
  assert.equal(live().actor.x,before-3);
});

test("opt-in FAR Air J lands with signed motion, then same practice K opens Air U without reset",()=>{
  const {step,rows,live}=harness({allowAirJ:true,allowAirU:true});
  step({jump:true});
  for(let i=0;i<35&&(!live().actor.inAir||live().actor.y>505);i++)step();
  const airJ=step({attack:true});
  assert.equal(airJ.mode,"air-j");
  assert(isStockRukiaAirJReceipt(airJ.airJMotion));
  assert.equal(airJ.airJMotion.events[0].type,"air-j-request");
  for(let i=0;i<100&&live().mode==="air-j";i++)step({skill:true});
  assert.equal(live().mode,"walk");
  const end=live().actor.x;
  assert(end>374.1);
  assert.deepEqual([live().actor.y,live().target.x,live().target.hp,live().qi],[570,637.1,1000,0]);
  const jRows=rows.filter(r=>r.airJMotion);
  assert(jRows.every(r=>isStockRukiaAirJReceipt(r.airJMotion)));
  assert(jRows.find(r=>r.airJMotion.events.some(e=>e.type==="land")));
  assert.deepEqual(jRows.flatMap(r=>r.events.flatMap(e=>e.soundId?[e.soundId]:[])),[71,72,17]);
  assert(!rows.some(r=>r.events.some(e=>e.type==="air-u-request")));
  step();step({jump:true});
  for(let i=0;i<20&&!live().actor.inAir;i++)step();
  assert.equal(step({skill:true}).mode,"air-u");
  for(let i=0;i<160&&live().mode==="air-u";i++)step();
  assert.deepEqual([live().mode,live().actor.x,live().target.hp,live().qi],["walk",end-13.75,1000,5]);
  assert(!rows.some(r=>r.contact||r.airUContact));
  assert.equal(step({attack:true}).mode,"j1","ground J remains available");
});

test("FAR Air J never converts disabled or near attack into admitted contact",()=>{
  for(const [allowAirJ,allowAirU,near] of [[false,false,false],[true,false,true]]){
    const {step,rows,live}=harness({allowAirJ,allowAirU});
    if(near){
      for(let i=0;i<100&&live().actor.x<611;i++)step({right:true});
      step();
    }
    step({jump:true});
    for(let i=0;i<20&&!live().actor.inAir;i++)step();
    assert.equal(step({attack:true,skill:allowAirU}).mode,"jump");
    assert(!rows.some(r=>r.airJMotion||r.airUContact));
  }
});


test("opt-in Air U consumes a live held U after owned K becomes airborne",()=>{
  const {step,live}=harness({allowAirU:true});
  step({jump:true});
  while(!live().actor.inAir){const r=step({skill:true});assert.equal(r.mode,"jump");}
  const admitted=step({skill:true});
  assert.equal(admitted.mode,"air-u");
  assert(admitted.events.some(e=>e.type==="air-u-request"));
});


test("combined FAR Air J and Air U keep original J priority on held J+U",()=>{
  const {step,rows,live}=harness({allowAirJ:true,allowAirU:true});
  step({jump:true});
  while(!live().actor.inAir)step();
  const admitted=step({attack:true,skill:true});
  assert.equal(admitted.mode,"air-j");
  assert(isStockRukiaAirJReceipt(admitted.airJMotion));
  assert(!rows.some(r=>r.events.some(e=>e.type==="air-u-request")));
});

test("opt-in exact practice walk→K→near Air J emits one owned F87 hit and resumes the same target",()=>{
  const {step,rows,live}=harness({allowAirJ:true,allowAirJContact:true,allowAirU:true});
  for(let i=0;i<78;i++)step({right:true});
  step();
  assert.equal(live().actor.x,608.1);
  step({jump:true});
  for(let i=0;i<20&&live().actor.y!==548.25;i++)step();
  assert.equal(live().actor.y,548.25);
  assert.equal(step({attack:true}).mode,"air-j");
  for(let i=0;i<120;i++)step();
  const hits=rows.filter(r=>r.airJContact);
  assert.equal(hits.length,1);
  const hit=hits[0],index=rows.indexOf(hit);
  assert(isStockRukiaAirJContact(hit.airJContact));
  assert(isStockRukiaAirJReceipt(hit.airJMotion));
  assert.deepEqual([hit.airJRange,hit.sourceFrame,hit.targetFrame,hit.targetHp,hit.targetQi,hit.freeze],
    ["near",87,1033,960,3.2,3]);
  assert(Math.abs(hit.qi-6.8)<1e-12);
  assert.deepEqual(hit.airJContact.hurtVelocity,{x:3,y:6});
  assert.deepEqual(rows.slice(index,index+4).map(r=>[r.worldRan,r.freeze]),[[true,3],[false,2],[false,1],[true,0]]);
  assert.equal(rows[index+3].targetX,638.6);
  assert.equal(rows[index+3].targetY,573);
  assert(rows.some(r=>r.targetFrame===1040));
  assert.deepEqual(rows.flatMap(r=>r.victimEvents.map(e=>e.type)),["air-j-hurt","air-j-hurt-idle"]);
  assert.equal(live().target.hp,960);
  assert.equal(live().target.frame,1);
  assert(live().target.x>638.6);
  assert.equal(live().mode,"walk");
  assert.equal(step({attack:true}).mode,"j1");
});

test("opt-in Air J→walk→K→Air U links to the genuinely recoiled warm Naruto, never a reset",()=>{
  for(const allowAirLinks of [true,false]){
    const {step,rows,live}=harness({allowAirJ:true,allowAirJContact:true,allowAirU:true,allowAirUContact:true,allowAirLinks});
    const atEarlyK=()=>{
      step({jump:true});
      for(let i=0;i<20&&live().actor.y!==548.25;i++)step();
      assert.equal(live().actor.y,548.25);
    };
    for(let i=0;i<78;i++)step({right:true});
    step();atEarlyK();
    step({attack:true});
    for(let i=0;i<120;i++)step();
    assert.deepEqual([live().actor.x,live().target.x,live().target.y,live().target.hp,live().target.cachedBodyFrame],
      [620.1,660.35,570,960,1]);
    for(let i=0;i<20;i++)step({left:true});
    for(let i=0;i<15;i++)step();
    assert.deepEqual([live().actor.x,live().actor.facing,live().target.x-live().actor.x],[560.1,1,100.25]);
    atEarlyK();
    const entry=step({skill:true});
    assert.equal(entry.mode,allowAirLinks?"air-u":"jump");
    if(allowAirLinks)assert.equal(entry.airURange,"near-air-link");
    for(let i=0;i<240;i++)step();
    const hits=rows.filter(r=>r.airUContact);
    assert.equal(hits.length,Number(allowAirLinks));
    if(allowAirLinks){
      const hit=hits[0];
      assert(isStockRukiaAirUContact(hit.airUContact));
      assert.equal(hit.sourceFrame,116);
      const gain=rows.find(r=>r.airURange==="near-air-link"&&r.events.some(e=>e.type==="qi"));
      assert(Math.abs(gain.qi-11.8)<1e-12);
      assert.deepEqual([hit.airUContact.hpBefore,hit.targetHp,hit.airUContact.target.x,hit.airUContact.target.y],
        [960,840,660.35,570]);
      assert(Math.abs(hit.qi-26.8)<1e-12);
      assert(Math.abs(hit.targetQi-12.8)<1e-12);
      assert(rows.some(r=>r.victimEvents.some(e=>e.type==="heavy-idle")));
      assert.equal(live().target.hp,840);
      assert.notEqual(live().target.x,660.35);
    }else{
      assert.equal(live().target.hp,960);
      assert.equal(live().target.x,660.35);
    }
  }
});

test("one living target survives J air→U air→neutral ground U with exact first overlap and ordinary bounce",()=>{
  for(const allowGroundU of [true,false]){
    const {step,rows,live}=harness({allowAirJ:true,allowAirJContact:true,allowAirU:true,allowAirUContact:true,
      allowAirLinks:true,allowGroundU});
    const k=()=>{step({jump:true});for(let i=0;i<20&&live().actor.y!==548.25;i++)step();assert.equal(live().actor.y,548.25);};
    for(let i=0;i<78;i++)step({right:true});step();
    k();step({attack:true});for(let i=0;i<120;i++)step();
    for(let i=0;i<20;i++)step({left:true});for(let i=0;i<15;i++)step();
    k();step({skill:true});for(let i=0;i<240;i++)step();
    const recovered=live().target;
    assert.deepEqual([live().actor.x,recovered.x,recovered.y,recovered.hp],[546.35,659.35,570,840]);
    const entry=step({skill:true});
    if(!allowGroundU){
      assert.equal(entry.mode,"walk");assert.equal(live().target.hp,840);continue;
    }
    assert.equal(entry.mode,"ground-u");
    assert(isStockRukiaGroundUReceipt(entry.groundUMotion));
    assert.equal(entry.groundUMotion.linkOrigin.target,recovered);
    for(let i=0;i<270;i++)step();
    const landed=rows.filter(r=>r.groundUContact);
    assert.equal(landed.length,1);
    const hit=landed[0];
    assert(isStockRukiaGroundUContact(hit.groundUContact));
    assert.equal(hit.groundUMotion.proof,"after-air-links");
    assert.deepEqual([hit.sourceFrame,hit.targetFrame,hit.groundUContact.hpBefore,hit.targetHp],
      [342,1033,840,740]);
    assert(rows.some(r=>r.groundUMotion?.sourceFrame===341&&!r.groundUContact));
    assert(rows.some(r=>r.groundUMotion?.sourceFrame===338&&Math.abs(r.qi-31.8)<1e-12));
    assert(Math.abs(hit.qi-46.8)<1e-12);
    assert(Math.abs(hit.targetQi-20.8)<1e-12);
    assert.deepEqual(hit.groundUContact.hurtVelocity,{x:10,y:0});
    const i=rows.indexOf(hit);
    assert.equal(hit.freeze,24);
    assert(rows.slice(i+1,i+24).every(r=>!r.worldRan));assert(rows[i+24].worldRan);
    assert.deepEqual(rows.slice(i).flatMap(r=>r.victimEvents.map(e=>e.type)),
      ["hurt-fly-voice","fly","fly-land","normal-bounce","normal-floor","normal-down","low-floor","get-up","idle"]);
    assert.deepEqual([live().mode,live().target.frame,live().target.hp],["walk",1,740]);
    assert.notEqual(live().target.x,recovered.x);
  }
});
