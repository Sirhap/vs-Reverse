import assert from "node:assert/strict";
export async function trialOneTailDashWall(p,{read,run}){
 let r=await read();const world=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground;return {x:g.p1.x,renderX:g.p1.renderX,y:g.p1.y,raw:g.p1.vecX,frame:g.p1.frame,tick:g.tick,wall:g.p1.isTouchSide,camera:g.camera,phase:g.p1.active,energy:g.p1.energy,vx:g.p2.x,vhp:g.p2.hp,cross:g.p1.isCross,fzqi:g.p1.fzqi,kon:g.oneKon?.kon,buff:g.oneKon?.buff};});
 const all=[];
 for(const direction of [-1,1]){
  const key=direction<0?"a":"d";await p.keyboard.down(key);
  let stable=false;for(let n=0;n<850;n++){r=await run(12);const w=await world();if(w.wall&&(w.camera.zoom===1||w.x<23||w.x>2024)){stable=true;break;}}
  assert(stable);let previous=await world(),seen=false,clamped=false,rows=[];const atWall=previous;
  const start=previous.energy;await p.keyboard.down("l");
  for(let n=0;n<180;n++){r=await run(7);const q=await world();
   if(q.phase==="naruto-yw-dash"&&!seen){seen=true;await p.keyboard.up("l");await p.keyboard.up(key);}
   if(seen&&previous.phase==="naruto-yw-dash"&&q.tick===previous.tick+1){
    const {zoom,targetRect}=q.camera,min=previous.raw!==0&&zoom===1?Math.max(10,targetRect.x/zoom+10):10,max=previous.raw!==0&&zoom===1?Math.min(2037,targetRect.x/zoom+targetRect.width):2037;
    const x=Math.min(max,Math.max(min,previous.x)),expected=x+previous.raw*.5;
    assert(Math.abs(q.renderX-expected)<1e-7,JSON.stringify({direction,q,previous,expected,min,max}));if(q.cross)assert.equal(q.x,q.renderX);if(q.wall&&x!==previous.x&&q.renderX!==x)clamped=true;
    rows.push({frame:q.frame,raw:q.raw,x:q.x,renderX:q.renderX,min,max,wall:q.wall,clampedX:x,cross:q.cross});
   }
   if(q.tick>previous.tick)previous=q;
   if(seen&&q.phase==="naruto-yw-move")break;
  }
  console.log(JSON.stringify({wallDirection:direction,startX:atWall.x,startCamera:atWall.camera,seen,clamped,rows,phase:r.phase,energy:[start,r.energy]}));assert(seen&&rows.some(x=>x.wall&&x.cross&&Math.abs(x.raw)===25)&&rows.some(x=>x.frame===46)&&r.phase==="naruto-yw-move"&&Math.abs(r.energy-(start-20))<1e-7);all.push({direction,rows:rows.filter(x=>x.wall).slice(0,6),end:r.x});
 }
 // The same source input is separately allowed from ordinary standing.
 // At an original remote gap no Kon marker intersects the real defender.
 const away=r.vx>r.x?"a":"d";await p.keyboard.down(away);for(let i=0;i<450&&Math.abs(r.vx-r.x)<175;i++)r=await run(10);await p.keyboard.up(away);r=await run(30);const forward=r.vx>r.x?"d":"a";await p.keyboard.down(forward);r=await run(19);await p.keyboard.up(forward);r=await run(32);
 const pre=await world();assert(pre.fzqi===100&&Math.abs(pre.x-pre.vx)>150&&r.pose==="idle");await p.keyboard.down("o");let summoned=false,finished=false;for(let i=0;i<560;i++){
  r=await run(8);const w=await world();if(w.kon&&!summoned){summoned=true;await p.keyboard.up("o");assert(w.fzqi<1&&!r.guard);}
  if(w.kon?.frame===101){finished=true;assert(w.vhp===pre.vhp&&w.buff?.attackRate===1.3);break;}
 }
 await p.keyboard.up("o");assert(summoned&&finished);const remoteSummon={gap:Math.abs(pre.x-pre.vx),beforeHp:pre.vhp,afterHp:r.vhp,finished,summoned};console.log(JSON.stringify({wall:all,remoteSummon}));
 const walks=[];
 for(const kind of ["i","wi"]){
  await p.keyboard.down("s");await p.keyboard.down("u");for(let i=0;i<1200&&r.qi<100;i++)r=await run(120);await p.keyboard.up("u");await p.keyboard.up("s");for(let i=0;i<300&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(12);
  const k=r.vx>r.x?"d":"a";await p.keyboard.down(k);for(let i=0;i<100&&r.pose!=="walk";i++)r=await run(7);assert(r.pose==="walk");const q=r.qi,t=r.tick,frame=r.frame;assert(q>=100&&Math.abs(r.vec)===10);
  if(kind==="wi")await p.keyboard.down("w");await p.keyboard.down("i");let into=null;for(let i=0;i<50;i++){r=await run(6);if(r.phase==="naruto-yw-"+kind){into=r.frame;break;}assert(r.pose==="walk");}
  await p.keyboard.up(k);await p.keyboard.up("w");await p.keyboard.up("i");assert(into!==null&&r.tick-t<=3&&r.qi===q-100);walks.push({frame,kind,into,qi:[q,r.qi],ticks:r.tick-t});
  for(let i=0;i<1000&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(12);assert(r.phase==="naruto-yw-move");
 }
 console.log(JSON.stringify({walkingSpecials:walks}));
}
