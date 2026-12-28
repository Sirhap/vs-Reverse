import assert from "node:assert/strict";
export async function trialFourTailAirULive(p,{read,run}){
 let r=await read(),floor=r.y;
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 for(const mode of ["direct","link","miss"]){
  const miss=mode==="miss",link=mode==="link",dir=r.vx>=r.x?1:-1,away=dir>0?"a":"d",toward=dir>0?"d":"a",gap=miss?300:link?35:60;
  if(Math.abs(r.vx-r.x)<gap){await p.keyboard.down(away);for(let n=0;n<170&&Math.abs(r.vx-r.x)<gap;n++)r=await run(8);await p.keyboard.up(away);}
  if(!miss){await p.keyboard.down(toward);for(let n=0;n<170&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(toward);}r=await run(18);
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>({...window.wankaiDraw})),frames=new Set(),hits=new Map(),ys=[],raw=[],land=[],jframes=new Set();
  let jump=false,second=false,j=false,uj=false,seen=false,loop=false;
  await p.keyboard.down("k");
  for(let n=0;n<850;n++){
   r=await run(8);
   if(!jump&&r.je==="launch"){jump=true;await p.keyboard.up("k");}
   if(miss&&jump&&!second&&r.phase==="naruto-sw-jump"&&r.air&&r.jumpGrant&&r.jumpTimes===1){second=true;await p.keyboard.down("k");}
   if(second&&r.je==="air-launch")await p.keyboard.up("k");
   if(jump&&!j&&!uj&&r.phase==="naruto-sw-jump"&&r.air&&r.y<floor-(miss?210:link?30:6)){if(link){j=true;await p.keyboard.down("j");}else{uj=true;await p.keyboard.down("u");}}
   if(r.phase==="naruto-sw-air-j"){jframes.add(r.frame);await p.keyboard.up("j");if(r.frame>=97&&r.air&&!uj){uj=true;await p.keyboard.down("u");}}
   if(r.phase==="naruto-sw-air-u"){frames.add(r.frame);loop||=r.airUState.looped;if(!seen){seen=true;await p.keyboard.up("u");}if([106,107,110].includes(r.frame))raw.push([r.frame,r.vec,r.vy]);}
   if(seen&&r.phase==="naruto-sw-jump"&&r.je==="land")land.push([r.frame,r.actionState,r.jumpTimes,r.y]);
   if(r.vyPos>floor)ys.push(r.vyPos);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(land.length&&r.phase==="naruto-sw-move"&&r.frame===1&&r.vpose==="idle")break;
  }
  for(const key of ["k","j","u",away,toward])await p.keyboard.up(key);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),art=await p.evaluate(()=>({...window.wankaiDraw})),data={r,mode,hp,qi,vqi,frames:[...frames],hits:[...hits.values()],ys,raw,land,jframes:[...jframes],loop,pcm,art,base};console.log(JSON.stringify(data));
  assert(seen&&land.length&&land.every(l=>l[1]===11&&l[2]===2)&&frames.has(110)&&raw.some(x=>Math.abs(x[1])===20&&x[2]===10)&&pcm.filter(a=>a[0]===9792&&a[2]===11025).length===1&&pcm.some(a=>a[0]===3990)&&art.airU-base.airU>7&&art.airUShadow>base.airUShadow&&r.phase==="naruto-sw-move"&&r.jumpTimes===2,data.mode);
  const hs=[...hits.values()];
  assert(miss?loop&&hits.size===0&&r.vhp===hp&&r.qi===qi:link?hs.length===2&&hs[0].frame===94&&hs[1].hitType===3&&r.vhp===hp-120&&Math.abs(r.qi-qi-20.4)<1e-7:hs.length===1&&hs[0].hitType===3&&r.vhp===hp-80&&Math.abs(r.qi-qi-13.6)<1e-7,mode);
 }
}
