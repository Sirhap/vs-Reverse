import assert from "node:assert/strict";
export async function trialFourTailGuardLive(p,{read,run}){
 let r=await read();
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 async function near(){const towards=r.vx>=r.x?"d":"a";await p.keyboard.down(towards);for(let n=0;n<170&&Math.abs(r.vx-r.x)>37;n++)r=await run(8);await p.keyboard.up(towards);r=await run(20);}
 await near();
 const hp=r.hp,qi=r.qi,vqi=r.vqi,energy=r.energy,tick=r.tick,snd=await p.evaluate(()=>window.bleachSound.length),art=await p.evaluate(()=>window.wankaiDraw.guard),roots=new Set(),children=new Set(),hits=new Map();
 await p.keyboard.down("s");
 for(let n=0;n<300;n++){r=await run(8);roots.add(r.frame);if(r.frame===919)children.add(r.child);if(r.guard)await p.evaluate(()=>window.fourGuardCpu=true);
  for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p2")hits.set(h.tick,h);
  if(hits.size){await p.evaluate(()=>window.fourGuardCpu=false);if(!r.defenseHiting&&children.size===4)break;}
 }
 await p.keyboard.up("s");
 for(let n=0;n<150;n++){r=await run(8);roots.add(r.frame);if(r.phase==="naruto-sw-move"&&r.frame===1)break;}
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n),snd),draw=await p.evaluate(()=>window.wankaiDraw.guard),h=[...hits.values()];
 console.log(JSON.stringify({kind:"guard",r,h,hp,qi,vqi,energy,roots:[...roots],children:[...children],pcm,draw,art}));
 assert(h.length===1&&h[0].kind==="block"&&r.hp===hp-1&&Math.abs(r.qi-qi-1.6)<1e-7&&Math.abs(r.vqi-vqi-3.4)<1e-7&&roots.has(916)&&roots.has(919)&&roots.has(922)&&children.size===4&&r.frame===1&&draw-art>8&&pcm.some(x=>x[0]===13824),JSON.stringify({r,h}));
 // Guard's real skill1 grant is S+J; use held S then J, not a direct idle attack.
 await near();const pre=r.tick;await p.keyboard.down("s");for(let n=0;n<70&&!r.guard;n++)r=await run(8);assert(r.guard&&r.actionState===20);await p.keyboard.down("j");
 let cast=false;const frames=new Set();
 for(let n=0;n<300;n++){r=await run(8);if(r.phase==="naruto-sw-sj"){cast=true;frames.add(r.frame);await p.keyboard.up("s");await p.keyboard.up("j");assert(!r.guard);}if(cast&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;}
 for(const key of ["s","j"])await p.keyboard.up(key);console.log(JSON.stringify({kind:"guard-sj",r,frames:[...frames],contacts:r.contacts.filter(h=>h.tick>pre)}));assert(cast&&frames.has(311)&&frames.has(325)&&r.frame===1);
}
