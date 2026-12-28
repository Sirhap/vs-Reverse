import assert from "node:assert/strict";
export async function verifyIchigoZeroGroundDash({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const control=p.locator('[data-training-dash="p2"]');assert(await control.isVisible());assert.notEqual(await control.textContent(),"空冲");
 const index=await p.evaluate(()=>{const m=rooftopObserved;m.zeroGroundDashInk=0;m.zeroGroundDashShadow=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===78&&i.height===92){m.zeroGroundDashInk++;if(this.globalAlpha<1)m.zeroGroundDashShadow++;}return old.call(this,i,...a);};return m.formats.length;});
 async function press(touch=false){if(touch){const b=await control.boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:b.x+b.width/2,y:b.y+b.height/2}]});}else await p.keyboard.down("Numpad3");
  await wait(w=>w.f.p2.active==="dash"&&w.f.p2.zeroGroundDash?.grant,"actual native ground dash F29");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");
 }
 await wait(idle,"both original recovery");
 for(const [direction,touch] of [["ArrowRight",false],["ArrowLeft",true]]){
  await p.keyboard.down(direction);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(direction==="ArrowRight"?1:-1),"actual ground direction");await p.keyboard.up(direction);await wait(idle,"ground standing");
  const initial=(await read()).f,at=initial.tick;await press(touch);await wait(idle,"F43 idle");
  const rows=await rowsSince(at),launch=rows.find(r=>r.p2.frame===29&&r.p2.zeroGroundDash?.phase==="motion"),brake=rows.find(r=>r.p2.frame===38&&r.p2.zeroGroundDash?.phase==="brake"),end=rows.find(r=>r.tick>brake?.tick&&r.p2.zeroGroundDash?.phase==="idle");
  console.log(JSON.stringify({zeroGroundDash:true,initial:initial.p2,launch:launch?.p2,brake:brake?.p2,end:end?.p2,media:rows.filter(r=>r.zeroAirDashMedia?.effects?.length).slice(0,2).map(r=>r.zeroAirDashMedia)}));
  assert(launch&&brake&&end);assert.equal(Math.abs(launch.p2.vecX),17.5);assert.equal(launch.p2.energy,initial.p2.energy-20);assert(Math.abs(end.p2.x-launch.p2.x-Math.sign(launch.p2.vecX)*170.625)<1e-6);assert(launch.p2.zeroGroundDash.cross&&!launch.p2.zeroGroundDash.allowed&&launch.p2.zeroGroundDash.grant);assert.equal(brake.p2.zeroGroundDash.damping,8.75);assert(!brake.p2.zeroGroundDash.cross&&brake.p2.zeroGroundDash.allowed&&!brake.p2.zeroGroundDash.grant);assert(rows.some(r=>r.zeroAirDashMedia.effects.some(x=>x.source===386))&&rows.some(r=>r.zeroAirDashMedia.shadow.some(x=>x.rgb.join()==="-200,-200,-200")));
 }
 const m=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),ink:rooftopObserved.zeroGroundDashInk,shadow:rooftopObserved.zeroGroundDashShadow}),index);assert(m.ink>0&&m.shadow>0&&m.heard.filter(x=>x[2]===17952).length===2);console.log(JSON.stringify(m));
 for(const [up,entry] of [[false,411],[true,496]]){
  const at=(await read()).f.tick;await press();if(up)await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
  await wait(w=>w.f.p2.frame===entry,"authentic dash grant Bisha "+entry);await p.keyboard.up("Numpad5");if(up)await p.keyboard.up("ArrowUp");await wait(idle,"native Bisha recovers");
  const rows=await rowsSince(at);assert(rows.some(r=>r.p2.zeroGroundDash?.phase==="cancel"&&r.p2.frame===entry&&r.p2.qi===200&&!r.p2.zeroGroundDash.cross&&r.p2.zeroGroundDash.allowed));console.log(JSON.stringify({zeroGroundDashCancel:[29,entry]}));
 }
 let a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse detached action facing");await p.keyboard.up(away);await wait(idle,"away idle");
 for(const [kind,grant] of [["J3",144],["WU",323]]){
  const at=(await read()).f.tick;
  if(kind==="J3"){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===141,"native third sword source");await p.keyboard.up("Numpad1");}
  else {await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="zero-ground-projectile","real upward U source");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");}
  await wait(w=>w.f.p2.frame===grant,"authored ground dash grant");await press();await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"dash recovers and detached child clears");const rows=await rowsSince(at);
  assert(rows.some(r=>r.p2.frame===grant)&&rows.some(r=>r.p2.frame===29&&r.p2.zeroGroundDash?.grant));if(kind==="WU")assert(rows.some(r=>r.p2.zeroShots?.some(x=>x.symbol===129)));
  console.log(JSON.stringify({zeroGroundDashGrant:[grant,29]}));
 }
 const at=(await read()).f.tick;await press();await wait(w=>w.f.p2.frame===38,"native brake closes Bisha grants");await p.keyboard.down("Numpad5");await p.clock.runFor(20);await p.keyboard.up("Numpad5");await wait(idle,"native late reject ends");assert(!(await rowsSince(at)).some(r=>r.p2.active==="zero-ground-bisha"));console.log(JSON.stringify({zeroGroundDashLateBishaRejected:true}));
}
