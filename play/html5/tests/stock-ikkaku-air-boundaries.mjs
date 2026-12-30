import assert from "node:assert/strict";
export async function proveAirBoundaries(p,c,read,wait){
 const J="Numpad1",K="Numpad2",U="Numpad4",dn="ArrowDown";
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const reach=f=>wait(w=>w.f.p2.frame===f,"F"+f);
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(ready,"initial rest");
 const start=(await read()).f.tick;
 await press(dn);await press(K);await p.clock.runFor(150);await release(K);await release(dn);
 assert((await rows(start)).every(r=>r.p2.frame===1&&r.p2.y===570),"main floor S+K must refuse");
 await press(K);await reach(55);await release(K);
 await reach(60);await p.clock.runFor(180);
 const t=(await read()).f.tick;
 await press(K);await reach(55);await release(K);
 await wait(ready,"double jump natural landing");
 const h=await rows(t);assert(h.some(r=>r.p2.frame===55&&r.p2.y<470));
 console.log(JSON.stringify({route:"second jump",minY:Math.min(...h.map(r=>r.p2.y))}));
 // Real J in air consumes additional J and K permissions. Press U early, it
 // must not take effect; release before F98, then attempt a J during fall.
 await press(K);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<545,"real launch");await release(K);
 await press(J);await wait(w=>w.f.p2.active==="ikkaku-air"&&w.f.p2.frame>=89&&w.f.p2.frame<=91,"air J");await release(J);
 await reach(94);const no=(await read()).f.tick;await press(U);await p.clock.runFor(38);await release(U);
 await reach(65);await press(J);await p.clock.runFor(38);await release(J);
 await reach(72);const land=(await read()).f.tick;
 await press(J);await wait(w=>[153,154].includes(w.f.p2.frame),"true landing J");await release(J);await wait(ready,"landing J recovery");
 const bad=await rows(no),good=await rows(land);
 assert(!bad.some(r=>r.p2.active==="ikkaku-air"&&r.p2.frame>=107),"early U refused");
 assert(!bad.some((r,i)=>i>0&&r.p2.frame===89&&bad[i-1].p2.frame!==89),"second air J refused");
 const g=good.findIndex(r=>r.p2.frame===153||r.p2.frame===154);assert(g>0&&[72,73].includes(good[g-1].p2.frame));
 console.log(JSON.stringify({route:"early U and repeat J refuse, landing grant",from:good[g-1].p2.frame,to:good[g].p2.frame}));
 // From real ground W+U reaches the right side roof. Down+K uses the
 // original roof-specific falling path; no state injection.
 await press("ArrowRight");await wait(w=>w.f.p2.x>=930,"right roof approach");await release("ArrowRight");await wait(ready,"floor rest");
 await press("ArrowUp");await press(U);await wait(w=>w.f.p2.frame>=478&&w.f.p2.frame<=481,"WU");await release(U);await release("ArrowUp");
 await wait(w=>ready(w)&&Math.abs(w.f.p2.y-492.2)<.01,"roof rest");
 const roof=(await read()).f.tick;
 await press(dn);await press(K);await wait(w=>w.f.p2.frame===65&&w.f.p2.y>492.2,"roof drop");await release(K);await release(dn);
 await wait(ready,"roof drop recovery");const r=await rows(roof);
 assert(r.some(w=>w.p2.frame===65&&w.p2.vecY>0));assert.equal(r.at(-1).p2.y,570);
 console.log(JSON.stringify({route:"roof S+K",from:r[0].p2.y,to:r.at(-1).p2.y}));
}
