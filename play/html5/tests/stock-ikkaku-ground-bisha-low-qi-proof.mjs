import assert from "node:assert/strict";
export async function proveIkkakuGroundBishaLowQi(p,c,read,wait){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze,ready=()=>wait(idle,"ready");
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const proof=[];assert.equal((await ready()).f.p2.qi,300);
 // F571–573 contain native body markers before F574 triggers caster-only.
 // An ordinary opposing F131 at the entry frame spends real Qi, interrupts
 // the cast, and can leave the next authorized attempt below 100.
 for(let i=0;i<3;i++){
  let w=await ready();const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
  await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29,"face and melee");await p.keyboard.up(dir);
  w=await ready();const before=w.f.p2.qi,begin=w.f.tick;
  await p.keyboard.down("KeyJ");
  w=await wait(q=>q.f.p1.active==="attack"&&q.f.p1.frame===130,"true Ichigo F130",4);await p.keyboard.up("KeyJ");
  const middle=w.f.world;
  await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"intervening callback",4);
  await p.keyboard.down("Numpad5");
  w=await wait(q=>q.f.p2.active==="candidate-hurt","native I entry interrupt",4);await p.keyboard.up("Numpad5");
  const hist=await rows(begin),hits=hist.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");
  proof.push({iteration:i,before,after:w.f.p2.qi,world:w.f.world,hits:hits.map(x=>[x.id,x.sourceFrame,x.hpBefore,x.hpAfter])});console.log(JSON.stringify(proof.at(-1)));
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame]),[["k1",131]]);
  assert(Math.abs(w.f.p2.qi-(before-100+3.2))<1e-7);
  assert(hist.every(r=>!r.ikkakuBishaClock?.casterOnly));
 }
 let w=await ready();const low=w.f.p2.qi,start=w.f.tick;assert(low<100);
 await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");
 await p.clock.runFor(18);w=await read();
 const refused=await rows(start);
 assert(refused.some(r=>r.p2.super));
 assert(refused.every(r=>!r.ikkakuBishaClock&&r.p2.qi===low));
 console.log(JSON.stringify({low,denied:true,proof}));
}
