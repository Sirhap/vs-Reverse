import assert from "node:assert/strict";
export async function proveGuardRoofAssist(p,c,read,wait,{roof=false}={}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(idle,"start");
 if(roof){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=930,"actual roof approach");await p.keyboard.up("ArrowRight");await wait(idle,"floor stand");
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=478&&w.f.p2.frame<=481,"true WU");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
  await wait(w=>idle(w)&&Math.abs(w.f.p2.y-492.2)<.01,"right roof stand");
  await p.keyboard.down("ArrowDown");let w=await wait(z=>z.f.p2.active==="ikkaku-guard"&&z.f.p2.frame===838&&z.f.p2.ikkakuDefense.active,"roof guard");const t=w.f.tick;
  await p.keyboard.down("Numpad2");await wait(z=>z.f.p2.frame===65&&z.f.p2.y>492.2,"guard direct roof drop",4);
  await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  await wait(z=>idle(z)&&z.f.p2.y===570,"source floor recovery");
  const h=await rows(t),i=h.findIndex(r=>r.p2.active==="move"&&r.p2.pose==="jump");
  assert(i>0&&h[i-1].p2.active==="ikkaku-guard"&&h[i-1].p2.frame===838&&Math.abs(h[i-1].p2.y-492.2)<.01,JSON.stringify(h.slice(0,10).map(r=>[r.p2.active,r.p2.frame,r.p2.y])));
  assert(h.some(r=>r.p2.frame===65&&r.p2.vecY>0));console.log(JSON.stringify({guardRoof:[h[i-1].p2.frame,h[i].p2.frame],from:h[0].p2.y,to:h.at(-1).p2.y}));return;
 }
 let w=await read();const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
 await p.keyboard.down(dir);await wait(z=>z.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(z.f.p2.x-z.f.p1.x)<=29,"actual melee");await p.keyboard.up(dir);await wait(idle,"near stand");
 // Original render() returns through renderDefense(false,true) while hit.
 // Holding O must be denied until the same guard is no longer hit-stunned.
 await p.keyboard.down("ArrowDown");await wait(z=>z.f.p2.active==="ikkaku-guard"&&z.f.p2.frame===838&&z.f.p2.ikkakuDefense.active,"source guard");
 const t=(await read()).f.tick;
 await p.keyboard.down("KeyJ");await wait(z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame),"real J1",4);await p.keyboard.up("KeyJ");
 w=await wait(z=>z.f.contacts?.some(q=>q.kind==="block"&&q.target==="p2"),"actual block",4);assert(w.f.p2.ikkakuDefense.hiting&&w.f.p2.fzqi===100);
 await p.keyboard.down("Numpad6");
 await wait(z=>z.f.garra?.events?.some(q=>q.type==="garra-summon"),"still-held O only after guard hit ends",4);
 await p.keyboard.up("Numpad6");await p.keyboard.up("ArrowDown");
 const sampled=await rows(t),summon=sampled.find(z=>z.garra?.events?.some(q=>q.type==="garra-summon")),hitting=sampled.filter(z=>z.p2.ikkakuDefense.hiting&&z.p2.assist);
 assert(hitting.length&&hitting.every(z=>z.p2.fzqi===100&&!z.garra?.events?.some(q=>q.type==="garra-summon")),"actual O refused during signed guard hit");
 assert(summon&&!summon.p2.ikkakuDefense.hiting&&summon.p2.actionState===20&&!summon.p2.burst);assert.equal(summon.p2.fzqi,0);assert.equal(summon.p2.qi,300);
 await wait(z=>z.f.p1.hp===950,"original Garra hit");await wait(idle,"restore");
 const h=await rows(t);assert(!h.some(z=>z.p2.burst));
 console.log(JSON.stringify({guardHitODenied:true,heldOnRecovery:true,hold:hitting.length,block:[1000,998],assist:[100,0],hit:[1000,950]}));
 // Native held special(inputType,0): under an attacking state O cannot
 // summon, but the same still-held key must become legal at actual idle.
 await wait(z=>idle(z)&&z.f.p2.fzqi===100&&!z.f.garra?.visible&&!z.f.garra?.child?.active,"previous assist removed");
 w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>170&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"real remote attack");await p.keyboard.up(away);await wait(idle,"remote rest");
 await p.keyboard.down("Numpad1");await wait(z=>[153,154].includes(z.f.p2.frame),"true ordinary J");await p.keyboard.up("Numpad1");
 const hold=(await read()).f.tick;await p.keyboard.down("Numpad6");
 await wait(z=>z.f.garra?.events?.some(q=>q.type==="garra-summon"),"still-held O on next real idle",4);await p.keyboard.up("Numpad6");
 const retained=await rows(hold),entry=retained.findIndex(z=>z.garra?.events?.some(q=>q.type==="garra-summon"));
 assert(entry>0&&retained.slice(0,entry).some(z=>z.p2.assist&&z.p2.active==="candidate-j")&&retained.slice(0,entry).every(z=>z.p2.fzqi===100));
 assert(retained[entry].p2.actionState===0&&retained[entry].p2.fzqi===0&&!retained[entry].p2.burst);
 await wait(z=>idle(z)&&!z.f.garra?.visible&&!z.f.garra?.child?.active,"held assist finishes");console.log(JSON.stringify({heldO:retained[entry].p2.actionState,priorAttack:true,fzq:[100,0]}));
}
