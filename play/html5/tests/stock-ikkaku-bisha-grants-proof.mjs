import assert from "node:assert/strict";
export async function proveIkkakuBishaGrants(p,c,read,wait){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze&&w.f.p2.qi===300,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function enterWJ(){
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
  await wait(z=>z.f.p2.frame>=235&&z.f.p2.frame<=237,"WJ source start");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
  return wait(z=>z.f.p2.frame===257,"WJ true floor permission");
 }
 async function useBisha(w,{from,start,end,superMove}){
  const t=w.f.tick,src=w.f.p2.frame;
  if(superMove)await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
  w=await wait(z=>z.f.ikkakuBishaClock?.frame>=start&&z.f.ikkakuBishaClock?.frame<=start+2,"direct native "+from);
  await p.keyboard.up("Numpad5");if(superMove)await p.keyboard.up("ArrowDown");
  assert.equal(w.f.ikkakuBishaClock.from,from);assert.equal(w.f.p2.qi,superMove?0:200);
  await wait(w=>w.f.ikkakuBishaClock?.frame===end,"actual cut-in end");await wait(ready,"original return idle/Qi");
  const r=await rows(t),index=r.findIndex(q=>q.ikkakuBishaClock?.frame===start||q.ikkakuBishaClock?.frame===start+1);
  assert(index>0&&r[index-1].p2.frame>=src&&r[index-1].p2.frame<src+6&&r[index-1].p2.active==="ikkaku-direction");assert(!r.some(q=>q.contacts?.some(h=>h.attacker==="p2")));
  console.log(JSON.stringify({from,sourceFrame:src,entry:r[index].p2.frame,superMove:!!superMove,whiff:true}));
 }
 let w=await wait(ready,"full Qi");const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>300&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"remote original facing");await p.keyboard.up(away);await wait(ready,"remote ready");
 w=await enterWJ();await useBisha(w,{from:"砍技21",start:571,end:597});
 w=await enterWJ();await useBisha(w,{from:"砍技21",start:727,end:771,superMove:true});
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame>=302&&z.f.p2.frame<=304,"SJ source start");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 w=await wait(z=>z.f.p2.frame===347,"SJ original neutral permission");await useBisha(w,{from:"砍技1",start:571,end:597});
}
