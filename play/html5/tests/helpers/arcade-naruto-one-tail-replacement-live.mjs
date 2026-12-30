import assert from "node:assert/strict";
export async function trialOneTailReplacement(p,{read,run}){
 let r=await read();const native=()=>p.evaluate(()=>{const x=window.bvnStockBleachFirstIntro.ground;return {state:x.p1.narutoReplacement?{...x.p1.narutoReplacement}:null,hp:x.p1.hp,qi:x.p1.qi,energy:x.p1.energy,x:x.p1.x,y:x.p1.y,facing:x.p1.facing,frame:x.p1.frame,phase:x.p1.active,actor:x.p1.actorSymbol,vx:x.p2.x,vf:x.p2.frame,tick:x.tick,outer:x.p1.renderX,hit:x.p1.formHurtHistory?.length,allow:x.p1.isAllowBeHit};});
 const idle=async()=>{for(let i=0;i<400&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(10);assert(r.phase==="naruto-yw-move"&&r.vpose==="idle");};
 const hurt=async()=>{await p.keyboard.down(r.vx>r.x?"d":"a");let key=r.vx>r.x?"d":"a";for(let i=0;i<400&&Math.abs(r.vx-r.x)>37;i++)r=await run(9);await p.keyboard.up(key);r=await run(35);
 await p.evaluate(()=>window.oneReplacementCpu=true);for(let i=0;i<400&&r.phase!=="naruto-yw-hurt";i++)r=await run(8);await p.evaluate(()=>window.oneReplacementCpu=false);assert(r.phase==="naruto-yw-hurt");return native();};
 let a=await hurt();assert(a.qi<100);await p.keyboard.down("o");r=await run(100);await p.keyboard.up("o");assert(!(await native()).state&&r.qi===a.qi);await idle();
 await p.keyboard.down("s");await p.keyboard.down("u");for(let i=0;i<900&&r.qi<120;i++)r=await run(110);await p.keyboard.up("u");await p.keyboard.up("s");await idle();
 a=await hurt();assert(a.qi>=100&&a.hit>0&&a.energy>=50);const audio=await p.evaluate(()=>window.bleachSound.length),draw=await p.evaluate(()=>window.oneReplacementDraw??0);
 await p.keyboard.down("o");let first=null,last=null,seen=false,holds=new Set(),fx1=new Set(),fx2=new Set(),frozen=new Set(),released=false;
 for(let i=0;i<750;i++){r=await run(7);const d=await native(),s=d.state;
  if(s){if(!seen){seen=true;first=d;await p.keyboard.up("o");assert(d.actor===1302&&d.phase==="naruto-yw-move"&&d.frame===1&&d.qi===a.qi-100&&d.energy===Math.max(0,a.energy-100)&&Math.abs(d.x-s.x-s.deltaX)<.001&&s.rawX===250*a.facing);}
   if(s.hold){holds.add(s.hold);frozen.add([d.tick,d.vx,d.vf,d.hp].join(":"));if(s.firstAge!=null)fx1.add(s.firstAge);if(s.secondAge!=null)fx2.add(s.secondAge);}
   else released=true;last=d;
  }else if(seen)break;
 }
 await p.keyboard.up("o");const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(x=>x[0]),audio),art=await p.evaluate(n=>(window.oneReplacementDraw??0)-n,draw);
 console.log(JSON.stringify({a,first,last,frozen:[...frozen],holds:holds.size,fx1:fx1.size,fx2:fx2.size,pcm,art,r:{x:r.x,qi:r.qi,hp:r.hp,phase:r.phase}}));
 assert(seen&&released&&holds.size===61&&frozen.size===1&&fx1.size>=29&&fx2.size>=15&&pcm.filter(n=>n===8992).length===1&&art>20&&r.phase==="naruto-yw-move"&&r.hp===a.hp&&r.qi===a.qi-100&&!(await native()).state);
}
