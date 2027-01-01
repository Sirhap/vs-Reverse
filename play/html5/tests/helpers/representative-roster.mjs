import assert from "node:assert/strict";

// Mode12, no query or private selection state. Both teams select the same
// three original IDs in different positions; each seat owns separate actors.
export async function verifyRepresentativeRoster({p,wait,read,tap,mid,errors,external}){
  const ids=[["ichigo","rukia","rukia_shijie"],["rukia_shijie","ichigo","rukia"]];
  const slots={ichigo:[40,125,0],rukia:[110,125,1],rukia_shijie:[345,145,4]};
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
    for(const id of ids[i].slice(0,2))await order(i+1,id);
  }
  const handoff=w=>w.s?.teamLoading?.events?.find(e=>e.type==="team-media-handoff")?.receipt;
  w=await wait(handoff,"independent signed media for all six slots");
  const {teams,distinctPackInstances}=handoff(w);
  assert.deepEqual(teams.map(t=>t.map(m=>m.id)),ids);
  assert.deepEqual(teams.map(t=>t.map(m=>m.cacheKey)),ids.map((t,i)=>t.map(id=>"p"+(i+1)+"_"+id)));
  assert(distinctPackInstances>=6);
  for(let i=0;i<600;i++){
    if(await p.evaluate(()=>window.bvnStockTeamBattleEvidence?.phase==="active"))break;
    if(errors.length)throw Error(errors.join(";"));
    await p.clock.runFor(33);
  }
  const combat=()=>p.evaluate(()=>{const b=window.bvnStockTeamBattleEvidence;return b&&{phase:b.phase,round:b.round,
    p1:b.p1.id,p2:b.p2.id,p1X:b.p1.x,p2X:b.p2.x,s1:b.p1.slot,s2:b.p2.slot,mode:b.mode,
    p1HP:b.p1.hp,p2HP:b.p2.hp,painted:b.painted,
    contacts:b.rows.filter(r=>r.contact).map(r=>r.contact),gauges:b.hud?.gauges?.actorKeys};});
  let b=await combat();assert(b&&b.phase==="active",JSON.stringify(b));
  assert.deepEqual([b.mode,b.round,b.p1,b.p2],[12,1,"ichigo","rukia_shijie"]);
  assert.deepEqual(b.gauges,["p1_ichigo","p2_rukia_shijie"]);
  const hp=[b.p1HP,b.p2HP];
  const press=async(key,ms)=>{await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);await p.clock.runFor(24);};
  let hitL,hitR;
  for(let i=0;i<300&&b.phase==="active"&&!(hitL&&hitR);i++){
    const dx=b.p2X-b.p1X;
    if(Math.abs(dx)>39)await press(dx>0?"KeyD":"KeyA",Math.min(150,(Math.abs(dx)-26)*3));
    else if(!hitL)await press("KeyJ",130);else await p.clock.runFor(110);
    b=await combat();
    hitL??=b.contacts.find(v=>v.attacker==="p1"&&v.hpBefore-v.hpAfter===40);
    hitR??=b.contacts.find(v=>v.attacker==="p2"&&v.hpBefore-v.hpAfter===30);
  }
  assert(hitL&&hitR,JSON.stringify(b));
  assert(b.p1HP<hp[0]&&b.p2HP<hp[1]&&b.painted>0);
  const m=(await read()).media;
  assert(m.rukiaDraw>0&&m.sfx>0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({teams:ids,keys:teams.map(t=>t.map(m=>m.cacheKey)),pair:[b.p1,b.p2],
    hits:[hitL.sourceFrame,hitR.sourceFrame],damage:[40,30],actualDraws:m.rukiaDraw,played:m.sfx}));
}
