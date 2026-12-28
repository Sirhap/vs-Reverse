import assert from "node:assert/strict";
export async function trialFourTailAirJLive(p,{read,run}){
 let r=await read(),reports=[],floor=r.y;
 // Ordinary real movement and original pursuit RNG to avoid the end wall.
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 for(const miss of [false,true]){
  const dir=r.vx>=r.x?1:-1,away=dir>0?"a":"d",toward=dir>0?"d":"a";
  await p.keyboard.down(miss?away:toward);
  for(let n=0;n<100&&(miss?Math.abs(r.vx-r.x)<140:Math.abs(r.vx-r.x)>48);n++)r=await run(8);
  await p.keyboard.up(miss?away:toward);r=await run(18);
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>window.wankaiDraw.airJ),frames=new Set(),falls=new Set(),hits=new Map(),ys=[],airMove=new Set(),grantFrames=new Set();
  let jumped=false,seen=false,ended=false,repeat=false,last=null,key=false;
  await p.keyboard.down("k");
  for(let n=0;n<650;n++){
   r=await run(8);
   if(!jumped&&r.je==="launch"){jumped=true;await p.keyboard.up("k");}
   if(jumped&&!seen&&!key&&r.phase==="naruto-sw-jump"&&r.air&&(!miss||r.y<floor-110)){key=true;if(miss)await p.keyboard.down(away);await p.keyboard.down("j");}
   if(r.phase==="naruto-sw-air-j"){
    frames.add(r.frame);if(!seen){seen=true;await p.keyboard.up("j");}
    if(miss&&r.frame>=96)await p.keyboard.up(away);
    if(r.air&&r.frame>=97)grantFrames.add(r.frame);
    if(last&&last.tick!==r.tick&&last.phase===r.phase)airMove.add(r.x-last.x);
   }
   if(seen&&r.phase==="naruto-sw-jump"&&r.frame===69){ended=true;falls.add(r.child);if(miss&&r.air&&!repeat){repeat=true;await p.keyboard.down("j");}else if(repeat)await p.keyboard.up("j");}
   if(r.vyPos>floor)ys.push(r.vyPos);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(ended&&r.phase==="naruto-sw-move"&&r.frame===1&&r.vpose==="idle")break;
   last=r;
  }
  await p.keyboard.up("k");await p.keyboard.up("j");await p.keyboard.up(away);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),art=await p.evaluate(()=>window.wankaiDraw.airJ),data={r,miss,hp,qi,vqi,frames:[...frames],falls:[...falls],hits:[...hits.values()],ys,airMove:[...airMove],grantFrames:[...grantFrames],repeat,pcm,art,base};
  assert(jumped&&seen&&ended&&frames.has(94)&&frames.has(100)&&r.phase==="naruto-sw-move"&&r.frame===1&&r.jumpTimes===2&&pcm.filter(a=>a[0]===8064&&a[2]===44100).length===1&&pcm.some(a=>a[0]===3990)&&art-base>10,JSON.stringify(data));
  assert(miss?hits.size===0&&r.vhp===hp&&r.qi===qi&&repeat&&falls.size===4&&grantFrames.size===4&&[...airMove].some(dx=>Math.abs(dx)===5):hits.size===1&&[...hits.values()][0].frame===94&&[...hits.values()][0].hitType===3&&r.vhp===hp-40&&Math.abs(r.qi-qi-6.8)<1e-7&&Math.abs(r.vqi-vqi-3.2)<1e-7&&ys.some(y=>y>floor)&&pcm.filter(a=>a[0]===8064&&a[2]===11025).length>=2,JSON.stringify(data));reports.push(data);
 }
 console.log(JSON.stringify(reports));
}
