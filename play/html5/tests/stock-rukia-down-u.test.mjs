import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaDownU,stepStockRukiaDownU,isStockRukiaDownUContact} from "../core/stock-rukia-down-u.mjs";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
const su={down:true,skill:true},guard={down:true},walk=createStockRukiaWalk({x:374.1,y:570,facing:1});
function lab(parity=0){
  let s=create({training:true,allowGuard:true,allowDownU:true,allowGroundU:true,allowDownJ:true,allowUpU:true,allowUpJ:true});
  const rows=[],go=(p1={},p2={})=>{const n=step(s,{p1,p2},{animation:s.tick%2===parity});s=n.state;rows.push(n.receipt);return n.receipt};
  return {go,rows,get s(){return s}};
}
test("385..416 canonical stationary full action; authored 10 qi, native cues and distinct source shines",()=>{
  assert.equal(enterStockRukiaDownU({...walk},su),null);assert.equal(enterStockRukiaDownU(walk,{skill:true}),null);
  let m=enterStockRukiaDownU(walk,su,{qi:7});const log=[...m.receipt.events],frames=[m.state.frame];
  for(let i=0;i<34&&m.state.phase!=="idle";i++){m=stepStockRukiaDownU(m.state,{animation:true});log.push(...m.receipt.events);frames.push(m.state.frame);}
  assert.deepEqual(frames,[...Array.from({length:32},(_,i)=>385+i),1]);
  assert.deepEqual([m.state.x,m.state.y,m.state.qi],[374.1,570,17]);
  assert.deepEqual(log.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[387,222],[402,229]]);
  assert.deepEqual(log.filter(e=>e.type==="down-u-shine").map(e=>[e.frame,e.color,e.alpha]),[[403,16777215,.3],[404,14731512,.2]]);
});
test("standing can act directly; active walk grants defense before zhao2, without discarding old motion",()=>{
  const r=lab();assert.equal(r.go(su).p1.mode,"down-u");
  const q=lab();for(let n=0;n<10;n++)q.go({right:true});const x=q.s.p1.x;
  const g=q.go({...su,right:true}),m=q.go({...su,right:true});
  assert.deepEqual([g.p1.mode,g.p1.x,m.p1.mode,m.p1.x],["guard",x+3,"down-u",x+6]);
  assert.equal(m.events.find(e=>e.type==="down-u-request").from,"guard");
});
test("matches the original short reach: D69 whiffs, D70 hits; front guard -> full ordinary 30, no chip/stamina/break",()=>{
  for(const held of [false,true])for(const steps of [69,70]){
    const q=lab(1),b=held?guard:{};
    for(let n=0;n<steps;n++)q.go({right:true},b);q.go({},b);q.go(su,b);
    for(let n=0;n<200;n++)q.go({},b);
    const hits=q.rows.filter(r=>r.downUContact);
    assert.equal(hits.length,steps===69?0:1);if(!hits.length)continue;
    const r=hits[0],c=r.downUContact;
    assert(isStockRukiaDownUContact(c));assert(!isStockRukiaDownUContact({...c}));
    assert.deepEqual([c.hitVO.id,c.hitType,c.hitVO.isBreakDef,c.hpBefore,c.hpAfter,c.sourceFrame,c.victimFrame,c.bypassedGuard],
      ["zh2",11,true,1000,970,404,held?1018:1,held]);
    assert.deepEqual([c.effect.symbolId,c.effect.soundId,c.effect.defaultFreezeCounter,r.freeze,r.p2.frame,r.p2.energy,r.p2.vecX,r.p2.vecY],
      [397,25,24,24,1033,100,0,0]);
    assert.equal(c.ownerQiDelta,30*.17);assert.equal(c.targetQiDelta,2.4);
    const start=q.rows.indexOf(r),follow=q.rows.slice(start+1);assert.equal(follow[22].worldRan,false);assert.equal(follow[23].worldRan,true);
    const run=follow.filter(r=>r.worldRan&&(r.tick-1)%2===1);
    for(let n=0;n<33;n++)assert.deepEqual([run[n].p2.frame,run[n].p2.hitGap,run[n].p2.mode,run[n].p2.x],
      [1033,Math.max(0,3-n),"down-u-hurt",c.target.x]);
    assert.deepEqual([run[33].p2.frame,run[33].p2.mode],[1,"idle"]);
    assert(!q.rows.some(r=>r.events.some(e=>["block","hurt-voice","normal-floor","low-floor"].includes(e.type))));
    assert.equal(q.s.p2Mode,held?"guard":"idle");assert.equal(q.s.p2Hp,1000);
  }
});
test("held S+U repeats only after next ground grant; the second hit binds real cached stopped #1033, not a fabricated #1018 pose",()=>{
  for(const parity of [0,1]){
    const q=lab(parity);
    for(let i=0;i<72;i++)q.go({right:true},guard);q.go({},guard);
    for(let i=0;i<220&&q.rows.filter(r=>r.downUContact).length<2;i++)q.go(su,guard);
    const hits=q.rows.filter(r=>r.downUContact).map(r=>r.downUContact);
    assert.deepEqual(hits.map(c=>[c.victimFrame,c.bypassedGuard,c.hpAfter]),[[1018,true,970],[1033,false,940]]);
    // Independent outer #737 F2 [65536,0,0,65582,-13,-478], depth24 #9,
    // marker [27927,0,0,84608,-295,-537], 1319×810 shape. Exact world extents.
    const c=hits[1],w=1319*27927/65536/20,h=810*84608*65582/65536**2/20;
    const l=c.target.x-(-13-295)/20-w,t=c.target.y+(-478-537*65582/65536)/20;
    assert.deepEqual(c.bodyRect,{left:l,top:t,right:l+w,bottom:t+h});
    assert.equal(q.rows.filter(r=>r.events.some(e=>e.type==="down-u-request")).length,2);
  }
});
test("S/U chords respect higher actions, real guard grants and earlier buffered close throw",()=>{
  const make=start=>{const q=lab();if(start==="guard")for(let i=0;i<9;i++)q.go(guard);return q;};
  assert.equal(make().go({...su,up:true}).p1.mode,"up-u");
  assert.equal(make().go({...su,attack:true}).p1.mode,"down-j");
  assert.equal(make("guard").go({...su,up:true}).p1.mode,"down-u"); // guard has zhao2 but not zhao3.
  const q=lab();for(let i=0;i<84;i++)q.go({right:true});q.go();assert.equal(q.go({...su,right:true}).p1.mode,"walk");
  const g=lab();for(let i=0;i<12;i++)g.go({},guard);
  const r=g.go({attack:true},guard);
  assert(r.events.some(e=>e.type==="blocked"&&e.reason==="p2-guard-response-outside-down-u"));
  const s=create({training:false,allowDownU:true});assert.equal(step(s,{p1:su},{animation:true}).state.p1Mode,"walk");
});
test("a released guarded target can first be hit on F405: new recovery F1021 is not warmed until the next animation",()=>{
  for(const [release,want,victim] of [[402,404,1021],[403,405,1021],[404,404,1018]]){
    const q=lab();for(let i=0;i<6;i++)q.go();
    for(let i=0;i<72;i++)q.go({right:true},guard);q.go({},guard);q.go(su,guard);
    for(let n=0;n<85&&!q.rows.some(r=>r.downUContact);n++)q.go({},q.s.p1.frame<release?guard:{});
    const h=q.rows.find(r=>r.downUContact)?.downUContact;
    assert.deepEqual([h?.sourceFrame,h?.victimFrame,h?.hpAfter,h?.bypassedGuard],[want,victim,970,true]);
    if(want===405)assert(q.rows.some(r=>r.p1.frame===404&&r.p2.frame===1021&&!r.contact));
  }
});
