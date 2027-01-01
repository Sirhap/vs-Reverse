import assert from "node:assert/strict";

// Mode12, no query or private selection state. Both teams select the same
// three original IDs in different positions; each seat owns separate actors.
export async function verifyRepresentativeRoster({p,wait,read,tap,mid,errors,external}){
  // Same three legal IDs in each seat, only the authored order changes.
  const rotations={
    original:[["ichigo","rukia","rukia_shijie"],["rukia_shijie","ichigo","rukia"]],
    gigai:[["rukia","ichigo","rukia_shijie"],["ichigo","rukia_shijie","rukia"]],
    shikai:[["rukia_shijie","rukia","ichigo"],["rukia","ichigo","rukia_shijie"]],
  };
  const rotation=process.env.BVN_REPRESENTATIVE_PAIR??"original",ids=rotations[rotation];
  assert(ids,"Known original representative pairing required");
  const profiles={ichigo:{damage:40,type:1,frames:[131,132]},rukia:{damage:30,type:2,frames:[151,152,153]},rukia_shijie:{damage:30,type:1,frames:[155,156]}};
  const [left,right]=ids.map(t=>profiles[t[0]]);
  const slots={ichigo:[40,125,0],rukia:[110,125,1],rukia_shijie:[345,145,4]};
  const guide=p.getByRole("region",{name:"小队选择范围"});
  if(process.env.BVN_TEAM_ADMISSION_GUIDE){
    assert(await guide.isVisible(),"before selection, distinguish roster browse from a playable team");
    assert.match(await guide.textContent(),/一护.*义骸.*始解.*首发.*换人/);
    assert.match(await guide.locator("output").textContent(),/一护.*候选首发/);
    const entries=JSON.parse((await import("node:fs")).readFileSync(new URL("../../assets/character-select/grid.json",import.meta.url))).slots;
    const hidden=entries.find(t=>t.id==="aizen");
    await tap(hidden.x+25,hidden.y+25);
    await wait(w=>w.s?.seats[0].slot===entries.indexOf(hidden),"browse unsupported original fighter");
    assert.match(await guide.locator("output").textContent(),/仅预载\/浏览/);
  }
  for(const [seat,team] of ids.entries()){
    for(const [n,id] of team.entries()){
      const [x,y,slot]=slots[id],ready=w=>w.s?.inputReady&&!w.s.seats[seat].hidden&&w.s.seats[seat].frame===null;
      const chosen=w=>w.s?.seats?.[seat]?.teamPicks?.includes(id);
      const row=await wait(ready,"next fighter selector for seat "+(seat+1));
      if(row.s.seats[seat].slot!==slot){
        await tap(x,y);await wait(w=>ready(w)&&w.s.seats[seat].slot===slot,"focus original "+id);
      }
      await tap(x,y);await wait(w=>chosen(w)||seat===1&&n===2&&w.s?.stage==="assist","add "+id+" to seat "+(seat+1));
      if(n===0){
        const stable=await wait(ready,"original selector after F13");
        await tap(x,y);await p.clock.runFor(100);
        const after=(await read()).s.seats[seat];
        assert.deepEqual(after.teamPicks,[id],"one original ID cannot fill two slots in a team");
        assert.equal(after.slot,stable.s.seats[seat].slot);
      }
    }
  }
  let w=await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"six original fighter picks");
  assert.deepEqual(w.s.fighterChoices,ids);
  await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"pick Kon");
  await tap(750,125);w=await wait(w=>w.s?.stage==="map"&&w.s.inputReady,"pick Garra");
  assert.deepEqual(w.s.assists,["kon","garra"]);
  await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","city");
  await p.clock.runFor(400);await mid(w.s.mapPaint.hitZones.center);
  w=await wait(w=>w.s?.teamOrder?.activeSeat===1&&w.s.inputReady,"loading original three IDs");
  assert.deepEqual(w.s.teamPlan.fighters,ids);
  const order=async(seat,id)=>{
    const s=(await read()).s,row=s.paint.panels.find(v=>v.role==="fighter"&&v.seat===seat&&v.id===id);
    assert(row);await tap(row.x+125,row.y+35);await p.clock.runFor(250);
  };
  for(let i=0;i<2;i++){
    await wait(w=>w.s?.teamOrder?.activeSeat===i+1,"choose actual order");
    if(i===1&&process.env.BVN_TEAM_ADMISSION_GUIDE){
      const label=await guide.locator("output").textContent();
      assert.match(label,/首发/);
      if(rotation!=="original")assert.match(label,/仅预载/);
      else assert.match(label,/可尝试开战.*核验/);
    }
    for(const id of ids[i].slice(0,2))await order(i+1,id);
  }
  const handoff=w=>w.s?.teamLoading?.events?.find(e=>e.type==="team-media-handoff")?.receipt;
  w=await wait(handoff,"independent signed media for all six slots");
  const {teams,distinctPackInstances}=handoff(w);
  assert.deepEqual(teams.map(t=>t.map(m=>m.id)),ids);
  assert.deepEqual(teams.map(t=>t.map(m=>m.cacheKey)),ids.map((t,i)=>t.map(id=>"p"+(i+1)+"_"+id)));
  assert(distinctPackInstances>=6);
  if(rotation!=="original"){
    // Known current Mode12 admission boundary: the six genuine members
    // may load/order, but not all pairs are a signed battle yet. This is
    // an explicit negative, not a fake combat success. Revisit in 04b/07.
    const rejected=await wait(w=>w.notice?.includes("此组合的小队首发、换人战斗尚未接入"),"unadmitted representative pairing rejected");
    assert(!await p.evaluate(()=>window.bvnStockTeamBattleEvidence?.phase==="active"));
    if(process.env.BVN_TEAM_ADMISSION_GUIDE){
      assert.match(await guide.locator("output").textContent(),/仅预载/);
      await guide.getByRole("button",{name:"取消选队"}).tap();
      await wait(w=>w.t?.titleInput,"return from unsupported first pair");
      assert.equal(await guide.count(),0);
    }
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log(JSON.stringify({teams:ids,keys:teams.map(t=>t.map(m=>m.cacheKey)),unadmittedPair:[ids[0][0],ids[1][0]],sixSignedMedia:true,battle:false,notice:rejected.notice}));
    return;
  }
  for(let i=0;i<600;i++){
    if(await p.evaluate(()=>window.bvnStockTeamBattleEvidence?.phase==="active"))break;
    if(errors.length)throw Error(errors.join(";"));
    await p.clock.runFor(33);
  }
  const combat=()=>p.evaluate(()=>{const b=window.bvnStockTeamBattleEvidence;return b&&{phase:b.phase,round:b.round,
    p1:b.p1.id,p2:b.p2.id,p1X:b.p1.x,p2X:b.p2.x,s1:b.p1.slot,s2:b.p2.slot,mode:b.mode,
    p1HP:b.p1.hp,p2HP:b.p2.hp,p1Qi:b.p1.qi,p2Qi:b.p2.qi,painted:b.painted,
    contacts:b.rows.filter(r=>r.contact).map(r=>r.contact),gauges:b.hud?.gauges?.actorKeys};});
  let b=await combat();assert(b&&b.phase==="active",JSON.stringify(b));
  assert.deepEqual([b.mode,b.round,b.p1,b.p2],[12,1,ids[0][0],ids[1][0]]);
  assert.deepEqual(b.gauges,["p1_"+ids[0][0],"p2_"+ids[1][0]]);
  const hp=[b.p1HP,b.p2HP];
  const press=async(key,ms)=>{await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);await p.clock.runFor(24);};
  let hitL,hitR;
  for(let i=0;i<300&&b.phase==="active"&&!(hitL&&hitR);i++){
    const dx=b.p2X-b.p1X;
    if(Math.abs(dx)>39)await press(dx>0?"KeyD":"KeyA",Math.min(150,(Math.abs(dx)-26)*3));
    else if(!hitL)await press("KeyJ",130);else await p.clock.runFor(110);
    b=await combat();
    hitL??=b.contacts.find(v=>v.attacker==="p1"&&v.hpBefore-v.hpAfter===left.damage&&v.hitType===left.type&&left.frames.includes(v.sourceFrame));
    hitR??=b.contacts.find(v=>v.attacker==="p2"&&v.hpBefore-v.hpAfter===right.damage&&v.hitType===right.type&&right.frames.includes(v.sourceFrame));
  }
  assert(hitL&&hitR,JSON.stringify(b));
  assert(b.p1HP<hp[0]&&b.p2HP<hp[1]&&b.painted>0);
  const m=(await read()).media;
  assert(m.rukiaDraw>0&&m.sfx>0);
  // Source contact comes from the live common battle pair, not a static
  // actor preview. Each actual debit and Qi credit belongs to its own seat.
  for(const [i,seat] of ["p1","p2"].entries()){
    const damage=b.contacts.filter(c=>c.target===seat).reduce((n,c)=>n+c.hpBefore-c.hpAfter,0);
    assert.equal(hp[i]-(i?b.p2HP:b.p1HP),damage);
    const qi=b.contacts.reduce((n,c)=>n+c.hitVO.power*(c.attacker===seat ? .17 : .08),0);
    assert(Math.abs((i?b.p2Qi:b.p1Qi)-qi)<1e-6);
  }
  for(const profile of [left,right]){
    assert(m.samples.includes(profile.type===1?7423:16128));
    assert(profile.type===1?m.type1Fx>0:m.type2Fx>0);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({teams:ids,keys:teams.map(t=>t.map(m=>m.cacheKey)),pair:[b.p1,b.p2],
    hits:[hitL.sourceFrame,hitR.sourceFrame],damage:[left.damage,right.damage],hitTypes:[left.type,right.type],hp:[b.p1HP,b.p2HP],qi:[b.p1Qi,b.p2Qi],actualDraws:m.rukiaDraw,played:m.sfx,typeFx:[m.type1Fx,m.type2Fx]}));
}
