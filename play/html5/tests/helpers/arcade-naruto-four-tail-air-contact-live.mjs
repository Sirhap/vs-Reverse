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
