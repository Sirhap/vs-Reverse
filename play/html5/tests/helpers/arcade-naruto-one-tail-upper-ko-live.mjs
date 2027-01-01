import assert from "node:assert/strict";
export async function trialOneTailUpperKo(p,{read,run}){
 let r=await read();const rounds=[],death=new Set(),hits=new Map(),win=new Set(),floor=new Set();
 for(let round=1;round<=2;round++){
  assert(r.round===round&&r.sym===1302&&r.vhp>0&&r.vhp<=500);
  if(round===2){
   for(let attempt=0;attempt<8&&r.vhp>350;attempt++){const k=r.vx>r.x?"d":"a";await p.keyboard.down(k);for(let n=0;n<450&&Math.abs(r.vx-r.x)>45;n++)r=await run(8);await p.keyboard.up(k);r=await run(26);await p.keyboard.down("s");await p.keyboard.down("u");let cast=false;for(let n=0;n<300;n++){r=await run(9);if(r.phase==="naruto-yw-down-u"&&!cast){cast=true;await p.keyboard.up("u");await p.keyboard.up("s");}if(cast&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}await p.keyboard.up("u");await p.keyboard.up("s");assert(cast&&r.phase==="naruto-yw-move");}
  }assert(r.vhp>0&&r.vhp<=350);
  const away=r.vx>r.x?"a":"d";await p.keyboard.down(away);for(let n=0;n<350&&Math.abs(r.vx-r.x)<220;n++)r=await run(10);await p.keyboard.up(away);r=await run(30);assert(Math.abs(r.vx-r.x)>170);
  await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<900&&r.qi<100;n++)r=await run(125);await p.keyboard.up("u");await p.keyboard.up("s");for(let n=0;n<240&&r.phase!=="naruto-yw-move";n++)r=await run(11);assert(r.qi>=100);
  const forward=r.vx>r.x?"d":"a";await p.keyboard.down(forward);for(let n=0;n<550&&Math.abs(r.vx-r.x)>52;n++)r=await run(10);await p.keyboard.up(forward);r=await run(33);
  const audio=await p.evaluate(()=>window.bleachSound.length),tick=r.tick;let cast=false,ended=false;const kind=round===1?"naruto-yw-wi":"naruto-yw-air-i";if(round===1)await p.keyboard.down("w");else{await p.keyboard.down("k");for(let n=0;n<90&&!(r.air&&r.y<r.vyPos-10);n++)r=await run(7);await p.keyboard.up("k");assert(r.air);}await p.keyboard.down("i");
  for(let n=0;n<2500;n++){
   r=await run(r.battlePhase==="battle"?10:40);
   if(r.phase===kind&&!cast){cast=true;await p.keyboard.up("i");await p.keyboard.up("w");}
   for(const h of r.contacts)if(h.round===round&&h.kind==="ko"&&h.attacker==="p1")hits.set(round,h);
   if(r.death?.phase)death.add(r.death.phase);if(r.settle?.pose?.actorSymbol===1302)win.add(r.settle.pose.frame);
   if(r.downImpact?.cues)for(const cue of r.downImpact.cues)floor.add(cue);
   if(round===1&&r.round===2&&r.settle?.next===true){ended=true;break;}
   if(round===2&&["winner-loading","winner"].includes(r.gamePhase)){ended=true;break;}
  }
  await p.keyboard.up("w");await p.keyboard.up("i");const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(x=>x[0]),audio);
  const h=hits.get(round);console.log(JSON.stringify({round,cast,ended,hit:h,death:[...death],score:r.score,pcm,win:[...win],game:r.gamePhase,next:r.round}));
  assert(cast&&ended&&h&&h.frame>=614&&h.frame<=619&&h.sourceId==="sbs"&&h.hitType===3&&h.hpAfter===0&&[25808,26262,15296,41904].every(n=>pcm.includes(n)));rounds.push(round);
 }
 assert(rounds.length===2&&hits.size===2&&death.has("dead")&&win.has(1058)&&["winner-loading","winner"].includes(r.gamePhase));
}
