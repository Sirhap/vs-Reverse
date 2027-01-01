import assert from "node:assert/strict";
// At this point both transformations have already consumed actual 600 qi.
// Use the original four-cut damage while safely above lethal, then individual
// neutral F4 J1 at the source marker. Never write a live gauge, time or position.
export async function trialFourTailKo(p,{read,run},endCut=1){
 let r=await read(),walk=null,swings=0,rounds=new Set(),hits=new Map(),deathPhases=new Set(),winFrames=new Set(),children=new Set();
 const move=async k=>{if(walk!==k){if(walk)await p.keyboard.up(walk);walk=k;if(k)await p.keyboard.down(k);}};
 let hold=false,pull=null;
 for(let i=0;i<22000;i++){
  r=await read();if(i%400===0)console.log(JSON.stringify({progress:i,round:r.round,phase:r.battlePhase,own:r.phase,hp:r.vhp,x:r.x,vx:r.vx,swings}));assert(!r.reason,JSON.stringify(r));assert.equal(r.sym,1858);assert.equal(r.id,"naruto");
  if(["winner-loading","winner"].includes(r.gamePhase))break;
  if(r.death)deathPhases.add(r.death.phase);
  if(r.settle?.pose){const a=r.settle.pose;assert.equal(a.actorSymbol,1858);winFrames.add(a.frame);if(a.frame===1138)children.add(a.child);}
  for(const h of r.contacts)if(h.kind==="ko"&&h.attacker==="p1")hits.set(h.round,h);
  const allowed=r.battlePhase==="battle"&&r.settle?.next!==false;
  if(hold&&(!allowed||r.phase==="naruto-sw-j"&&r.frame>=(endCut===3&&r.vhp<=50?173:202))){await p.keyboard.up("j");hold=false;}
  if(allowed)rounds.add(r.round);
  if(!allowed){if(pull!==null){pull=null;await p.evaluate(()=>window.fourPull=false);}await move(null);await p.clock.runFor(32);continue;}
  if(r.phase!=="naruto-sw-move"||r.vpose!=="idle"){await move(null);await p.clock.runFor(hold&&r.frame>=179?17:34);continue;}
  if(hold){await p.keyboard.up("j");hold=false;}
  const gap=r.vx-r.x,desired=gap>=0?"d":"a";
  // The original host refuses collision on the outer wall. Retreat, then
  // select a lawful Level-1 move roll (.2), not an attack or coordinate write,
  // to let the original enemy leave its wall by walking toward Naruto.
  if(pull===null&&(r.vwall||endCut===3&&r.vhp<=100&&(r.vx>1940||r.vx<120)||endCut===4&&r.vhp<=180&&(r.vx>1930||r.vx<130)))pull=r.vx;
  if(pull!==null){
   if(Math.abs(r.vx-pull)>=(endCut===3&&r.vhp<=100?100:endCut===4&&r.vhp<=180?110:8)&&!r.vwall){pull=null;await p.evaluate(()=>window.fourPull=false);}
   else {if(Math.abs(gap)<140){await move(desired==="d"?"a":"d");}else{await move(null);if(r.pose==="idle")await p.evaluate(()=>window.fourPull=true);}await p.clock.runFor(17);continue;}
  }
  if(endCut===4&&r.vhp<=80){
   // Original hand chooses target X even when Naruto is facing away. Start
   // from a real reverse-facing walk release; J1–3 cannot consume this HP.
   const reverse=desired==="d"?"a":"d";await move(reverse);await p.clock.runFor(240);await move(null);await p.clock.runFor(17);r=await read();
   if(r.vwall||r.dir===Math.sign(r.vx-r.x)||Math.abs(r.vx-r.x)<55)continue;
   await p.keyboard.down("j");hold=true;swings++;await p.clock.runFor(17);continue;
  }
  if(Math.abs(gap)>49||r.dir!==Math.sign(gap)){await move(desired);await p.clock.runFor(17);continue;}
  await move(null);
  if(r.pose!=="idle"){await p.clock.runFor(17);continue;}
  await p.keyboard.down("j");
  if(endCut===4?r.vhp>280||r.vhp>100&&r.vhp<=180:r.vhp>180||endCut===3&&r.vhp>50&&r.vhp<=100){hold=true;await p.clock.runFor(17);}
  else {await p.clock.runFor(17);await p.keyboard.up("j");}
  swings++;await p.clock.runFor(17);
 }
 await move(null);await p.keyboard.up("j");
 for(const h of hits.values())assert((endCut===4?[1,2,3]:endCut===3?[174,175,176]:[132,133,134,135]).includes(h.frame)&&h.hitType===(endCut===4?6:endCut===3?3:1)&&(endCut!==4||h.cloneSymbol===1460)&&h.hpAfter===0,JSON.stringify(h));
 assert(["winner-loading","winner"].includes(r.gamePhase)&&r.settle.wins===2&&rounds.size===2&&hits.size===2&&deathPhases.has("dead")&&winFrames.has(1138)&&children.size>=12,
  JSON.stringify({r,hits:[...hits],rounds:[...rounds],death:[...deathPhases],win:[...winFrames],children:[...children],swings}));
 console.log(JSON.stringify({actor:1858,id:r.id,endCut,outcome:"2:0",hits:[...hits],rounds:[...rounds],death:[...deathPhases],winFrames:[...winFrames],children:children.size,score:r.score,boundary:r.gamePhase,swings}));
}
