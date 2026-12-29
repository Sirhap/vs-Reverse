import assert from "node:assert/strict";
export async function verifyNeixuGrants({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.p2.neixuShots?.length;
 const keys={j1:["Numpad1"],j2:["Numpad1"],j3:["Numpad1"],sj:["ArrowDown","Numpad1"],su:["ArrowDown","Numpad4"],wj:["ArrowUp","Numpad1"],wu:["ArrowUp","Numpad4"],u:["Numpad4"]};
 const hold=async k=>{for(const key of keys[k])await p.keyboard.down(key);},release=async k=>{for(const key of [...keys[k]].reverse())await p.keyboard.up(key);};
 const receipts=[];
 async function prove(from,early,lo,hi,to,entry,hit=false){
  await wait(idle,"ready "+from);
  if(!hit){const a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";
   await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>200&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse spacing "+from);await p.keyboard.up(away);await wait(idle,"reverse release");}
  const tick=(await read()).f.tick;
  await hold(from);await wait(w=>w.f.p2.frame===early,"native "+from+" preparatory frame");
  await release(from);await wait(w=>w.f.p2.frame===lo,"native grant "+from+" "+lo);await hold(to);
  await wait(w=>w.f.p2.frame===entry,"native "+from+" to "+to);await release(to);await wait(idle,"recovery "+to);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),tick),i=rows.findIndex(r=>r.p2.frame===entry);
  assert(i>0&&rows[i-1].p2.frame>=lo&&rows[i-1].p2.frame<hi,`no adjacent source grant: ${from}=>${to}`);
  assert(rows.every(r=>r.p2.id===fighter&&(fighter!=="ichigo_zero"||r.p2.zeroForm===729)),"native owner retained");
  const h=rows.flatMap(r=>r.contacts);if(hit){assert(h.some(k=>k.id==="zh1"&&k.hpAfter===960));}else assert.deepEqual(h,[]);
  console.log(JSON.stringify({from,to,last:rows[i-1].p2.frame,h:h.map(k=>k.id)}));receipts.push([from,rows[i-1].p2.frame,to,entry,h.map(k=>k.id)]);
 }
 await wait(idle,"training ready");let a=(await read()).f;let toward=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<40&&w.f.p2.y===w.f.p1.y,"same floor, facing target");await p.keyboard.up(toward);
 await prove("u",423,456,464,"j1",174,true);
 a=(await read()).f;const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"native reverse spacing");await p.keyboard.up(away);
 for(const [f,e,l,h,t,n] of [["j2",201,207,211,"sj",250],["j2",201,207,211,"su",548],["j3",224,229,239,"wu",592],["sj",255,267,275,"j1",174],["sj",255,267,275,"wj",341],["sj",255,267,275,"su",548],["su",558,579,583,"wu",592]])await prove(f,e,l,h,t,n);
 console.log(JSON.stringify({neixuGroundGrants:receipts,owner:fighter}));
}
