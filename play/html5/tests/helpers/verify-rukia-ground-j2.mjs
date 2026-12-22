import assert from "node:assert/strict";
// A native button hold against real Mode40 actors. No frame positioning or synthetic grants.
export async function verifyRukiaJ2({p,until,down,up,approach}){
  const history=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({w:r.world,f:r.p1.frame,hp:r.p2.hp,
    stamina:r.p1.energy,contacts:r.contact,events:r.events.map(e=>({type:e.type,chain:e.chain,seat:e.seat,frame:e.frame,soundId:e.soundId}))})));
  const tail=async()=> (await history()).at(-1).w;
  const now=async()=>p.evaluate(()=>window.__rukiaSwingStarts);
  const initialStarts=await now();
  async function swing(near){
    const t=await tail();await down("j");
    await until(w=>w.g.r?.p1Mode==="j2"&&w.g.r.held.j,"held J did not enter original J2");
    await up("j");await until(w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze,"J2 returned to standing");
    const rows=(await history()).filter(r=>r.w>t);
    const swings=rows.flatMap(r=>r.events.filter(e=>e.type==="swing"&&e.seat===1));
    assert.deepEqual(swings.map(e=>[e.frame,e.soundId]),[[153,72],[180,72]]);
    assert(rows.some(r=>r.f===178));assert(rows.some(r=>r.f===199));
    const hits=rows.filter(r=>r.contacts?.attackerSeat===1);
    if(near){
      assert.deepEqual(hits.map(r=>r.hp),[970,940]);
      assert(hits[0].f>=151&&hits[0].f<=153&&hits[1].f>=180&&hits[1].f<=182);
      assert(hits.every(r=>r.contacts.hitRect.width>0&&r.contacts.hitRect.height>0),"No hit without strict box overlap");
      console.log(JSON.stringify({actualContactFrames:hits.map(r=>r.f)}));
    }else assert.deepEqual(hits,[],"No reach from a distant empty swing");
    assert(rows.every(r=>r.stamina===100),"Ordinary ground J must not spend stamina");
  }
  await swing(false);
  await approach();await swing(true);
  assert.equal((await now())-initialStarts,4,"Two real #72 voice starts for each held pair");
  console.log(JSON.stringify({farWhiff:true,heldChain:[149,178],swingCues:[153,180],nearDamage:[30,30],noStaminaCost:true}));
}
