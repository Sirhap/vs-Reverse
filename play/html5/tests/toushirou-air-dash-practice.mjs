import assert from "node:assert/strict";
export async function practiceAirDash({p,cdp,rows,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const K="Numpad2",L="Numpad3";
 for(const dir of [-1,1]){
  await wait(idle,"air L stand");
  let a=(await read()).f.p2;
  if(a.x<475||a.x>535){const toward=a.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(toward);await wait(w=>w.f.p2.x>=475&&w.f.p2.x<=535,"true center walk",4);await p.keyboard.up(toward);await wait(idle,"center stand");}
  const turn=dir===-1?"ArrowLeft":"ArrowRight",opposite=dir===-1?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(turn);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===dir,"face air L",4);await p.keyboard.up(turn);await wait(idle,"oriented stand");
  await p.keyboard.down(K);await wait(w=>w.f.p2.frame===58&&w.f.p2.toushirouJump?.jumpTimes===1,"native K launch",4);await p.keyboard.up(K);
  const early=(await read()).f.tick;
  await p.keyboard.down(L);await p.clock.runFor(23);await p.keyboard.up(L);
  assert(!(await rows(early)).some(w=>w.p2.active==="dash"),"pre-horizontal air grant refusals");
  await wait(w=>w.f.p2.toushirouJump?.jumpGranted&&w.f.p2.toushirouJump.inAir,"native horizontal air grant",4);
  const t=(await read()).f.tick,energy=(await read()).f.p2.energy;
  const m0=await p.evaluate(()=>({a:toushirouObserved.dashActor,s:toushirouObserved.dashShadow,f:toushirouObserved.dashAir,n:toushirouObserved.formats.length}));
  await p.keyboard.down(opposite);
  if(dir===1){const box=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(box);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:6,x:box.x+box.width/2,y:box.y+box.height/2}]});}
  else await p.keyboard.down(L);
  await wait(w=>w.f.p2.active==="dash"&&[36,37].includes(w.f.p2.frame),"real native air L",4);
  if(dir===1)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up(L);
  await p.keyboard.up(opposite);
  await wait(w=>w.f.p2.frame===45&&w.f.p2.toushirouDash?.phase==="brake","native F45 brake",4);
  await wait(w=>w.f.p2.frame===68&&w.f.p2.toushirouJump?.jumpTimes===0,"native F48 to fall",4);
  const refuse=(await read()).f.tick;await p.keyboard.down(L);await p.clock.runFor(55);await p.keyboard.up(L);
  await wait(idle,"air dash native land");
  const h=await rows(t),launch=h.find(w=>w.p2.frame===37&&Math.abs(w.p2.vecX)===24),stop=h.find(w=>w.p2.frame===45);
  const media=await p.evaluate(m=>({actor:toushirouObserved.dashActor-m.a,shadow:toushirouObserved.dashShadow-m.s,air:toushirouObserved.dashAir-m.f,sounds:toushirouObserved.formats.slice(m.n)}),m0);
  const fx=h.flatMap(w=>w.toushirouHeavy?.airDash?.effects??[]),shadows=h.flatMap(w=>w.toushirouHeavy?.airDash?.shadow??[]);
  console.log(JSON.stringify({dir,launch:launch?.p2,stop:stop?.p2,media,fx:fx.length,shadows:shadows.length}));
  assert(launch&&stop);assert.equal(launch.p2.facing,dir);assert.equal(launch.p2.energy,energy-30);assert.deepEqual([launch.p2.toushirouDash.raw,launch.p2.toushirouDash.damping,launch.p2.toushirouDash.cross,launch.p2.toushirouDash.gravity,launch.p2.toushirouHittable,launch.p2.toushirouJump.jumpTimes],[dir*24,0,true,false,false,0]);
  assert.deepEqual([stop.p2.toushirouDash.damping,stop.p2.toushirouDash.cross,stop.p2.toushirouHittable],[12,false,true]);assert(fx.length>0&&fx.every(e=>e.source===365));assert(shadows.some(e=>e.rgbOffset?.join()==="0,100,255"));
  assert(media.actor>0&&media.shadow>0&&media.air>0);assert.equal(media.sounds.filter(x=>x.join()==="17952,22050,1").length,1);
  assert((await rows(refuse)).every(w=>w.p2.active!=="dash"));assert(h.every(w=>w.p1.hp===1000&&w.p2.hp===1000&&!w.contacts.length));
 }
}
