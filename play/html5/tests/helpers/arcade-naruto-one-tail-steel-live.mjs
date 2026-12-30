import assert from "node:assert/strict";
export async function trialOneTailSteel(p,{read,run},which){
 let r=await read();const cost=which==="si"?300:100;
 const pulse=async(key,condition,limit=450)=>{await p.keyboard.down(key);for(let i=0;i<limit&&!condition(r);i++)r=await run(7);await p.keyboard.up(key);assert(condition(r),JSON.stringify({key,frame:r.frame,hp:r.hp,energy:r.energy,x:r.x,vx:r.vx}));};
 const idle=async()=>{for(let i=0;i<480&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(11);assert(r.phase==="naruto-yw-move"&&r.vpose==="idle");};
 if(which!=="guard"){
  await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<1200&&r.qi<cost;n++)r=await run(110);await p.keyboard.up("u");await p.keyboard.up("s");await idle();
 }
 await pulse(r.vx>r.x?"d":"a",a=>Math.abs(a.x-a.vx)<40);r=await run(20);
 const hp=r.hp,tick=r.tick,audio=await p.evaluate(()=>window.bleachSound.length);await p.evaluate(()=>window.oneSteelCpu=true);
 if(which!=="i")await p.keyboard.down(which==="wi"?"w":"s");await p.keyboard.down("i");let cast=false,h=null,frames=new Set();
 for(let i=0;i<800;i++){r=await run(7);if(r.phase==="naruto-yw-"+which){if(!cast){cast=true;await p.keyboard.up("i");if(which!=="i")await p.keyboard.up(which==="wi"?"w":"s");}frames.add(r.frame);}
 h??=r.contacts.find(x=>x.tick>tick&&x.kind==="steel"&&x.attacker==="p2");if(h)await p.evaluate(()=>window.oneSteelCpu=false);
 if(cast&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(x=>x[0]),audio);
 console.log(JSON.stringify({which,h,frames:[...frames],hp,now:r.hp,pcm,r:{phase:r.phase,frame:r.frame}}));
 assert(cast&&h&&h.frame===165&&r.hp===hp-(which==="si"?6:13)&&Math.abs(h.energyBefore-h.energyAfter-(which==="si"?4:8))<1e-8&&Math.abs(h.qiAfter-h.qiBefore-1.6)<1e-8&&r.phase==="naruto-yw-move"&&r.frame===1&&h.actionFrame>=(which==="i"?523:which==="wi"?610:707)&&h.actionFrame<(which==="i"?528:which==="wi"?630:747));
}
