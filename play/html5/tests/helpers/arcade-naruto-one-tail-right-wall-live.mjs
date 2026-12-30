import assert from "node:assert/strict";
export async function trialOneTailRightWall(p,{read,run}){
 let r=await read();const world=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground;return {x:g.p1.x,renderX:g.p1.renderX,raw:g.p1.vecX,tick:g.tick,frame:g.p1.frame,wall:g.p1.isTouchSide,cross:g.p1.isCross,phase:g.p1.active,energy:g.p1.energy,vx:g.p2.x,camera:g.camera};});
 assert(r.vx>r.x);await p.keyboard.down("d");for(let n=0;n<500&&r.vx-r.x>82;n++)r=await run(9);await p.keyboard.up("d");r=await run(35);
 await p.keyboard.down("d");await p.keyboard.down("l");let seen=false;for(let n=0;n<180;n++){r=await run(7);if(r.phase==="naruto-yw-dash"&&!seen){seen=true;await p.keyboard.up("l");await p.keyboard.up("d");}if(seen&&r.phase==="naruto-yw-move")break;}assert(seen&&r.x>r.vx);
 const limits=(w,raw)=>({min:raw!==0&&w.camera.zoom===1?Math.max(10,w.camera.targetRect.x/w.camera.zoom+10):10,max:raw!==0&&w.camera.zoom===1?Math.min(2037,w.camera.targetRect.x/w.camera.zoom+w.camera.targetRect.width):2037});
 await p.keyboard.down("d");let current,stable=false;for(let n=0;n<850;n++){r=await run(10);current=await world();const b=limits(current,current.raw);if(current.wall&&current.raw>0&&current.renderX>=b.max){stable=true;break;}}
 assert(stable,JSON.stringify(current));const atWall=current,rows=[];let crossed=false,entered=false,clamped=false;await p.keyboard.down("l");
 for(let n=0;n<180;n++){r=await run(7);const q=await world();
  if(q.phase==="naruto-yw-dash"&&!entered){entered=true;await p.keyboard.up("l");await p.keyboard.up("d");}
  if(entered&&current.phase==="naruto-yw-dash"&&q.tick===current.tick+1){const {min,max}=limits(q,current.raw),x=Math.min(max,Math.max(min,current.x)),expected=x+current.raw*.5;
   assert(Math.abs(q.renderX-expected)<1e-7,JSON.stringify({q,current,expected,min,max}));
   if(q.cross){assert.equal(q.renderX,q.x);crossed||=q.wall&&q.raw===25;clamped||=q.wall&&current.x>max&&q.renderX>max;}
   rows.push({frame:q.frame,raw:q.raw,x:q.x,renderX:q.renderX,min,max,clampedX:x,wall:q.wall,cross:q.cross});
  }
  if(q.tick>current.tick)current=q;
  if(entered&&q.phase==="naruto-yw-move")break;
 }
 console.log(JSON.stringify({atWall,clamped,crossed,rows,end:current}));assert(entered&&clamped&&crossed&&rows.some(z=>z.frame===46)&&current.phase==="naruto-yw-move"&&Math.abs(current.energy-(atWall.energy-20))<1e-7);
 // Recovery F784 is still an action20 source with grants even after
 // isDefensing clears, until its one-frame callback to idle.
 const grants=[];
 for(const [button,action] of [["j","naruto-yw-down-j"],["u","naruto-yw-down-u"],["i","naruto-yw-si"]]){
  if(button==="i"){
   const k=r.vx>r.x?"a":"d";await p.keyboard.down(k);for(let n=0;n<300&&Math.abs(r.vx-r.x)<180;n++)r=await run(8);await p.keyboard.up(k);
   await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<900&&r.qi<300;n++)r=await run(120);await p.keyboard.up("s");await p.keyboard.up("u");
   for(let n=0;n<300&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");n++)r=await run(9);assert.equal(r.qi,300);
  }
  await p.keyboard.down("s");for(let n=0;n<120&&!(r.phase==="naruto-yw-guard"&&r.frame===780);n++)r=await run(7);assert(r.guard);await p.keyboard.up("s");
  for(let n=0;n<90&&!(r.phase==="naruto-yw-guard"&&r.frame===784);n++)r=await run(5);
  assert(r.phase==="naruto-yw-guard"&&r.pose==="guard-recovery"&&r.frame===784&&r.actionState===20);
  const q=r.qi,t=r.tick;await p.keyboard.down("s");await p.keyboard.down(button);let entry=null;
  for(let n=0;n<15;n++){r=await run(5);if(r.phase===action){entry=r.frame;break;}assert(r.phase==="naruto-yw-guard"&&r.frame===784);}
  await p.keyboard.up(button);await p.keyboard.up("s");assert(entry!==null&&r.tick-t<=2&&!r.guard);if(button==="i")assert.equal(r.qi,q-300);
  grants.push({button,from:784,entered:entry,ticks:r.tick-t,qi:[q,r.qi]});for(let n=0;n<1000&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");n++)r=await run(12);assert(r.phase==="naruto-yw-move");
 }
 console.log(JSON.stringify({guardRecoveryGrants:grants}));

}
