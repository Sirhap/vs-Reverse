import assert from "node:assert/strict";
export async function trialOneTailSteel(p,{read,run},which){
 let r=await read();const cost=which==="si"?300:100;
 const pulse=async(key,condition,limit=450)=>{await p.keyboard.down(key);for(let i=0;i<limit&&!condition(r);i++)r=await run(7);await p.keyboard.up(key);assert(condition(r),JSON.stringify({key,frame:r.frame,hp:r.hp,energy:r.energy,x:r.x,vx:r.vx}));};
 const idle=async()=>{for(let i=0;i<480&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(11);assert(r.phase==="naruto-yw-move"&&r.vpose==="idle");};
 if(which!=="guard"){
  await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<1200&&r.qi<cost;n++)r=await run(110);await p.keyboard.up("u");await p.keyboard.up("s");await idle();
 }
 await pulse(r.vx>r.x?"d":"a",a=>Math.abs(a.x-a.vx)<40);r=await run(20);
 if(which==="guard"||which==="overload"){
  // Six authentic back-and-forth dashes drain energy (source admits one
  // overdraw). Stop after the real value reaches zero, not a gauge setter.
  const ds=[];
  for(let i=0;i<7&&(r.energy>=4||which==="overload"&&i<6);i++){
   const key=r.vx>r.x?"d":"a";await p.keyboard.down(key);await p.keyboard.down("l");let seen=false;
   for(let n=0;n<150;n++){r=await run(7);if(r.phase==="naruto-yw-dash"&&!seen){seen=true;await p.keyboard.up(key);await p.keyboard.up("l");}if(seen&&r.phase==="naruto-yw-move")break;}
   assert(seen&&r.phase==="naruto-yw-move");ds.push(r.energy);
  }
  // Stay near after an odd crossing by allowing the original CPU to pursue
  // on its deterministic movement roll, not by altering physical position.
  const direction=r.vx>r.x?"d":"a";await p.keyboard.down(direction);r=await run(17);await p.keyboard.up(direction);
  if(which==="overload"){
   // Stop nearer the opponent before starting I; original small stamina
   // refill cannot clear the >30 overload threshold by itself.
   await pulse(r.vx>r.x?"d":"a",a=>Math.abs(a.x-a.vx)<42,180);r=await run(15);
   const hp=r.hp,tick=r.tick;const over=await p.evaluate(()=>window.bvnStockBleachFirstIntro.ground.p1.energyOverLoad);assert(over);
   await p.evaluate(()=>window.oneSteelCpu=true);await p.keyboard.down("i");let cast=false,h=null,frames=new Set();for(let n=0;n<750;n++){
    r=await run(7);if(r.phase==="naruto-yw-i"&&!cast){cast=true;await p.keyboard.up("i");}
    h??=r.contacts.find(z=>z.tick>tick&&z.attacker==="p2"&&z.kind==="hit");
    if(h){await p.evaluate(()=>window.oneSteelCpu=false);if(r.phase==="naruto-yw-hurt")frames.add(r.frame);if(r.phase==="naruto-yw-move")break;}
   }
   assert(cast&&h&&r.hp===hp-20&&frames.has(808)&&r.frame===1&&!r.steel,JSON.stringify({hp,h,ds,frames:[...frames],now:r.hp,pose:r.phase}));console.log(JSON.stringify({overload:h,dashes:ds,hurt:[...frames],hp,now:r.hp}));return;
  }
  await p.evaluate(()=>window.oneGuardPull=true);const hp=r.hp,tick=r.tick;await p.keyboard.down("s");let hit=null;
  for(let i=0;i<450;i++){r=await run(8);hit??=r.contacts.find(h=>h.tick>tick&&h.kind==="break");if(hit){await p.evaluate(()=>window.oneGuardPull=false);await p.keyboard.up("s");break;}}
  await p.keyboard.up("s");assert(hit,JSON.stringify({ds,r}));let priorHp=hp;
  // The CPU can legally land a normal block before the stamina break.
  // Reconcile every real guard contact, not only the final HP sample.
  const prior=r.contacts.filter(h=>h.tick>tick&&h.tick<hit.tick&&h.attacker==="p2"&&h.target==="p1");
  for(const h of prior){assert(h.kind==="block"&&h.frame===165&&h.sourceAction==="naruto-one-tail-guard"&&h.hitVO.power===20&&h.hpBefore===priorHp&&h.chip===1&&h.extraChip===0&&h.hpAfter===priorHp-1&&Math.abs(h.energyBefore-h.energyAfter-4)<1e-8,JSON.stringify(h));priorHp=h.hpAfter;}
  assert.deepEqual(ds,[80,60,40,20,0]);assert(hit.frame===165&&hit.sourceAction==="naruto-one-tail-guard"&&hit.hitVO.power===20&&hit.hpBefore===priorHp&&hit.hpAfter===priorHp-3&&hit.chip===1&&hit.extraChip===2&&hit.energyBefore<4&&hit.energyBefore>=0&&hit.energyAfter===0&&hit.holdAnimation===42&&r.hp===hit.hpAfter&&r.phase==="naruto-yw-hurt",JSON.stringify({ds,prior,hit,r:{energy:r.energy,phase:r.phase,x:r.x,vx:r.vx}}));let recovery=new Set();for(let i=0;i<600&&r.phase!=="naruto-yw-move";i++){r=await run(8);recovery.add(r.frame);}assert(recovery.has(808)&&r.frame===1);console.log(JSON.stringify({prior,guardBreak:hit,dashes:ds,recovery:[...recovery]}));return;
 }
 if(which==="air"){await pulse("k",a=>a.air&&a.y<a.vyPos-2,90);}
 const hp=r.hp,tick=r.tick,audio=await p.evaluate(()=>window.bleachSound.length);await p.evaluate(()=>window.oneSteelCpu=true);
 if(which!=="i"&&which!=="air")await p.keyboard.down(which==="wi"?"w":"s");await p.keyboard.down("i");let cast=false,h=null,frames=new Set();
 for(let i=0;i<800;i++){r=await run(7);if(r.phase==="naruto-yw-"+(which==="air"?"air-i":which)){if(!cast){cast=true;await p.keyboard.up("i");if(which!=="i"&&which!=="air")await p.keyboard.up(which==="wi"?"w":"s");}frames.add(r.frame);}
 h??=r.contacts.find(x=>x.tick>tick&&x.kind==="steel"&&x.attacker==="p2");if(h)await p.evaluate(()=>window.oneSteelCpu=false);
 if(cast&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(x=>x[0]),audio);
 console.log(JSON.stringify({which,h,frames:[...frames],hp,now:r.hp,pcm,r:{phase:r.phase,frame:r.frame}}));
 assert(cast&&h&&h.frame===165&&r.hp===hp-(which==="si"?6:13)&&Math.abs(h.energyBefore-h.energyAfter-(which==="si"?4:8))<1e-8&&Math.abs(h.qiAfter-h.qiBefore-1.6)<1e-8&&r.phase==="naruto-yw-move"&&r.frame===1&&h.actionFrame>=(which==="i"?523:which==="wi"||which==="air"?610:707)&&h.actionFrame<(which==="i"?528:which==="wi"||which==="air"?630:747));
}
