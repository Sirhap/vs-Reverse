import test from "node:test";
import assert from "node:assert/strict";
import {createStockTrainingWorld,createUnverifiedStockTrainingSimulation,isStockTrainingGarraReceipt,
  stepStockTrainingWorld} from "../core/stock-training-world.mjs";

function fixture(allowGarra=true){
  let randomReads=0;
  let {state}=createUnverifiedStockTrainingSimulation({allowGarra,effectRandom:()=>{randomReads++;return .375;}});
  return {get state(){return state;},get randomReads(){return randomReads;},step(input,options){
    const next=stepStockTrainingWorld(state,input,options);
    state=next.state;
    return {battle:state.battle,g:next.receipt.garra,restore:next.receipt.restore,worldRan:next.receipt.worldRan};
  }};
}
const cue=(row,type)=>row.g?.events.find(e=>e.type===type);
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} should match ${y}`);

for(const lead of [0,1])test(`P2 native Garra bounded full trajectory, actor parity ${lead}`,()=>{
  const f=fixture();
  for(let i=0;i<=lead;i++)f.step();
  const summon=f.step([{}, {assist:true}]);
  assert(cue(summon,"garra-summon"));
  assert(!isStockTrainingGarraReceipt(summon.g));
  assert.equal(summon.g.frame,lead?2:3);
  assert.equal(summon.g.x,667.1);
  assert.equal(summon.g.y,570);
  assert.equal(summon.battle.p1.fzqi,100);
  assert.equal(summon.battle.p2.fzqi,lead?0:.2);
  assert.equal(f.state.restore.p2.fzqi,120);
  let hold,release,detach,impact,thaw,afterShake,childEnd,actorEnd,fz,heal;
  let heldImpact=0;
  const seen=[];
  for(let i=0;i<320&&!heal;i++){
    const row=f.step(),{battle:b,g}=row;
    seen.push(...g.events.map(e=>e.type));
    if(cue(row,"garra-cinematic-start")){
      hold=row;
      assert.equal(g.frame,16);
      assert(g.black&&row.worldRan);
      assert.equal(g.visualEffects.find(e=>e.kind==="flash").age,0);
    }else if(hold&&!release&&g.black){
      assert(!row.worldRan);
      assert.equal(b.tick,hold.battle.tick);
      assert.equal(b.p2.fzqi,hold.battle.p2.fzqi);
    }
    if(cue(row,"garra-scene-restore")){
      release=row;
      assert.equal(g.frame,38);
      assert(!g.black&&row.worldRan);
      assert.equal(b.tick,hold.battle.tick+1);
    }
    if(cue(row,"garra-detach")){
      detach=row;
      const e=cue(row,"garra-detach");
      assert.deepEqual([e.frame,e.x,e.y,e.direct,g.child.frame],[44,374.1,480.85,-1,2]);
      assert.equal(e.x,b.p1.renderX);
      assert.deepEqual(g.shines,[{color:"#906038",alpha:16,blend:"darken"}]);
    }
    if(g.contact){
      assert.equal(impact,undefined,"only one source child contact");
      impact=row;
      assert.equal(g.frame,49);
      assert.equal(g.child.frame,7);
      assert.equal(b.freeze,24);
      assert.equal(b.p1.actionState,21);
      assert.equal(f.state.restore.p1.hp,60);
      assert.deepEqual([g.contact.attacker,g.contact.sourceFrame,g.contact.hitType,g.contact.hpAfter],["garra",7,5,950]);
      assert.strictEqual(g.contact,b.contacts[0]);
      near(g.contact.hitCenter.x,373.5210933685303);
      near(g.contact.hitCenter.y,548.1073150634766);
      assert.equal(g.visualEffects.find(e=>e.kind==="hit").rotation,135);
      assert.equal(g.shines.at(-1).alpha,20);
    }else if(impact&&!thaw){
      if(row.worldRan)thaw=row;
      else{
        heldImpact++;
        assert.equal(g.child.frame,7);
        if(g.stageShiftY===6)afterShake=row;
      }
    }
    if(!childEnd&&g.child?.frame===30){
      childEnd=row;
      assert(!g.child.visible&&g.visible);
    }
    if(cue(row,"garra-remove")){
      actorEnd=row;
      assert.equal(g.frame,84);
      assert(!g.visible);
    }
    if(row.restore.patches.some(p=>p.key==="fzqi"))fz=row;
    if(row.restore.patches.some(p=>p.key==="hp"))heal=row;
  }
  assert(hold&&release&&detach&&impact&&thaw&&afterShake&&childEnd&&actorEnd&&fz&&heal);
  assert.equal(heldImpact,23);
  assert.equal(fz.battle.tick-summon.battle.tick,120);
  near(fz.restore.patches[0].before,lead?12:12.2);
  assert.deepEqual([heal.battle.p1.hp,heal.battle.p2.hp,heal.battle.p1.qi,heal.battle.p2.qi,
    heal.battle.p1.fzqi,heal.battle.p2.fzqi],[1000,1000,300,300,100,100]);
  assert.equal(seen.includes("garra-summon"),false,"release cannot retrigger");
  assert.equal(f.randomReads,1);
});

test("F44 uses current physical P1 X, then detached attack stays fixed through right walk and jump dodge",()=>{
  const f=fixture();
  f.step();
  f.step([{}, {assist:true}]);
  let detach;
  for(let i=0;i<120&&!detach;i++){
    const frame=f.state.garra.actor.frame;
    const row=f.step([{right:frame>=38},{}]);
    if(cue(row,"garra-detach"))detach=row;
  }
  assert(detach);
  const x=detach.g.child.x;
  assert(x>374.1);
  assert.equal(x,detach.battle.p1.renderX);
  let airborne=false,window=false;
  for(let i=0;i<25;i++){
    const row=f.step([{jump:true,right:true},{}]);
    assert.equal(row.g.child.x,x);
    assert.equal(row.g.child.y,480.85);
    if(row.g.child.frame===7){
      window=true;
      airborne||=row.battle.p1.inAir;
    }
    assert.equal(row.g.contact,null);
  }
  assert(window&&airborne);
  assert.equal(f.state.battle.p1.hp,1000);
  assert.equal(f.randomReads,0);
});

test("Garra only admits P2; it never piggybacks on Kon or the standard training simulation",()=>{
  assert.equal(createStockTrainingWorld({allowKon:true,allowGarra:true}),null);
  assert.throws(()=>createUnverifiedStockTrainingSimulation({allowKon:true,allowGarra:true}),TypeError);
  const off=fixture(false);
  off.step();
  assert.equal(off.step([{}, {assist:true}]).g,null);
  const f=fixture();
  f.step();
  assert(!f.step([{assist:true},{}]).g.spawned);
  assert.equal(f.state.battle.p1.fzqi,100);
  const summon=f.step([{}, {assist:true}]);
  assert(summon.g.spawned);
  const frozen=f.step([{}, {assist:true}],{paused:true,effectAnimation:true});
  assert.equal(frozen.g.frame,summon.g.frame);
  assert.equal(frozen.g.visualEffects[0].age,summon.g.visualEffects[0].age);
  assert.equal(frozen.battle.p2.fzqi,summon.battle.p2.fzqi);
});
