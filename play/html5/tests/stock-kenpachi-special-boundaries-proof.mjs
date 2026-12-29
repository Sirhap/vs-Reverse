import assert from "node:assert/strict";
export async function proveKenpachiSpecialBoundaries(p,c,read,wait){
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const touch=async(key,down)=>{if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:b.x+b.width/2,y:b.y+b.height/2}]});};
 for(const [upper,dst] of [[false,584],[true,645]]){
  const p0=await wait(w=>ready(w)&&w.f.p2.qi===300,"standing with full meter");
  const k=p0.f.p2.x>500?"ArrowLeft":"ArrowRight";await p.keyboard.down(k);const m=await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=10,"physical walking state");
  if(upper)await p.keyboard.down("ArrowUp");await touch("Numpad5",true);await wait(w=>w.f.p2.active==="kenpachi-bisha","walk to original special");await touch("Numpad5",false);if(upper)await p.keyboard.up("ArrowUp");await p.keyboard.up(k);
  const hist=await rows(m.f.tick),j=hist.findIndex(r=>r.p2.active==="kenpachi-bisha");assert(j>0);assert.equal(hist[j-1].p2.pose,"walk");assert([dst,dst+1].includes(hist[j].p2.frame));assert.equal(hist[j].p2.qi,200);
  console.log(JSON.stringify({walk:true,from:hist[j-1].p2.frame,to:hist[j].p2.frame,qi:200}));await wait(ready,"ordinary walk special restored");
 }
 await wait(w=>ready(w)&&w.f.p2.qi===300,"native dash setup");await p.keyboard.down("Numpad1");const src=await wait(w=>w.f.p2.frame===186,"real third J dash grant"),energy=src.f.p2.energy;
 await p.keyboard.up("Numpad1");await touch("Numpad3",true);await wait(w=>w.f.p2.active==="dash","J3 directly to dash");await touch("Numpad3",false);await wait(ready,"dash release");
 const hs=await rows(src.f.tick),k=hs.findIndex(r=>r.p2.active==="dash");assert(k>0&&hs[k-1].p2.active==="candidate-j"&&[186,187].includes(hs[k-1].p2.frame));assert([23,24].includes(hs[k].p2.frame));assert.equal(hs[k].p2.energy,energy-20);assert(hs.some(r=>r.p2.active==="dash"&&r.p2.frame===30));console.log(JSON.stringify({thirdJ:hs[k-1].p2.frame,dash:hs[k].p2.frame,energy:hs[k].p2.energy}));
 // All four queried labels fail FighterMC.checkFrame on this actual actor.
 for(const direction of ["air","plain","ArrowUp","ArrowDown"]){
  const w=await wait(x=>ready(x)&&x.f.p2.qi===300,"reset input");const t=w.f.tick;
  if(direction==="air"){
   await p.keyboard.down("Numpad2");await wait(x=>x.f.p2.pose==="jump"&&x.f.p2.y<w.f.p2.y-27,"real rise");await p.keyboard.up("Numpad2");await touch("Numpad5",true);await p.clock.runFor(85);await touch("Numpad5",false);
  }else{
   if(direction!=="plain")await p.keyboard.down(direction);
   await p.keyboard.down("Numpad1");await p.keyboard.down("Numpad2");await p.clock.runFor(85);await p.keyboard.up("Numpad2");await p.keyboard.up("Numpad1");if(direction!=="plain")await p.keyboard.up(direction);
  }
  await wait(ready,"authentic no-form fallback");const hist=await rows(t);assert(hist.length>4);assert(hist.every(r=>r.p2.id==="kenpachi"&&r.p2.qi===300&&r.p2.actionState!==50&&r.p2.active!=="kenpachi-bisha"));if(direction==="air")assert(hist.some(r=>r.p2.pose==="jump"));
  console.log(JSON.stringify({direction,originalActor:true,qi:300,frames:[...new Set(hist.map(r=>r.p2.frame))].slice(0,12)}));
 }
}
