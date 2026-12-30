import assert from "node:assert/strict";
export async function proveIkkakuEnergyBurst(p,c,read,wait,{contactOnly=false}={}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 ready=w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.qi===300&&w.f.p2.fzqi===100,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),
 garra=r=>r.garra?.events?.some(x=>x.type==="garra-summon");
 async function close(){
  let w=await wait(ready,"full Qi and assist");
  if(w.f.p1.y!==570){const dir=w.f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(z=>z.f.p1.y===570&&Math.abs(z.f.p1.x-500)<180,"original roof descent");await p.keyboard.up(dir);w=await wait(ready,"ground rest");}
  const key=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(w.f.p2.x-w.f.p1.x)>33){await p.keyboard.down(key);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=30,"actual close");await p.keyboard.up(key);await wait(ready,"close rest");}
 }
 let w,t,h;
 if(!contactOnly){
 for(const guarding of [false,true]){
  await close();if(guarding){await p.keyboard.down("ArrowDown");await wait(z=>z.f.p2.active==="ikkaku-guard"&&z.f.p2.frame===838,"native guard");}
  const t=(await read()).f.tick;await p.keyboard.down("Numpad6");await wait(z=>garra(z.f)||z.f.p2.fzqi<1,"ordinary Garra O",4);await p.keyboard.up("Numpad6");if(guarding)await p.keyboard.up("ArrowDown");
  await wait(z=>z.f.garra?.hit?.kind==="hit"||z.f.p1.hp===950,"actual detached Garra");await wait(ready,"assist exit and restore");
  const h=await rows(t);assert(h.some(z=>z.garra?.events?.some(e=>e.type==="garra-summon"&&e.fzqiBefore===100&&e.fzqiAfter===0)));assert(!h.some(z=>z.p2.burst));
  console.log(JSON.stringify({assist:guarding?"guard":"stand",hit:h.some(z=>z.p1.hp===950),summon:h.some(garra)}));
 }
 await wait(z=>ready(z)&&!z.f.garra?.visible&&!z.f.garra?.child?.active,"previous assist fully removed");
 await close();w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>160,"remote action");await p.keyboard.up(away);await wait(ready,"away idle");
 await p.keyboard.down("Numpad1");await wait(z=>[153,154].includes(z.f.p2.frame),"true J");await p.keyboard.up("Numpad1");
 t=(await read()).f.tick;await p.keyboard.down("Numpad6");await p.clock.runFor(45);await p.keyboard.up("Numpad6");
 h=await rows(t);assert(h.some(z=>z.p2.assist)&&h.every(z=>!garra(z)&&!z.p2.burst&&z.p2.fzqi===100));
 console.log(JSON.stringify({ordinaryAttackODenied:true}));
 }
 await close();await wait(z=>z.f.p2.energy>=100,"full body energy");
 t=(await read()).f.tick;
 await p.keyboard.down("KeyJ");w=await wait(z=>z.f.p2.active==="candidate-hurt"&&z.f.p2.hp===960,"true original hurt");await p.keyboard.up("KeyJ");
 const cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad6"]').boundingBox();
 assert(box?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});
 await wait(z=>z.f.p2.burst?.hold>30,"trusted touch real hurt O");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(z=>z.f.p1.hp===950,"native burst hit");await wait(z=>ready(z)&&!z.f.p2.burst,"burst recovery");
 h=await rows(t);const holds=h.filter(z=>z.p2.burst?.hold>0),hit=h.flatMap(z=>z.contacts).find(q=>q.attacker==="p2"&&q.hitVO.power===50),
 formats=await p.evaluate(()=>chadObserved.formats),paint=await p.evaluate(()=>chadObserved.burstFx);
 assert.equal(holds.length,42);assert.equal(holds[0].p2.qi,200);assert.equal(holds[0].p2.fzqi,100);assert.equal(holds[0].p2.energy,0);assert.equal(hit.hpAfter,950);assert(hit.energyBurst&&h.some(z=>z.ikkakuGround.effects.some(e=>e.source===679)));
 assert(h.some(z=>z.p2.burst?.steel===1));assert(!h.some(garra));for(const n of [21572,31505])assert(formats.some(x=>x[0]===n));assert(paint>0);
 console.log(JSON.stringify({burst:holds.length,hit:[hit.sourceFrame,hit.hpAfter,hit.hitType],energy:holds[0].p2.energy,qi:holds[0].p2.qi,formats:formats.filter(x=>[21572,31505].includes(x[0])),paint}));
 if(contactOnly)return;
 await close();await wait(z=>ready(z)&&z.f.p2.energy>=50,"energy sufficient to isolate low Qi");
 // Real low Qi from three paid, truly interrupted original I openings.
 for(let i=0;i<3;i++){
  w=await wait(idle,"real idle");
  const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
  await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29,"actual P1 approach");await p.keyboard.up(dir);
  w=await wait(idle,"P1 stand");const before=w.f.p2.qi;
  await p.keyboard.down("KeyJ");w=await wait(q=>q.f.p1.active==="attack"&&q.f.p1.frame===130,"true Ichigo F130",4);await p.keyboard.up("KeyJ");
  const middle=w.f.world;await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"intervening callback",4);
  await p.keyboard.down("Numpad5");w=await wait(q=>q.f.p2.active==="candidate-hurt","real paid I interrupt",4);await p.keyboard.up("Numpad5");
  assert(Math.abs(w.f.p2.qi-(before-100+3.2))<1e-7);
 }
 const low=w.f.p2.qi;assert(low<100&&w.f.p2.active==="candidate-hurt"&&w.f.p2.energy>=50);
 t=w.f.tick;await p.keyboard.down("Numpad6");await p.clock.runFor(45);await p.keyboard.up("Numpad6");await wait(idle,"low Qi rejection completes");
 h=await rows(t);assert(h.some(z=>z.p2.assist&&z.p2.active==="candidate-hurt"));assert(!h.some(z=>z.p2.burst||garra(z)));
 console.log(JSON.stringify({hurtLowQi:low,denied:true}));
}
