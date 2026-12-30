import assert from "node:assert/strict";
export async function trialFourTailAirContactLive(p,{read,run},one=false){
 let r=await read(),floor=r.y;const stem=one?"naruto-yw":"naruto-sw",throwStart=one?439:543,throwHit=one?445:548;
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>55||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 for(const kind of one?["air-j"]:["air-j","air-u"]){
  const button=kind==="air-j"?"j":"u",goal=kind==="air-j"?10:5;
  const toward=r.vx>=r.x?"d":"a",away=toward==="d"?"a":"d";let dir=toward;
  await p.keyboard.down(dir);for(let n=0;n<100&&Math.abs(r.vx-r.x)>33;n++)r=await run(8);
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,snd=await p.evaluate(()=>window.bleachSound.length),art=await p.evaluate(()=>({...window.wankaiDraw})),hits=new Map(),roots=new Set(),ys=[];
  let thrown=false,jumped=false,launched=false,attacked=false,seen=false;
  await p.keyboard.down("j");
  for(let n=0;n<750;n++){
   r=await run(8);
   if(r.phase===stem+"-throw1"&&!thrown){thrown=true;await p.keyboard.up("j");await p.keyboard.up(dir);}
   if(thrown&&!jumped&&r.phase===stem+"-move"&&r.vair){jumped=true;dir=r.vx>=r.x?"d":"a";await p.keyboard.down(dir);await p.keyboard.down("k");}
   if(jumped&&!launched&&r.je==="launch"){launched=true;await p.keyboard.up("k");}
   if(launched&&!attacked&&r.air&&r.phase===stem+"-jump"&&r.y<floor-goal){attacked=true;await p.keyboard.down(button);}
   if(r.phase===stem+"-"+kind){roots.add(r.frame);if(!seen){seen=true;await p.keyboard.up(button);}if(kind==="air-u"){await p.keyboard.up(dir);}}
   if(kind==="air-j"&&r.phase===stem+"-jump"&&seen)await p.keyboard.up(dir);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(r.vair||r.air)ys.push([r.frame,r.y,r.vyPos,r.air,r.vair]);
   if(seen&&r.phase===stem+"-move"&&r.vpose==="idle")break;
  }
  for(const key of ["k","j","u",toward,away])await p.keyboard.up(key);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),snd),draw=await p.evaluate(()=>({...window.wankaiDraw})),hs=[...hits.values()],data={kind,r,hp,qi,vqi,roots:[...roots],hits:hs,ys,pcm,draw,art};console.log(JSON.stringify(data));
  assert(thrown&&jumped&&launched&&seen&&hs.length===3&&hs[0].frame===throwStart&&hs[1].frame===throwHit&&hs[2].airborneVictim&&hs[2].attackerInAir&&hs[2].victimYBefore<floor&&r.vhp===hp-(kind==="air-j"?(one?110:90):130)&&Math.abs(r.qi-qi-(kind==="air-j"?(one?28.7:25.3):32.1))<1e-7&&Math.abs(r.vqi-vqi-(kind==="air-j"?(one?8.8:7.2):10.4))<1e-7&&r.frame===1&&r.vpose==="idle"&&pcm.some(x=>x[0]===9024)&&pcm.some(x=>x[0]===(kind==="air-j"?(one?5286:8064):9792))&&(!one||draw[kind==="air-j"?"oneAirJ":"oneAirU"]>art[kind==="air-j"?"oneAirJ":"oneAirU"]+5),JSON.stringify(data));
 }
}

export async function trialOneTailAirUAfterJ4(p,{read,run}){
 let r=await read(),floor=r.y;
 const until=async(fn,max=500)=>{for(let i=0;i<max&&!fn(r);i++)r=await run(7);assert(fn(r),JSON.stringify({phase:r.phase,frame:r.frame,x:r.x,y:r.y,vx:r.vx,vy:r.vyPos,vair:r.vair}));};
 const key=async(k,fn)=>{await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);};
 const idle=()=>r.phase==="naruto-yw-move"&&r.frame===1&&!r.air;
 const toward=r.vx>=r.x?"d":"a";await key(toward,x=>Math.abs(x.vx-x.x)<39);await until(idle);
 const pre=r,pcm0=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>({...window.wankaiDraw})),hits=new Map(),roots=new Set(),trace=[];
 let fourth=false,jumped=false,launch=false,u=false,seen=false,dir=toward;
 await p.keyboard.down("j");
 for(let n=0;n<1100;n++){
  r=await run(7);
  if(!fourth&&r.phase==="naruto-yw-chain"&&r.frame>=200&&r.frame<220){fourth=true;await p.keyboard.up("j");}
  if(fourth&&!jumped&&idle()&&r.vair){jumped=true;dir=r.vx>=r.x?"d":"a";await p.keyboard.down(dir);await p.keyboard.down("k");}
  if(jumped&&!launch&&r.je==="launch"){launch=true;await p.keyboard.up("k");}
  if(launch&&!u&&r.air&&r.phase==="naruto-yw-jump"&&r.y<floor-45){u=true;await p.keyboard.down("u");}
  if(r.phase==="naruto-yw-air-u"){roots.add(r.frame);if(!seen){seen=true;await p.keyboard.up("u");await p.keyboard.up(dir);}}
  for(const h of r.contacts)if(h.tick>pre.tick&&h.attacker==="p1")hits.set(h.tick,h);
  if(r.vair||r.air)trace.push([r.frame,r.x,r.y,r.vx,r.vyPos,r.air,r.vair]);
  if(seen&&idle()&&r.vpose==="idle")break;
 }
 for(const k of ["j","u","k","a","d"])await p.keyboard.up(k);
 const h=[...hits.values()],pcm=await p.evaluate(n=>window.bleachSound.slice(n),pcm0),arts=await p.evaluate(()=>({...window.wankaiDraw})),data={h,roots:[...roots],trace,pre:[pre.vhp,pre.qi,pre.vqi],now:[r.vhp,r.qi,r.vqi],fourth,jumped,launch,u,seen,pcm,art:arts.oneAirU-art0.oneAirU,r};console.log(JSON.stringify(data));
 assert(fourth&&jumped&&launch&&u&&seen&&idle(),JSON.stringify(data));
 assert.deepEqual(h.map(v=>[v.frame,v.hitType,pre.vhp-v.hpAfter]),[[135,1,20],[157,1,40],[177,3,100],[208,6,160],[112,3,240],[116,3,320]]);
 assert(h[4].airborneVictim&&h[4].attackerInAir&&h[4].victimYBefore===floor-24.75&&h[5].airJFollow&&!h[5].airborneVictim&&h[5].victimYBefore===floor+0.75&&h[5].tick-h[4].tick===8&&[112,113,114,115,116].every(f=>roots.has(f)),JSON.stringify(data));
 assert(r.vhp===pre.vhp-320&&Math.abs(r.qi-pre.qi-54.4)<1e-7&&Math.abs(r.vqi-pre.vqi-25.6)<1e-7&&r.y===floor&&r.vyPos===floor&&arts.oneAirU>art0.oneAirU+6&&pcm.filter(x=>x[0]===9792&&!x[1]&&x[2]===11025).length===1&&pcm.some(x=>x[0]===3990),JSON.stringify(data));
}
