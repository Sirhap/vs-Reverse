import assert from "node:assert/strict";
export async function verifyNeixuNormalBisha({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const at=await p.evaluate(()=>rooftopObserved.formats.length);
 for(const kind of ["neutral","upper"]){
  await wait(idle,"native recovery");let a=(await read()).f;
  if(a.p1.y<565){const k=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y>=568,"leave side roof");await p.keyboard.up(k);await wait(idle,"main floor");a=(await read()).f;}
  const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<35&&Math.abs(w.f.p2.y-w.f.p1.y)<4,"near original special");await p.keyboard.up(dir);await wait(idle,"face target");
  const start=(await read()).f.tick;
  if(kind==="upper")await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
  const symbol=kind==="upper"?518:496,first=kind==="upper"?777:695,fire=kind==="upper"?799:721,id=kind==="upper"?"sbs":"bs";
  await wait(w=>w.f.p2.active==="neixu-bisha"&&w.f.p2.frame>=first&&w.f.p2.frame<=first+2,"native source special");await p.keyboard.up("Numpad5");if(kind==="upper")await p.keyboard.up("ArrowUp");
  await wait(idle,"native special end");
  const rows=await p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=n),start),h=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  console.log(JSON.stringify({owner:fighter,kind,h,cut:rows.filter(r=>r.neixuDirection?.bishaFace!=null).length,spawn:rows.find(r=>r.neixuDirection?.bishaChildren?.some(x=>x.symbol===symbol))?.p2.frame}));
  assert(rows.some(r=>r.p2.frame===fire&&r.neixuDirection?.bishaChildren?.some(x=>x.symbol===symbol)));assert(rows.some(r=>r.neixuDirection?.bishaFace!=null));assert(rows.every(r=>r.p2.id===fighter));
  assert(h.some(h=>h.id===id&&h.detachedSymbol===symbol&&h.hpAfter===730&&h.hitVO.isBisha));assert(h.every(h=>h.detachedSymbol===symbol));const q=h[0].sourceQi;assert(q&&Math.abs(q.gain-35.1)<1e-8&&q.after===Math.min(300,q.before+q.gain));
 }
 const voices=await p.evaluate(n=>rooftopObserved.formats.slice(n),at);for(const n of [24768,23218,27703])assert(voices.some(v=>v[2]===n),n);
}
