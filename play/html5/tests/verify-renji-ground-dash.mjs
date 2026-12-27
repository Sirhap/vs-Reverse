import assert from "node:assert/strict";
export async function verifyRenjiGroundDash({p,cdp,wait,read}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.y===570&&w.f.p1.y===570;
 await wait(idle,"both original main-floor idle");const button=p.locator('[data-training-dash="p2"]');assert.equal(await button.textContent(),"冲");
 const start=await p.evaluate(()=>{const m=rooftopObserved;m.groundDust=0;m.renjiGhost=0;const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===110&&i.height===538)m.groundDust++;if(i.width===72&&i.height===103&&this.globalAlpha<1)m.renjiGhost++;}return orig.call(this,i,...a);};return m.formats.length;});
 const box=await button.boundingBox(),pt={id:4,x:box.x+box.width/2,y:box.y+box.height/2};
 for(const [key,face] of [["ArrowRight",1],["ArrowLeft",-1]]){
  const before=(await read()).f;await p.keyboard.down(key);
  if(face===1)await p.keyboard.down("Numpad3");else await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});
  await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===32,"admit grounded dash");
  await p.keyboard.up(key);if(face===1)await p.keyboard.up("Numpad3");else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await wait(idle,"authored F46 ordinary idle");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick),dash=rows.filter(r=>r.p2.active==="dash"),launch=dash.find(r=>r.p2.frame===32);
  assert.equal(launch.p2.vecX,face*18.4);assert.equal(launch.p2.energy,before.p2.energy-20);
  assert(dash.every(r=>r.p2.y===570&&r.p2.facing===face));assert(dash.some(r=>r.p2.frame===43&&r.p2.actionState===0));assert(rows.some(r=>r.renjiAirDash.effects.some(e=>e.source===386)));assert(!rows.some(r=>r.renjiAirDash.effects.some(e=>e.source===365)));
  console.log("ground-dash",JSON.stringify({face,x:before.p2.x,to:rows.at(-1).p2.x,energy:launch.p2.energy,shadows:Math.max(...rows.map(r=>r.renjiAirDash.shadow.length))}));
 }
 const m=await p.evaluate(n=>({pcm:rooftopObserved.formats.slice(n).map(a=>a.join()),dust:rooftopObserved.groundDust,ghost:rooftopObserved.renjiGhost}),start);console.log("ground-media",JSON.stringify(m));assert.equal(m.pcm.filter(x=>x==="22050,1,17952").length,2);assert(m.dust>0&&m.ghost>0);
}
