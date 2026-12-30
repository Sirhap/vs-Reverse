import assert from "node:assert/strict";
export async function trialOneTailLandingJ(p,{read,run}){
 let r=await read(),floor=r.y;
 const until=async(fn,max=500)=>{for(let i=0;i<max&&!fn(r);i++)r=await run(7);assert(fn(r),JSON.stringify({frame:r.frame,phase:r.phase,x:r.x,y:r.y,vx:r.vx,grant:r.landingJGrant}));};
 const key=async(k,fn)=>{await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);};
 const idle=()=>r.phase==="naruto-yw-move"&&r.frame===1&&!r.air;
 const landReady=x=>x.phase==="naruto-yw-jump"&&x.jumpPhase==="landing"&&!x.air&&!x.landingJGrant;
 const reports=[];
 async function castLanding(pre,audio,mode,expectedDamage){
  const landing=r,hits=new Map(),seen=[];
  assert(landing.frame>=76&&landing.frame<81&&landing.landingController&&landing.actionState===(mode==="u"?11:14));
  await p.keyboard.down("j");let cast=false,prior=r,grant=null,entered=null;
  for(let n=0;n<330;n++){
   r=await run(7);
   if(landReady(r)||r.phase==="naruto-yw-jump"&&r.jumpPhase==="landing"){seen.push([r.frame,r.tick,r.landingJGrant]);if(r.landingJGrant)grant=r;}
   if(!cast&&r.phase==="naruto-yw-j"){cast=true;entered=[r.frame,r.tick];assert(grant&&prior.landingJGrant&&r.tick-grant.tick<=1&&r.frame>=132&&r.frame<=133);await p.keyboard.up("j");}
   if(!cast)assert(r.phase==="naruto-yw-jump"&&r.jumpPhase==="landing",JSON.stringify(r));
   for(const h of r.contacts)if(h.tick>pre.tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(cast&&idle()&&r.vpose==="idle")break;
   prior=r;
  }
  await p.keyboard.up("j");const pcm=await p.evaluate(n=>window.bleachSound.slice(n),audio),hs=[...hits.values()];
  const data={mode,landing:[landing.frame,landing.tick,landing.landingJGrant,landing.actionState,landing.y],window:seen,grant:grant&&[grant.frame,grant.tick],entered,cast,hs,pcm,qi:[pre.qi,r.qi],hp:[pre.vhp,r.vhp],final:[r.frame,r.y,r.phase]};console.log(JSON.stringify(data));
  assert(!landing.landingJGrant&&seen.some(x=>x[2]===false)&&grant&&cast&&r.vhp===pre.vhp-expectedDamage&&Math.abs(r.qi-pre.qi-expectedDamage*.17)<1e-7&&r.y===floor&&idle()&&pcm.some(x=>x[0]===8064&&x[2]===44100),JSON.stringify(data));
  if(expectedDamage)assert(hs.length===1&&hs[0].frame===135&&hs[0].hitType===1,mode);else assert.equal(hs.length,0,mode);
  reports.push(data);
 }
 const toward=r.vx>=r.x?"d":"a";await key(toward,x=>Math.abs(x.vx-x.x)<48);await until(idle);
 let pre=r,audio=await p.evaluate(()=>window.bleachSound.length);
 await key("k",x=>x.je==="launch");await until(landReady);
 await castLanding(pre,audio,"ordinary",20);
 // The original air U landing retains actionState11, but the same delayed
 // touchFloor setAttack is valid. Reach the high whiff by actual second K.
 const away=r.vx>=r.x?"a":"d";await key(away,x=>Math.abs(x.vx-x.x)>320);await until(idle);
 pre=r;audio=await p.evaluate(()=>window.bleachSound.length);
 await key("k",x=>x.je==="launch");await until(x=>x.air&&x.jumpGrant&&x.physicalJumpTimes===1&&x.vy>=0);
 await key("k",x=>x.je==="air-launch");await until(x=>x.air&&x.y<floor-190&&x.physicalJumpTimes===0&&x.vy>=0);
 await key("u",x=>x.phase==="naruto-yw-air-u");await until(landReady);
 assert(r.vhp===pre.vhp&&r.qi===pre.qi&&r.actionState===11);
 await castLanding(pre,audio,"u",0);
 assert.equal(reports.length,2);
}
