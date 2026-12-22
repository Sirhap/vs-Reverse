import assert from "node:assert/strict";
// Two individually controlled cursors, not Mode22's sequential P1 selection.
export async function confirmConcurrentRandomPair({p,board,boardUntil,stage}){
  const fighter=stage==="fighter",ids=fighter?["ichigo","naruto"]:["kon","garra"];
  await boardUntil(b=>b.stage===stage&&b.inputReady,stage);
  await p.keyboard.down("w");await p.keyboard.down("ArrowUp");await p.clock.runFor(80);
  await p.keyboard.up("w");await p.keyboard.up("ArrowUp");await p.clock.runFor(45);
  let s=await board();
  assert.deepEqual(s.focus,fighter?[63,65]:[53,55]);
  assert.deepEqual(s.seats.map(x=>x.random.pool),fighter?[24,24]:[18,16]);
  const at=async seat=>(await board()).seats[seat],confirmed=[];
  function locked(x,seat){return x.id===ids[seat]&&x.id===x.random.candidate;}
  for(const seat of [1,0]){
    const key=seat?"Numpad1":"j";let row;
    // Confirmation samples the current candidate AFTER this source callback's
    // random tick. Missing a candidate is an honest rejection, not a re-roll.
    for(let i=0;i<1800;i++){
      row=await at(seat);
      if(locked(row,seat))break;
      if(row.random.candidate===ids[seat]){
        await p.keyboard.down(key);await p.clock.runFor(35);await p.keyboard.up(key);
        row=await at(seat);if(locked(row,seat))break;
      }
      await p.clock.runFor(34);
    }
    assert(locked(row,seat),"Neither the actual random portrait nor the independent confirmation locked "+ids[seat]);
    confirmed.push([seat+1,row.id,row.random.draws]);
    if(seat===1){
      const before=await at(0);assert.equal(before.id,null);await p.clock.runFor(210);
      const after=await at(0),frozen=await at(1);
      assert.equal(after.id,null);assert(after.random.draws>before.random.draws);
      assert.equal(frozen.id,ids[1]);assert.equal(frozen.random.draws,row.random.draws);
    }
  }
  return confirmed;
}
