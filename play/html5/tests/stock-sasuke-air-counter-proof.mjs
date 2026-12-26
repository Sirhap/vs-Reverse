import assert from "node:assert/strict";
export async function proveSasukeAirCounter(p,read,wait,reverse=false){
 const mark=(await read()).f.tick;
 await p.keyboard.down("j");
 await wait(w=>w.f.p1.active==="attack"&&w.f.p1.frame<=129,"ordinary P1 wind-up");
 await p.keyboard.down("Numpad2");await p.keyboard.up("j");
 await wait(w=>w.f.p2.frame===57,"source Sasuke F57 launch");
 await p.keyboard.up("Numpad2");await p.keyboard.down("ArrowDown");
 await p.clock.runFor(300);await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","fighters naturally recover");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),mark);
 const shots=rows.filter(r=>r.contacts?.length);
 console.log(JSON.stringify({launchFrames:rows.filter(r=>r.p1.frame>=128&&r.p1.frame<=133).map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p2.y,r.p2.down]),shots:shots.map(r=>[r.p2.frame,r.p2.y,r.contacts])}));
 assert.equal(shots.length,1);
 const row=shots[0],h=row.contacts[0];
 assert(row.p2.down&&row.p2.frame===798&&row.p2.y<570);
 const bounds=(actor,outer,m)=>{
  const [a,d,x,y]=m,[od,ox,oy]=outer,dy=(oy+y*od/65536)/20;
  const dx=(ox+x)/20,width=a*1319/65536/20,height=d*810*od/65536**2/20;
  const left=actor.x+(actor.facing===1?dx:-dx-width);
  return [left,actor.y+dy,left+width,actor.y+dy+height];
 };
 const hit=bounds(row.p1,[65536,20,-479],[62403,45476,-392,-201]);
 const body=bounds(row.p2,[65582,-11,-454],[21529,89026,-216,-638]);
 const left=Math.max(hit[0],body[0]),top=Math.max(hit[1],body[1]),right=Math.min(hit[2],body[2]),bottom=Math.min(hit[3],body[3]);
 assert(right>left&&bottom>top);
 for(const [name,num] of Object.entries({x:left,y:top,width:right-left,height:bottom-top}))assert(Math.abs(h.hitRect[name]-num)<1e-7);

 assert.deepEqual([h.attacker,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["p1",131,1000,960,reverse?-3:3,-3]);
 assert(rows.some(r=>r.p2.down&&r.p2.active==="candidate-hurt")&&rows.every(r=>!r.p2.guarding));
 assert(rows.some(r=>r.p2.frame===798)&&rows.some(r=>r.p2.frame===805));
 assert.equal(rows.at(-1).p2.y,570);assert.equal(rows.at(-1).p2.energy,100);
 const away=reverse?"ArrowLeft":"ArrowRight";await p.keyboard.down(away);
 await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>220,"far counterpart");await p.keyboard.up(away);
 await wait(w=>w.f.p2.pose==="idle","far standing");
 const farTick=(await read()).f.tick;
 await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack"&&w.f.p1.frame<=129,"far wind-up");
 await p.keyboard.down("Numpad2");await p.keyboard.up("j");
 await wait(w=>w.f.p2.frame===57,"far ascent");await p.keyboard.up("Numpad2");await p.keyboard.down("ArrowDown");
 await p.clock.runFor(300);await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","far no-contact landing");
 const far=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),farTick);
 assert(far.some(r=>r.p1.frame===131&&r.p2.down&&r.p2.y<570));assert(!far.some(r=>r.contacts?.length));

}
