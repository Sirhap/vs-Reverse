// Drive only the public P2 controls. Positions and gauges come from the real training round.
import assert from "node:assert/strict";
export async function exerciseUryuuDash({p,c,read,wait}){
 const cdp=await c.newCDPSession(p),real=async()=>{const z=await p.locator('[data-key="Numpad3"]').boundingBox();assert(z);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:3,x:z.x+z.width/2,y:z.y+z.height/2}]});};
 const end=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const rows=[];
 for(const dir of ["ArrowLeft","ArrowRight"]){
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.energy>=150,"dash energy recovered");
  const before=(await read()).f,pcm=(await p.evaluate(()=>uryuuObserved.sounds)).length;
  await p.keyboard.down(dir);if(dir==="ArrowLeft")await p.keyboard.down("Numpad3");else await real();
  const launch=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===31,"original launch");
  if(dir==="ArrowLeft")await p.keyboard.up("Numpad3");else await end();await p.keyboard.up(dir);
  const sign=dir==="ArrowLeft"?-1:1;
  assert.equal(launch.f.p2.vecX,30*sign);assert.equal(launch.f.p2.energy,130);assert(launch.f.p2.dashCross&&launch.f.p2.dashInvulnerable);
  const brake=await wait(w=>w.f.p2.frame===38,"original brake");
  assert(brake.f.p2.active==="dash"&&!brake.f.p2.dashCross&&!brake.f.p2.dashInvulnerable);
  // The last callback cleared the bisha grant. Release before idle, so a later standing I cannot satisfy this check.
  await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.frame===41,"late I not granted");await p.keyboard.up("Numpad5");
  const idle=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"native dash idle");
  const trace=idle.rows.filter(r=>r.tick>before.tick);
  assert(!trace.some(r=>r.uryuuBishaClock));assert(trace.some(r=>r.uryuuDash?.shadow.paintOrder.length&&r.uryuuDash.dust.length));
  assert((await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm).some(s=>s.join()==="22050,1,17952"));
  assert(sign*(idle.f.p2.x-launch.f.p2.x)>0);
  rows.push([sign,launch.f.p2.x,idle.f.p2.x,launch.f.p2.energy]);
 }
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.energy>=150,"ready for actual dash I");
 const t=(await read()).f.tick;await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===33&&w.f.p2.active==="dash","owned motion");await p.keyboard.up("Numpad3");await p.keyboard.down("Numpad5");
 const cast=await wait(w=>w.f.uryuuBishaClock?.from==="瞬步","native dash to original bisha");await p.keyboard.up("Numpad5");assert.equal(cast.f.p2.qi,200);
 const done=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"normal bisha end");
 assert(done.rows.some(r=>r.tick>t&&r.uryuuDash?.shadow.events.some(e=>e.type==="shadow-stop")));
 assert(done.rows.some(r=>r.tick>t&&r.p2.frame===552&&r.uryuuBishaClock?.kind==="ground"));
 const obs=await p.evaluate(()=>uryuuObserved);
 assert(obs.bishaFace>0&&obs.bishaActor>0&&obs.dashActor>0&&obs.dashShadow>0);
 assert(obs.sounds.some(s=>s[2]===15346)&&obs.sounds.some(s=>s[2]===27078));
 console.log(JSON.stringify({dash:rows,cancel:cast.f.uryuuBishaClock,qi:cast.f.p2.qi,lateDenied:true,draw:[obs.dashActor,obs.dashShadow,obs.bishaActor,obs.bishaFace]}));
}
