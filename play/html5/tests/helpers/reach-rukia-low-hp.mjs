import assert from "node:assert/strict";
// Deliberately use only ordinary player keys from full health. No state injection.
export async function reachRukiaLowHp(p){
  const last=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1));
  await p.keyboard.down("s");await p.keyboard.down("u");
  const catches=new Map();
  for(let pass=0;pass<85&&catches.size<33;pass++){
    const start=(await last()).world,remaining=33-catches.size;
    await p.clock.runFor(remaining>4?3000:remaining>1?1000:100);
    const hits=await p.evaluate(w=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w&&r.downUContact).map(r=>[r.world,r.downUContact.hpBefore,r.downUContact.hpAfter]),start);
    for(const [w,b,a] of hits)catches.set(w,[b,a]);
  }
  await p.keyboard.up("s");await p.keyboard.up("u");
  assert.deepEqual([...catches.values()],Array.from({length:33},(_,i)=>[1000-30*i,970-30*i]));
  return catches.size;
}
