import assert from "node:assert/strict";
export async function verifyIchigoZeroGroundCancels({p,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowLeft"?-1:1),"real reverse spacing");await p.keyboard.up(away);await wait(idle,"reverse idle");
 const receipts=[];
 for(const [from,frame,next,entry] of [["j1",106,"u",230],["j2",123,"down",264],["j3",144,"u",230],["down-j",167,"u",230],["down-j",167,"down",264],["up-j",211,"up",308]]){
  const tick=(await read()).f.tick;
  if(from==="down-j"||from==="up-j"){
   const k=from==="down-j"?"ArrowDown":"ArrowUp";await p.keyboard.down(k);await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zero-direction-j","direction genuine source");await p.keyboard.up("Numpad1");await p.keyboard.up(k);
  }else{
   await p.keyboard.down("Numpad1");
   if(from==="j1"){await wait(w=>w.f.p2.frame===102,"J1 native stop");}
   else if(from==="j2"){await wait(w=>w.f.p2.frame===119,"J2 native stop");}
   else await wait(w=>w.f.p2.frame===141,"J3 native stop");
   await p.keyboard.up("Numpad1");
  }
  await wait(w=>w.f.p2.frame===frame,"native grant "+from);
  const k=next==="down"?"ArrowDown":next==="up"?"ArrowUp":null;if(k)await p.keyboard.down(k);await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.active===(next==="down"?"zero-down-u":"zero-ground-projectile")&&w.f.p2.frame===entry,"actual cancel "+from+"->"+next);
  await p.keyboard.up("Numpad4");if(k)await p.keyboard.up(k);
  await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"actual cancel recovers and detaches "+from);
  const rows=(await trace()).filter(r=>r.tick>=tick);
  assert(rows.some(r=>r.p2.frame===frame)&&rows.some(r=>r.p2.frame===entry)&&!rows.some(r=>r.contacts.length));
  if(next==="down")assert(rows.some(r=>r.p2.frame===270&&r.p2.zeroDownU?.floor==="floor-impact"));else assert(rows.some(r=>r.p2.zeroShots?.some(s=>s.symbol===(next==="up"?129:108))));
  receipts.push([from,frame,entry]);
 }
 console.log(JSON.stringify({zeroGroundCancels:receipts}));
}
