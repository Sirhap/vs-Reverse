import assert from "node:assert/strict";
// Enter after a real 300-Qi neutral touch chord, then use only walking and
// individual F3 J presses. No HP, coordinates, gauges, or game clocks are set.
export async function trialNarutoFormJSeries(p){
 const hits=new Map(),poses=new Set(),deaths=new Set(),rounds=new Set();
 let walk=null,last=null;
 const move=async dir=>{if(walk!==dir){if(walk)await p.keyboard.up(walk);walk=dir;if(walk)await p.keyboard.down(walk);}};
 for(let i=0;i<3000;i++){
  const r=await p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,d=g.p2,k=g.settle?.ko,s=g.settle;
   return {state:window.bvnStockArcadeEvidence.phase,reason:g.reason,phase:g.phase,round:g.round,id:a.id,sym:a.actorSymbol,a:a.pose,d:d.pose,
    x:a.x,dx:d.x,face:a.facing,frame:a.frame,hp:a.hp,life:d.hp,allow:g.phase==="battle"&&s?.nextRound?.actionEnabled!==false,
    floor:[a.y,d.y,a.isTouchBottom,d.isTouchBottom,a.isTouchSide,d.isTouchSide],active:a.active,granted:d.canBeHit,contacts:g.contacts.slice(-3),death:k?.phase??null,
    win:s?.pose?.actorSymbol,winFrame:s?.pose?.frame,score:g.score,wins:s?.p1Wins};});last=r;
  assert(!r.reason,JSON.stringify(r));assert.equal(r.id,"naruto");assert.equal(r.sym,1302);
  if(["winner-loading","winner"].includes(r.state))break;
  if(r.allow)rounds.add(r.round);
  if(r.win===1302)poses.add(r.winFrame);
  if(r.death)deaths.add(r.death);
  for(const h of r.contacts)if(h.kind==="ko"&&h.attacker==="p1")hits.set(h.round,h);
  const dx=r.dx-r.x,can=r.allow&&r.granted&&["idle","walk"].includes(r.a)&&r.d==="idle";
  if(can&&(Math.abs(dx)>48||r.face!==Math.sign(dx))){await move(dx>=0?"d":"a");await p.clock.runFor(17);continue;}
  await move(null);
  if(can&&r.a==="idle"){await p.keyboard.down("j");await p.clock.runFor(17);await p.keyboard.up("j");}
  await p.clock.runFor(r.phase==="battle"?34:45);
 }
 await move(null);
 assert(["winner-loading","winner"].includes(last.state)&&last.wins===2&&hits.size===2&&rounds.size===2,JSON.stringify({last,hits:[...hits],rounds:[...rounds]}));
 for(const h of hits.values())assert(h.target==="p2"&&[135,136,137].includes(h.frame)&&h.hitType===1&&h.hpAfter===0,JSON.stringify(h));
 assert(poses.has(1058)&&deaths.has("dead"),JSON.stringify({poses:[...poses],deaths:[...deaths]}));
 console.log(JSON.stringify({outcome:"2:0",form:last.sym,hits:[...hits.values()].map(h=>[h.round,h.frame,h.hitType]),score:last.score,death:[...deaths],boundary:last.state}));
}
