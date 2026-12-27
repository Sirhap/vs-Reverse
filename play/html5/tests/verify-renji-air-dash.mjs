import assert from "node:assert/strict";
export async function verifyRenjiAirDash({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",rowsSince=b=>p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),b);
 const observe=await p.evaluate(()=>{const m=rooftopObserved;m.dust365=0;m.ghost696=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===69&&i.height===1028)m.dust365++;if(this.canvas.id==="duel"&&i.width===72&&i.height===103&&this.globalAlpha<1)m.ghost696++;return draw.call(this,i,...a);};return m.formats.length;});
 const control=p.locator('[data-training-dash="p2"]');assert(await control.isVisible());assert.equal(await control.textContent(),"空冲");
 await wait(idle,"recovered");
 for(const dir of ["ArrowRight","ArrowLeft"]){
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(dir==="ArrowRight"?1:-1)&&(dir==="ArrowRight"||w.f.p2.x<85),"actual facing and walk to western wall");await p.keyboard.up(dir);await wait(idle,"new side");
  const start=(await read()).f.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(44);await p.keyboard.up("Numpad3");assert(!(await rowsSince(start)).some(r=>r.p2.active==="dash"),"this route does not inject ground dash");
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<475&&w.f.p2.frame===55,"genuine height");await p.keyboard.up("Numpad2");
  const facing=(await read()).f.p2.facing,energy=(await read()).f.p2.energy;
  const b=await control.boundingBox(),pt={id:7,x:b.x+b.width/2,y:b.y+b.height/2};
  if(dir==="ArrowRight")await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});else await p.keyboard.down("Numpad3");
  await wait(w=>w.f.p2.active==="dash","admitted original air Numpad3");
  if(dir==="ArrowRight")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");
  await wait(idle,"original fall and recovery");const rows=await rowsSince(start),launch=rows.find(r=>r.p2.frame===32),dash=rows.filter(r=>r.p2.active==="dash");assert(launch);assert.equal(launch.p2.vecX,facing*18.4);assert.equal(launch.p2.energy,energy-30);
  assert(dash.some(r=>r.p2.frame===43&&r.p2.actionState===0));assert(rows.some(r=>r.p2.frame===65&&r.narutoJump.jumpTimes===0),JSON.stringify(rows.filter((r,i)=>i===0||rows[i-1].p2.frame!==r.p2.frame).map(r=>[r.p2.frame,r.p2.x,r.p2.y,r.narutoJump.jumpTimes])));
  assert(dash.every(r=>r.p2.facing===facing&&Math.abs(r.p2.y-launch.p2.y)<1e-9));assert(rows.some(r=>r.renjiAirDash.effects.some(e=>e.source===365)));assert(rows.some(r=>r.renjiAirDash.shadow.length));
  if(facing===-1){assert(dash.some(r=>r.p2.x<10));assert.equal(rows.at(-1).p2.x,10);assert(Math.abs(rows.at(-1).p2.y-493.2)<1e-8);}
  console.log(JSON.stringify({facing,minX:Math.min(...dash.map(r=>r.p2.x)),launchX:launch.p2.x,lastX:dash.at(-1).p2.x,y:launch.p2.y,energy:launch.p2.energy,after:rows.at(-1).p2.y,events:rows.at(-1).renjiAirDash.launched}));
 }
 const audio=await p.evaluate(n=>({calls:rooftopObserved.formats.slice(n).map(a=>a.join()),ink:rooftopObserved.dust365,ghost:rooftopObserved.ghost696}),observe);console.log(JSON.stringify(audio));
 assert.equal(audio.calls.filter(f=>f==="22050,1,17952").length,2);assert(audio.ink>0&&audio.ghost>0);
}
