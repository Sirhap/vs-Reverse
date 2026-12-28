import assert from "node:assert/strict";
export async function trialFourTailGuardLive(p,{read,run},which="guard"){
 let r=await read();
 if(which==="su"||which==="si"){await trialFourTailGuardEspecial(p,{read,run},which);return;}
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

async function trialFourTailGuardEspecial(p,{read,run},kind){
 let r=await read(),charges=[];
 const superSkill=kind==="si",button=superSkill?"i":"u";
 if(superSkill){
  // Earn all 300 points from the original reverse ordinary U, never modify gauges.
  for(let n=0;n<30;n++){
   const hp=r.vhp;await p.keyboard.down("a");for(let i=0;i<10&&r.dir!==-1;i++)r=await run(17);await p.keyboard.up("a");
   assert(r.dir===-1&&r.vx>r.x,JSON.stringify(r));await p.keyboard.down("u");r=await run(34);await p.keyboard.up("u");
   for(let i=0;i<300&&(r.phase!=="naruto-sw-move"||r.shots||r.qi<(n+1)*10);i++)r=await run(15);
   assert(r.qi===(n+1)*10&&r.vhp===hp&&r.phase==="naruto-sw-move",JSON.stringify(r));charges.push(r.qi);
  }
 }
 await p.evaluate(()=>window.fourPull=true);
 const move=r.x>1250?"a":"d";await p.keyboard.down(move);for(let n=0;n<420&&(r.x<1000||r.x>1250);n++)r=await run(17);await p.keyboard.up(move);
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle"||r.vpose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 const toward=r.vx>=r.x?"d":"a";await p.keyboard.down(toward);for(let n=0;n<200&&Math.abs(r.vx-r.x)>38;n++)r=await run(8);await p.keyboard.up(toward);r=await run(20);
 const hp=r.vhp,own=r.hp,qi=r.qi,vqi=r.vqi,tick=r.tick,snd=await p.evaluate(()=>window.bleachSound.length),art=await p.evaluate(()=>({...window.wankaiDraw})),frames=new Set(),steel=new Set(),hits=new Map(),cuts=new Set(),shines=new Set();
 await p.keyboard.down("s");for(let n=0;n<70&&!r.guard;n++)r=await run(8);assert(r.guard&&r.actionState===20&&r.phase==="naruto-sw-guard",JSON.stringify(r));const guard=[r.frame,r.actionState,r.qi,r.energy];await p.keyboard.down(button);
 let cast=false,face=false;
 for(let n=0;n<1400;n++){r=await run(8);if(r.phase==="naruto-sw-"+(superSkill?"si":"down-u")){
   frames.add(r.frame);if(!cast){cast=true;await p.keyboard.up("s");await p.keyboard.up(button);assert(!r.guard&&!r.defenseHiting&&r.actionState===(superSkill?13:11));}
   if(r.cut)cuts.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));face||=r.face>=2;if(r.steel||r.superSteel)steel.add(r.frame);if(r.shine)shines.add(r.shine);
  }
  for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
  if(cast&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
 }
 await p.keyboard.up("s");await p.keyboard.up(button);
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n),snd),draw=await p.evaluate(()=>({...window.wankaiDraw})),hs=[...hits.values()],data={kind,r,hp,own,qi,vqi,charges,guard,frames:[...frames],steel:[...steel],hits:hs,cuts:[...cuts],shines:[...shines],pcm,draw,art};console.log(JSON.stringify(data));
 assert(cast&&r.phase==="naruto-sw-move"&&r.frame===1&&r.vpose==="idle"&&r.hp===own&&draw.guard>art.guard&&r.sym===1858,data.kind);
 if(superSkill)assert(qi===300&&charges.length===30&&face&&cuts.size===1&&hs.map(h=>h.frame).join()==="860,864,868,872,878"&&r.vhp===hp-700&&r.qi===0&&Math.abs(r.vqi-vqi-52)<1e-7&&steel.has(856)&&steel.has(862)&&!steel.has(863)&&shines.has("#650a0c")&&pcm.some(x=>x[0]===12691)&&pcm.some(x=>x[0]===11520)&&draw.si-art.si>80,JSON.stringify(data));
 else assert(hs.length===1&&hs[0].hitType===5&&r.vhp===hp-110&&Math.abs(r.qi-qi-28.7)<1e-7&&Math.abs(r.vqi-vqi-8.8)<1e-7&&[404,409,410,411,421,425].every(n=>frames.has(n))&&steel.size===7&&shines.has("#f81020")&&pcm.filter(n=>n[0]===11291).length===1,JSON.stringify(data));
}
