import assert from "node:assert/strict";
export async function trialBleachNativeJump(p,rival){
 const read=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p2,b=g.p1;return {reason:g.reason,phase:window.bvnStockArcadeEvidence.phase,tick:g.tick,a:{active:a.active,frame:a.frame,x:a.x,y:a.y,air:a.inAir,hp:a.hp,qi:a.qi,energy:a.energy,child:a.child,jump:a.nativeJump,event:a.move?.evidence?.event},b:{x:b.x,y:b.y,air:b.inAir,hp:b.hp,qi:b.qi},decisions:g.decisions,fx:g.jumpFx};});
 const start=await read(),floor=start.a.y,F={uryuu:[48,53,58,68],chad:[52,57,62,72],ichigo_zero:[48,53,58,68]}[rival],audio=await p.evaluate(()=>window.bleachSound.length),roots=new Set(),events=new Map(),children=new Set();let min=floor,r=start,land=false;
 await p.evaluate(()=>window.cpuNativeJump=true);await p.keyboard.down("a");await p.keyboard.down("k");await p.clock.runFor(100);await p.keyboard.up("k");await p.keyboard.up("a");
 for(let n=0;n<700;n++){
  await p.clock.runFor(8);r=await read();assert.equal(r.phase,"bleach-first-active",JSON.stringify(r));
  if(r.a.active==="native-jump"){
   roots.add(r.a.frame);children.add(r.a.child);min=Math.min(min,r.a.y);if(r.a.event)events.set(r.tick,[r.a.event,r.a.frame,r.a.jump.jumpTimes,r.a.jump.vecY]);
   if(r.a.event==="launch")await p.evaluate(()=>window.cpuNativeJump=false);
   if(r.a.event==="land"||r.a.jump?.phase==="landing")land=true;
  }
  if(land&&r.a.active==="move"&&r.a.frame===1)break;
 }
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n),audio),art=await p.evaluate(()=>window.nativeJumpDraw),data={r,min,floor,art,roots:[...roots],events:[...events.values()],children:[...children],pcm};console.log(JSON.stringify(data));
 assert(art>15&&r.decisions.some(d=>d.action==="jump"&&d.jumpDraw?.threshold===2&&d.deltaY>50)&&land&&min<floor-90&&r.a.y===floor&&r.a.x!==start.a.x&&r.a.hp===start.a.hp&&r.b.hp===start.b.hp&&r.a.qi===start.a.qi&&F.slice(0,3).every(x=>roots.has(x))&&(roots.has(F[3])||roots.has(F[3]+1))&&children.size>2&&[...events.values()].some(x=>x[0]==="launch"&&x[3]===-15)&&pcm.some(x=>x[0]===8064)&&pcm.some(x=>x[0]===3990),JSON.stringify(data));
}
