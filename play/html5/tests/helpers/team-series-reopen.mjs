import assert from "node:assert/strict";

// This helper is attached only to the genuine three-KO series fixture. It
// observes source identities and decoded-media draws without changing game
// state, RNG, time, health, actor resources, or received control commands.
export async function observeOriginalTeamSeries(p){
  await p.evaluate(()=>{
    const battle=window.bvnStockTeamBattleEvidence,selection=window.bvnCharacterSelectEvidence;
    const probe=window.__teamReopenProof={p1:battle.p1.teamActorIdentity,p2:battle.p2.teamActorIdentity,
      plan:selection.teamPlan,receipts:selection.teamLoading.receipts.slice(),audio:[]};
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const b=window.bvnStockTeamBattleEvidence;
      if(this.buffer&&!this.loop&&b?.p1.teamActorIdentity!==probe.p1&&b?.phase==="active")
        probe.audio.push({samples:this.buffer.length,state:this.context.state});
      return Reflect.apply(start,this,args);
    };
  });
}

export async function verifyRealTeamSeriesReopen({p,read,wait,tap,mid,panel,readFight,initialSelect,generation,end,errors,external,navigations}){
  assert(end.seriesExit?.winnerTeam===1&&end.seriesExit.sourceRound===3);
  const terminalClock=end.seriesExit.clock,remainder=terminalClock.renderTimeFrame;
  assert(remainder>0&&remainder<31,"real final team KO must have a nonzero native divider");
  assert.equal(terminalClock.round,4);assert.equal(terminalClock.gameTime,30);
  const oldTick=end.worldTick,oldOuter=end.outerTick;
  console.error("actual terminal team KO clock",JSON.stringify(terminalClock));
  await p.clock.runFor(100);
  const old=await readFight();assert.equal(old.worldTick,oldTick);assert.equal(old.outerTick,oldOuter);
  // This was a real key held during the old terminal presentation. The empty
  // selector must not lock a new fighter until we release and physically tap.
  const empty=await read();assert.deepEqual(empty.s.seats.map(x=>x.teamPicks),[[],[]]);await p.keyboard.up("KeyJ");
  const oldMedia=await p.evaluate(()=>({type1Fx:window.teamSelectionMedia.type1Fx,type2Fx:window.teamSelectionMedia.type2Fx}));
  const pick=async(seat,n,id,x,y,twice=false)=>{
    await tap(x,y);if(twice)await tap(x,y);
    const now=await wait(w=>w.s?.seats?.[seat-1]?.teamPicks?.length===n&&w.s.inputReady,
      "fresh team "+seat+" slot "+n);
    assert.equal(now.s.seats[seat-1].teamPicks[n-1],id);
  };
  await pick(1,1,"ichigo",40,125);
  await pick(1,2,"rukia",110,125);
  await pick(1,3,"renji",180,125);
  await pick(2,1,"chad",275,217,true);
  await pick(2,2,"sasuke",620,125,true);
  await tap(750,125);await tap(750,125);
  const assists=await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"fresh actual assist select");
  assert.deepEqual(assists.s.fighterChoices,[["ichigo","rukia","renji"],["chad","sasuke","naruto"]]);
  await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"fresh P1 Kon");
  await tap(750,125);
  let w=await wait(w=>w.s?.stage==="map"&&w.s.inputReady,"fresh map select");assert.deepEqual(w.s.assists,["kon","garra"]);
  await mid(w.s.mapPaint.hitZones.right);
  w=await wait(w=>w.s.mapId==="xianshi","fresh original city");await p.clock.runFor(400);await mid(w.s.mapPaint.hitZones.center);
  await wait(w=>w.s?.teamOrder?.activeSeat===1&&w.s.inputReady,"fresh P1 source order");
  await panel("ichigo",1);await panel("renji",1);
  await wait(w=>w.s?.teamOrder?.activeSeat===2,"fresh P2 source order");
  await panel("naruto",2);await panel("chad",2);
  const ready=await wait(w=>w.s?.teamLoading?.completed===10,"fresh ten signed team loading jobs",1800);
  assert.equal(ready.s.generation,initialSelect+1);
  assert.deepEqual(ready.s.teamLoading.receipts.map(x=>[x.kind,x.id,x.seat]),[
    ["fighter","ichigo",1],["fighter","rukia",1],["fighter","renji",1],
    ["fighter","chad",2],["fighter","sasuke",2],["fighter","naruto",2],
    ["assist","kon",1],["assist","garra",2],["map","xianshi",null],["fight-bgm",null,null]]);
  const freshLoad=await p.evaluate(async()=>{
    const {isStockTeamLoadingReceipt}=await import(new URL("core/stock-team-loading.mjs",location.href).href);
    const old=window.__teamReopenProof,n=window.bvnCharacterSelectEvidence;
    return {oldReleased:old.receipts.every(r=>!isStockTeamLoadingReceipt(r,old.plan)),
      newOwned:n.teamLoading.receipts.every(r=>isStockTeamLoadingReceipt(r,n.teamPlan)),
      separate:n.teamLoading.receipts.every(r=>!old.receipts.includes(r)),count:n.teamLoading.receipts.length};
  });
  assert.deepEqual(freshLoad,{oldReleased:true,newOwned:true,separate:true,count:10});console.error("fresh ten-job identity",JSON.stringify(freshLoad));
  const readNew=()=>p.evaluate(()=>{
    const b=window.bvnStockTeamBattleEvidence,prior=window.__teamReopenProof;
    return {phase:b.phase,round:b.round,clock:b.clock,clockHandoff:b.clockHandoff,clockOrigin:b.clockOrigin,
      newActors:b.p1.teamActorIdentity!==prior.p1&&b.p2.teamActorIdentity!==prior.p2,
      p1:b.p1,p2:b.p2,roster:b.roster,events:b.events,rows:b.rows,kon:b.kon,cpu:b.cpu,actual:b.actualBattleStarted};
  });
  let n;for(let i=0;i<1200;i++){
    n=await readNew();if(n.newActors&&n.phase==="intro")break;await p.clock.runFor(16);
  }
  assert(n?.newActors&&n.phase==="intro","new signed team really builds and begins introduction");
  assert.equal(n.clockOrigin,"completed-series-reused");
  assert.deepEqual([n.clockHandoff?.before.round,n.clockHandoff?.before.renderTimeFrame,n.clockHandoff?.after.round,
    n.clockHandoff?.after.gameTime,n.clockHandoff?.after.renderTimeFrame,n.clockHandoff?.sameClock],[4,remainder,1,30,remainder,true]);
  assert.deepEqual(n.roster.groups.map(g=>[g.active,g.removed,g.members.map(m=>m.id)]),[
    [0,[],["ichigo","renji","rukia"]],[0,[],["naruto","chad","sasuke"]]]);
  assert.deepEqual(n.roster.wins,[0,0]);assert.deepEqual([n.p1.hp,n.p2.hp,n.p1.qi,n.p2.qi,n.p1.fzqi,n.p2.fzqi,n.p1.energy,n.p2.energy],
    [500,500,0,0,100,100,100,100]);
  assert.equal(n.cpu.contacts,0);assert.equal(n.cpu.lastDecision,null);
  const historical=await p.evaluate(async()=>{
    const {readStockEvidenceHistory}=await import(new URL("core/stock-evidence-generations.mjs",location.href).href);
    const h=readStockEvidenceHistory(window,"bvnStockTeamBattleEvidence");
    const r=h?.past.at(-1)?.receipt;
    return {generation:h?.generation,round:r?.round,clock:r?.clock,worldTick:r?.worldTick,outerTick:r?.outerTick,phase:r?.phase};
  });
  assert.deepEqual(historical,{generation:2,round:4,clock:terminalClock,worldTick:oldTick,outerTick:oldOuter,phase:"return-select"});
  console.error("fresh intro clock and immutable old history",JSON.stringify({clockHandoff:n.clockHandoff,historical}));
  // Stay idle through the original opening; only the fresh actual world
  // rows advance the timer, not intro or the old terminal presentation.
  for(let i=0;i<900;i++){n=await readNew();if(n.phase==="active")break;if(errors.length)throw Error(errors.join(";"));await p.clock.runFor(33);}
  assert(n.phase==="active"&&n.actual&&n.round===1,JSON.stringify({phase:n.phase,actual:n.actual,round:n.round,clock:n.clock,events:n.events.slice(-8),errors}));
  console.error("fresh active",JSON.stringify({clock:n.clock,p1:n.p1.id,p2:n.p2.id}));
  for(let i=0;i<180;i++){n=await readNew();if(n.clock.displayTime===29)break;await p.clock.runFor(16);}
  assert.equal(n.clock.displayTime,29);assert.deepEqual(n.roster.wins,[0,0]);
  const counted=n.rows.filter(r=>r.clock&&r.p1&&r.cpu);
  const first=counted.findIndex(r=>r.clock.displayTime===29);assert(first>=0);
  assert.equal(counted.slice(0,first+1).filter(r=>r.animation===true).length,31-remainder);
  assert(counted.slice(0,first+1).every(r=>!r.keys.attack&&!r.keys.left&&!r.keys.right),"old held J/move must not enter new bout");
  assert.equal(navigations(),0);assert.equal((await read()).t.generation,generation);
  let hit1=null,hit2=null;
  for(let i=0;i<400&&!(hit1&&hit2);i++){
    const b=await readFight();
    for(const row of b.rows)if(row.contact?.kind==="hit"&&row.round===1&&row.contact.id==="k1"){
      const c=row.contact;
      if(c.attacker==="p1"&&[131,132].includes(c.sourceFrame)&&c.rawDamage===40)hit1??=c;
      if(c.attacker==="p2"&&[132,133].includes(c.sourceFrame)&&c.rawDamage===20)hit2??=c;
    }
    if(hit1&&hit2)break;
    assert(b.phase==="active","new team must remain genuine active");
    const delta=b.p2.x-b.p1.x;
    if(b.p1.active!=="move")await p.clock.runFor(42);
    else if(Math.abs(delta)>60){const key=delta>0?"KeyD":"KeyA";await p.keyboard.down(key);await p.clock.runFor(90);await p.keyboard.up(key);}
    else if(!hit1){await p.keyboard.down("KeyJ");await p.clock.runFor(100);await p.keyboard.up("KeyJ");}
    else await p.clock.runFor(100);
  }
  assert(hit1&&hit2,"fresh TEAM world needs actual physical player and natural CPU J");
  await p.clock.runFor(100);
  const media=await p.evaluate(()=>({audio:window.__teamReopenProof.audio,type1Fx:window.teamSelectionMedia.type1Fx,type2Fx:window.teamSelectionMedia.type2Fx}));
  assert(media.type1Fx>oldMedia.type1Fx&&media.type2Fx>oldMedia.type2Fx);
  assert([7423,16128].every(samples=>media.audio.some(a=>a.samples===samples&&a.state==="running")));
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({teamReopen:true,terminalClock,clockHandoff:n.clockHandoff,firstCountdownAnimations:31-remainder,
    freshLoad,roster:n.roster,sameDocument:true,newActors:true,scoreReset:[0,0],hp:[500,500],hit1,hit2,
    media:{audio:media.audio,draws:[media.type1Fx-oldMedia.type1Fx,media.type2Fx-oldMedia.type2Fx]}}));
}
