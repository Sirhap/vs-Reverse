import assert from "node:assert/strict";
export async function proveIkkakuAirDash(p,c,read,wait){
 const K="Numpad2",L="Numpad3";
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const reach=f=>wait(w=>w.f.p2.frame===f,"F"+f);
 const cdp=await c.newCDPSession(p);
 for(const face of [-1,1]){
  await wait(ready,"rest");
  let w=(await read()).f;
  if(w.p2.y!==570||w.p2.x<350||w.p2.x>700){
   const key=w.p2.x<500?"ArrowRight":"ArrowLeft";await press(key);await wait(s=>s.f.p2.x>=465&&s.f.p2.x<=535&&s.f.p2.y===570,"center");await release(key);await wait(ready,"center rest");
  }
  const toward=face===-1?"ArrowLeft":"ArrowRight",opposite=face===-1?"ArrowRight":"ArrowLeft";
  await press(toward);await wait(s=>s.f.p2.pose==="walk"&&s.f.p2.facing===face,"direction");await release(toward);await wait(ready,"direction rest");
  const ground0=(await read()).f.tick;
  await press(L);await p.clock.runFor(100);await release(L);
  assert((await rows(ground0)).every(r=>r.p2.active!=="dash"),"floor does not borrow air-only entry");
  await press(K);await wait(s=>s.f.p2.pose==="jump"&&s.f.p2.y<535,"one real jump");await release(K);
  const t=(await read()).f.tick,initial=(await read()).f.p2.energy,a0=await p.evaluate(()=>chadObserved.formats.length);
  await press(opposite);
  if(face===1){
   const box=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(box);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height/2}]});
   await wait(s=>s.f.p2.active==="dash"&&s.f.p2.frame>=27&&s.f.p2.frame<=28,"touch air dash");
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }else{
   await press(L);await wait(s=>s.f.p2.active==="dash"&&s.f.p2.frame>=27&&s.f.p2.frame<=28,"key air dash");await release(L);
  }
  await release(opposite);await reach(38);await reach(65);
  const refuse=(await read()).f.tick;await press(L);await p.clock.runFor(80);await release(L);await wait(ready,"recovered");
  const h=await rows(t),launch=h.find(r=>r.p2.frame===28&&Math.abs(r.p2.vecX)===27.5),stop=h.find(r=>r.p2.frame===38),fx=h.flatMap(r=>r.ikkakuGround.dashDust),shadow=h.flatMap(r=>r.ikkakuGround.dashShadows);
  const media=await p.evaluate(i=>chadObserved.formats.slice(i),a0);
  console.log(JSON.stringify({face,launch:launch?.p2,stop:stop?.p2,fx:fx.length,shadow:shadow.length,media}));
  assert(launch&&stop);assert.equal(launch.p2.facing,face);assert.equal(launch.p2.energy,initial-30);assert.equal(launch.p2.vecX,27.5*face);assert.deepEqual([launch.p2.ikkakuDash.cross,launch.p2.ikkakuDash.hittable,launch.p2.ikkakuDash.gravity,launch.p2.ikkakuDash.jumps],[true,false,false,0]);assert.deepEqual([stop.p2.ikkakuDash.cross,stop.p2.ikkakuDash.hittable],[false,true]);assert(fx.length>0&&fx.every(x=>x.source===365));assert(shadow.length>0);assert.equal(media.filter(x=>x.join()==="17952,22050,1").length,1);
  assert((await rows(refuse)).every(r=>r.p2.active!=="dash"),"spent last jump, another air dash refused");
 }
}
