import assert from "node:assert/strict";
export async function trialOneTailAirHurt(p,{read,run}){
 let r=await read(),floor=r.y;
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 const toward=r.vx>=r.x?"d":"a",away=toward==="d"?"a":"d";
 await p.keyboard.down(toward);for(let n=0;n<170&&Math.abs(r.vx-r.x)>35;n++)r=await run(8);await p.keyboard.up(toward);
 await p.keyboard.down(away);r=await run(17);await p.keyboard.up(away);
 const hp=r.hp,qi=r.qi,vqi=r.vqi,vhp=r.vhp,tick=r.tick,snd=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>window.wankaiDraw.oneHurt),roots=new Set(),jroots=new Set(),hits=new Map(),y=[];
 let jump=false,j=false,enemy=false;await p.evaluate(()=>window.oneAirHurtCpu=true);await p.keyboard.down("k");
 for(let n=0;n<700;n++){
  r=await run(8);if(!jump&&r.je==="launch"){jump=true;await p.keyboard.up("k");}
  if(jump&&!j&&r.air&&r.y<floor-30&&r.phase==="naruto-yw-jump"){j=true;await p.keyboard.down("j");}
  if(r.phase==="naruto-yw-air-j"){jroots.add(r.frame);await p.keyboard.up("j");}
  enemy||=r.vpose==="j1";
  for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p2")hits.set(h.tick,h);if(hits.size)await p.evaluate(()=>window.oneAirHurtCpu=false);
  if(r.phase==="naruto-yw-hurt"){roots.add(r.frame);y.push(r.y);}
  if(hits.size&&r.phase==="naruto-yw-move"&&r.allow&&r.vpose==="idle")break;
 }
 await p.keyboard.up("k");await p.keyboard.up("j");await p.evaluate(()=>window.oneAirHurtCpu=false);
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n),snd),art=(await p.evaluate(()=>window.wankaiDraw.oneHurt))-art0,h=[...hits.values()],data={r,h,hp,qi,vqi,vhp,roots:[...roots],jroots:[...jroots],enemy,y,pcm,art};console.log(JSON.stringify(data));
 assert(enemy&&h.length===1&&h[0].sourceAction==="naruto-one-tail-air-hurt"&&h[0].frame===165&&h[0].interruptedFrame===94&&h[0].hitType===2&&Math.abs(h[0].hurtVelocity.x)===2&&h[0].hurtVelocity.y===-3&&h[0].victimYBefore<floor&&h[0].hitRect.width>0&&h[0].hitRect.height>0&&r.hp===hp-20&&r.vhp===vhp&&Math.abs(r.qi-qi-1.6)<1e-7&&Math.abs(r.vqi-vqi-3.4)<1e-7&&roots.has(801)&&roots.has(808)&&y.some(v=>v<floor)&&r.phase==="naruto-yw-move"&&r.frame===1&&r.y===floor&&r.allow&&art>8&&pcm.filter(x=>x[0]===5286&&x[2]===44100).length===1,JSON.stringify(data));
}

export async function trialOneTailDashHurt(p,{read,run}){
 let r=await read(),floor=r.y;
 const until=async(fn,max=500)=>{for(let i=0;i<max&&!fn(r);i++)r=await run(7);assert(fn(r),JSON.stringify({frame:r.frame,phase:r.phase,x:r.x,y:r.y,vx:r.vx,energy:r.energy}));};
 const key=async(k,fn)=>{await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);};
 const idle=()=>r.phase==="naruto-yw-move"&&r.frame===1&&!r.air;
 assert(r.vx>r.x);await key("d",x=>x.vx-x.x<258);await until(idle);assert(r.vx-r.x>220);
 const pre=r,pcm0=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>({...window.wankaiDraw})),trace=[],roots=new Set(),hits=new Map(),ys=[];
 await key("k",x=>x.je==="launch");await until(x=>x.air&&x.y<floor-1&&x.physicalJumpTimes===1);
 await p.evaluate(()=>window.oneDashHurtCpu=true);
 await key("l",x=>x.phase==="naruto-yw-dash");let entered=r,enemy=false,firstIdleDenied=false;
 for(let i=0;i<700;i++){
  if(r.phase==="naruto-yw-dash")trace.push({frame:r.frame,x:r.x,y:r.y,vx:r.vx,vframe:r.vframe,vpose:r.vpose,allow:r.allow,vec:r.vec});
  r=await run(7);enemy||=r.vpose==="j1";
  for(const h of r.contacts)if(h.attacker==="p2"&&h.tick>pre.tick)hits.set(h.tick,h);
  if(hits.size){await p.evaluate(()=>window.oneDashHurtCpu=false);if(r.phase==="naruto-yw-hurt"){roots.add(r.frame);ys.push(r.y);}}
  if(hits.size&&idle()&&!r.allow)firstIdleDenied=true;
  if(idle()&&r.vpose==="idle"&&(hits.size?r.allow:i>150))break;
 }
 await p.evaluate(()=>window.oneDashHurtCpu=false);
 const h=[...hits.values()],pcm=await p.evaluate(n=>window.bleachSound.slice(n),pcm0),art=await p.evaluate(()=>({...window.wankaiDraw})),data={h,trace,roots:[...roots],ys,enemy,firstIdleDenied,hp:[pre.hp,r.hp],qi:[pre.qi,r.qi],vqi:[pre.vqi,r.vqi],vhp:[pre.vhp,r.vhp],energy:[pre.energy,entered.energy],pcm,art,art0,r};console.log(JSON.stringify(data));
 assert(entered.formDash.airborne&&entered.physicalJumpTimes===0&&entered.energy===pre.energy-30&&enemy&&h.length===1&&h[0].frame===165&&h[0].interruptedFrame>=46&&h[0].interruptedFrame<50&&h[0].hurtVelocity.y===-3&&r.hp===pre.hp-20&&Math.abs(r.qi-pre.qi-1.6)<1e-7&&Math.abs(r.vqi-pre.vqi-3.4)<1e-7&&r.vhp===pre.vhp&&roots.has(801)&&roots.has(808)&&ys.some(y=>y<floor)&&firstIdleDenied&&idle()&&r.allow&&art.oneHurt>art0.oneHurt+8&&pcm.filter(x=>x[0]===17952).length===1,JSON.stringify(data));
}
