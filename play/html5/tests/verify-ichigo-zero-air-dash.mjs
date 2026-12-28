import assert from "node:assert/strict";
export async function verifyIchigoZeroAirDash({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,rowsSince=b=>p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),b);
 const observe=await p.evaluate(()=>{const m=rooftopObserved;m.zeroDashInk=0;m.zeroDashGhost=0;m.zeroDashAir=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===69&&i.height===1028)m.zeroDashAir++;if(this.canvas.id==="duel"&&i.width===78&&i.height===92){m.zeroDashInk++;if(this.globalAlpha<1)m.zeroDashGhost++;}return old.call(this,i,...a);};return m.formats.length;});
 const control=p.locator('[data-training-dash="p2"]');assert(await control.isVisible());assert.equal(await control.textContent(),"空冲");
 await wait(idle,"both recovered");
 const before=(await read()).f.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(120);await p.keyboard.up("Numpad3");assert(!(await rowsSince(before)).some(r=>r.p2.active==="dash"));
 for(const dir of ["ArrowRight","ArrowLeft"]){
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(dir==="ArrowRight"?1:-1)&&(dir==="ArrowRight"||w.f.p2.x<85),"actual facing and western wall");await p.keyboard.up(dir);await wait(idle,"new side");
  const start=(await read()).f.tick;
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<475&&w.f.p2.pose==="jump","real airborne height");await p.keyboard.up("Numpad2");
  const a=(await read()).f.p2,facing=a.facing,energy=a.energy,b=await control.boundingBox(),pt={id:7,x:b.x+b.width/2,y:b.y+b.height/2};
  const opposite=dir==="ArrowRight"?"ArrowLeft":"ArrowRight";await p.keyboard.down(opposite);
  if(dir==="ArrowRight")await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});else await p.keyboard.down("Numpad3");
  await wait(w=>w.f.p2.active==="dash","source airborne Numpad3");
  if(dir==="ArrowRight")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");await p.keyboard.up(opposite);
  await wait(w=>w.f.p2.zeroAirJump?.phase==="fall"&&w.f.p2.active==="move","native return from F43");
  await p.keyboard.down("Numpad3");await p.clock.runFor(70);await p.keyboard.up("Numpad3");await wait(idle,"native fall and landing");
  const rows=await rowsSince(start),launch=rows.find(r=>r.p2.frame===29),dash=rows.filter(r=>r.p2.active==="dash"),brake=dash.find(r=>r.p2.frame===38);
  assert(launch&&brake);assert.equal(launch.p2.vecX,facing*17.5);assert.equal(launch.p2.energy,energy-30);
  assert.equal(brake.p2.actionState,0);assert.equal(brake.p2.zeroAirDash.dampingX,8.75);
  assert(rows.some(r=>r.p2.frame===63&&r.p2.zeroAirJump?.jumpTimes===0));assert(dash.every(r=>r.p2.facing===facing&&r.p2.y===launch.p2.y&&!r.p2.zeroAirDash.isApplyG));assert.equal(rows.filter((r,i)=>r.p2.active==="dash"&&rows[i-1]?.p2.active!=="dash").length,1);
  assert(rows.some(r=>r.zeroAirDashMedia.effects.some(e=>e.source===365)));assert(rows.some(r=>r.zeroAirDashMedia.shadow.some(e=>e.rgb.join()==="-200,-200,-200")));
  if(facing===-1){assert(dash.some(r=>r.p2.x<10));assert.equal(rows.at(-1).p2.x,10);assert(Math.abs(rows.at(-1).p2.y-493.2)<1e-8);}
  console.log(JSON.stringify({zeroAirDash:true,facing,launchX:launch.p2.x,lastX:dash.at(-1).p2.x,y:launch.p2.y,energy:launch.p2.energy,after:rows.at(-1).p2.y,brake:brake.p2.zeroAirDash.dampingX,minX:Math.min(...dash.map(r=>r.p2.x))}));
 }
 const dropTick=(await read()).f.tick;assert.equal((await read()).f.p2.y,493.20000000000005);
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===63&&w.f.p2.vecY>0,"genuine roof drop");await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");await wait(w=>idle(w)&&w.f.p2.y===570,"original lower floor landing");assert((await rowsSince(dropTick)).some(r=>r.p2.frame===68&&r.p2.y===570));console.log(JSON.stringify({zeroRoofDrop:true,frames:[63,68],y:570}));
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.zeroAirJump?.jumpTimes===0,"genuine second leap spends last jump");await p.keyboard.up("Numpad2");
 const exhausted=(await read()).f.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(180);await p.keyboard.up("Numpad3");await wait(idle,"double jump returns without dash");
 assert(!(await rowsSince(exhausted)).some(r=>r.p2.active==="dash"));console.log(JSON.stringify({zeroAirDash:true,exhaustedRefused:true}));
 const audio=await p.evaluate(n=>({calls:rooftopObserved.formats.slice(n).map(a=>a.join()),ink:rooftopObserved.zeroDashAir,actor:rooftopObserved.zeroDashInk,ghost:rooftopObserved.zeroDashGhost}),observe);
 assert.equal(audio.calls.filter(f=>f==="22050,1,17952").length,2);assert(audio.ink>0&&audio.actor>0&&audio.ghost>0);console.log(JSON.stringify(audio));
}
