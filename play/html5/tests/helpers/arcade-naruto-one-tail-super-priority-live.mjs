import assert from "node:assert/strict";
export async function trialOneTailSuperPriority(p,{read,run}){
 let r=await read();const rows=[];
 const idle=async()=>{for(let n=0;n<1000&&(r.phase!=="naruto-yw-move"||r.pose!=="idle"||r.vpose!=="idle");n++)r=await run(12);assert(r.phase==="naruto-yw-move"&&r.pose==="idle");};
 const charge=async q=>{
  await p.keyboard.down("s");await p.keyboard.down("u");
  for(let n=0;n<900&&r.qi<q;n++)r=await run(90);
  await p.keyboard.up("u");await p.keyboard.up("s");await idle();assert(r.qi>=q);
 };
 const direct=async(buttons,expected,cost,start,walking=false)=>{
  await charge(start);assert.equal(Math.floor(r.qi/100),Math.floor(start/100),JSON.stringify(r));
  const dir=r.vx>r.x?"a":"d";
  if(walking){await p.keyboard.down(dir);for(let n=0;n<100&&r.pose!=="walk";n++)r=await run(8);assert.equal(r.pose,"walk");}
  else await idle();
  const before={frame:r.frame,pose:r.pose,tick:r.tick,qi:r.qi};
  for(const b of buttons)await p.keyboard.down(b);
  let entry=null;
  for(let n=0;n<7;n++){r=await run(5);if(r.phase===expected){entry=r;break;}assert.equal(r.phase,"naruto-yw-move",JSON.stringify(r));}
  if(walking)await p.keyboard.up(dir);for(const b of buttons.toReversed())await p.keyboard.up(b);
  assert(entry&&entry.tick-before.tick<=2&&Math.abs(entry.qi-(before.qi-cost))<1e-7,JSON.stringify({before,entry,expected,cost}));
  rows.push({buttons,from:before,entered:{frame:entry.frame,phase:entry.phase,tick:entry.tick,qi:entry.qi}});
  await idle();
 };
 await direct(["s","w","i"],"naruto-yw-wi",100,100);
 await direct(["s","w","k","i"],"naruto-yw-si",300,300);
 await direct(["s","w","i"],"naruto-yw-wi",100,300,true);
 await direct(["k","i"],"naruto-yw-i",100,200);
 console.log(JSON.stringify({oneTailSuperPriority:rows}));
}
