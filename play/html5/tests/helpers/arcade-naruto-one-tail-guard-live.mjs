import assert from "node:assert/strict";
export async function trialOneTailGuardLive(p,{read,run}){
 let r=await read();const near=async()=>{const k=r.vx>r.x?"d":"a";await p.keyboard.down(k);for(let n=0;n<500&&Math.abs(r.vx-r.x)>36;n++)r=await run(10);await p.keyboard.up(k);r=await run(30);};
 await near();
 const hp=r.hp,qi=r.qi,vqi=r.vqi,tick=r.tick,snd=await p.evaluate(()=>window.bleachSound.length),roots=new Set(),children=new Set(),hits=new Map();
 await p.keyboard.down("s");
 for(let n=0;n<400;n++){r=await run(10);roots.add(r.frame);if(r.phase==="naruto-yw-guard"&&r.frame===780)children.add(r.child);
  if(r.guard&&!hits.size)await p.evaluate(()=>window.oneGuardCpu=true);
  for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p2")hits.set(h.tick,h);
  if(hits.size){await p.evaluate(()=>window.oneGuardCpu=false);if(!r.defenseHiting&&children.size===4)break;}
 }
 await p.keyboard.up("s");for(let n=0;n<140;n++){r=await run(9);roots.add(r.frame);if(r.phase==="naruto-yw-move"&&r.frame===1)break;}
 const pcm=await p.evaluate(i=>window.bleachSound.slice(i),snd),draw=await p.evaluate(()=>window.wankaiDraw.oneGuard),h=[...hits.values()];
 console.log(JSON.stringify({hp,now:r.hp,qi,nowQi:r.qi,vqi,nowVqi:r.vqi,h,pcm,draw,roots:[...roots],children:[...children]}));
 assert(h.length===1&&h[0].kind==="block"&&r.hp===hp-1&&Math.abs(r.qi-qi-1.6)<1e-7&&Math.abs(r.vqi-vqi-3.4)<1e-7&&roots.has(777)&&roots.has(780)&&roots.has(784)&&children.size===4&&r.frame===1&&draw>8&&pcm.some(x=>x[0]===13824));
 for(const [button,action] of [["j","naruto-yw-down-j"],["u","naruto-yw-down-u"]]){
  await p.keyboard.down("s");for(let n=0;n<80&&!(r.guard&&r.frame===780);n++)r=await run(9);assert(r.guard&&r.phase==="naruto-yw-guard"&&r.actionState===20);
  await p.keyboard.down(button);let cast=false;for(let n=0;n<380;n++){r=await run(10);if(r.phase===action&&!cast){assert(!r.guard&&!r.defenseHiting);cast=true;await p.keyboard.up(button);await p.keyboard.up("s");}if(cast&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}
  await p.keyboard.up(button);await p.keyboard.up("s");assert(cast&&r.phase==="naruto-yw-move"&&r.frame===1,action);
 }
}
