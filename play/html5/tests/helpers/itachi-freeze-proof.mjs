import assert from 'node:assert/strict';

// Original EffectModel Type1/2 50ms = three inclusive world-wall ticks;
// Type3/6 400ms = twenty-four. Follow the actual world generation, not frame
// repetition (which also happens on ordinary alternate animation callbacks).
export function assertItachiFreeze(trace,expected){
 const actual=[];
 for(const [id,type,inclusive] of expected){
  const index=trace.findIndex(r=>r.contacts.some(h=>h.attacker==='p2'&&h.id===id&&h.hitType===type&&h.kind==='hit'));
  assert(index>=0,'missing actual original hit '+id);
  const at=trace[index];assert(at.worldRan,'hit must occur on actual world '+id);
  let end=index+1;while(end<trace.length&&!trace[end].worldRan){
   assert.equal(trace[end].world,at.world,'frozen world changed '+id);
   assert.equal(trace[end].tick,at.tick+end-index,'missing wall tick '+id);end++;
  }
  assert(end<trace.length&&trace[end].worldRan,'no actual resumption '+id);
  assert.equal(trace[end].world,at.world+1,'world did not advance exactly once '+id);
  actual.push([id,type,end-index,at.tick,trace[end].tick,at.world,trace[end].world]);
 }
 console.log(JSON.stringify({itachiFreeze:actual}));
 assert.deepEqual(actual.map(x=>x.slice(0,3)),expected,'original freeze inclusive world-wall timing');
}
