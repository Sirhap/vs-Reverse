import assert from "node:assert/strict";
export async function trialFourTailJumpLive(p,{read,run}){
 let r=await read();const floor=r.y,x=r.x,hp=r.hp,targetHp=r.vhp,energy=r.energy,qi=r.qi,audio=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>window.wankaiDraw.jump),events=new Map(),roots=new Set(),children=new Set(),vel=new Set(),fx=new Set();
 await p.keyboard.down("a");await p.keyboard.down("k");let first=false,second=false,third=false,land=false,min=floor;
 for(let n=0;n<600;n++){
  r=await run(8);if(r.je)events.set(r.tick,[r.je,r.frame,r.jumpTimes,r.vy,r.y]);
  for(const e of r.jumpFx)if(e.seat===1)fx.add(e.key);
  if(r.phase==="naruto-sw-jump"){
   roots.add(r.frame);vel.add(r.vy);if(r.frame===55||r.frame===63)children.add(r.child);min=Math.min(min,r.y);
   if(!first&&r.je==="launch"){first=true;await p.keyboard.up("k");}
   if(first&&!second&&r.air&&r.jumpGrant&&r.jumpTimes===1){second=true;await p.keyboard.down("k");}
   if(second&&r.je==="air-launch")await p.keyboard.up("k");
   if(second&&!third&&r.air&&r.jumpGrant&&r.jumpTimes===0){third=true;await p.keyboard.down("k");}
   if(third&&r.jumpTimes===0&&r.jumpPhase==="descent")await p.keyboard.up("k");
   if(r.je==="land"){land=true;await p.keyboard.up("a");await p.keyboard.up("k");}
  }
  if(land&&r.phase==="naruto-sw-move"&&r.frame===1&&!r.air)break;
 }
 await p.keyboard.up("a");await p.keyboard.up("k");
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),audio),art=await p.evaluate(()=>window.wankaiDraw.jump),rows=[...events.values()],data={r,first,second,third,land,min,floor,x,roots:[...roots],children:[...children],events:rows,vel:[...vel],fx:[...fx],pcm,art,art0};
 assert(first&&second&&third&&land&&min<floor-220&&r.y===floor&&r.x<x&&r.frame===1&&r.jumpTimes===2&&r.sym===1858&&r.hp===hp&&r.vhp===targetHp&&r.qi===qi&&r.energy>=energy&&children.size===4&&roots.has(48)&&roots.has(55)&&roots.has(63)&&roots.has(79)&&vel.has(-15)&&rows.filter(e=>e[0]==="launch").length===1&&rows.filter(e=>e[0]==="air-launch").length===1&&fx.has("launch")&&fx.has("air")&&fx.has("land")&&pcm.filter(n=>n===8064).length===2&&pcm.filter(n=>n===3990).length===1&&art-art0>40,JSON.stringify(data));console.log(JSON.stringify(data));
}
