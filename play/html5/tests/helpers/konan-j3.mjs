import assert from "node:assert/strict";
export async function verifyKonanJ3({p,cdp,wait,read}){
 const key="Numpad1",button=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
 const touch=down=>cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:7,x:button.x+button.width/2,y:button.y+button.height/2}]:[]});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 await p.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.konanJ3Cells=[];window.konanJ3Impact=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const out=draw.call(this,image,...a);
   if(this.canvas.id==="duel"&&image.width===512&&image.height===80&&a.length===8){const t=this.getTransform();konanJ3Cells.push([a[0],Math.sign(t.a),t.e,t.f,t.a]);}
   if(this.canvas.id==="duel"&&image.width===283&&image.height===2547&&this.globalCompositeOperation==="lighter")konanJ3Impact.push(a[1]);
   return out;
  };
 });
 for(const route of ["near","whiff","late"]){
  if(route==="whiff")await walk("ArrowRight",gap=>gap>200);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanJ3Cells.length,rooftopObserved.formats.length,konanJ3Impact.length]);
  const press=down=>route==="whiff"?touch(down):p.keyboard[down?"down":"up"](key);
  await press(true);await wait(w=>[161,162].includes(w.f.p2.frame),"J1",4);await press(false);
  await wait(w=>w.f.p2.frame===169,"J2 grant",4);await press(true);
  await wait(w=>[187,188].includes(w.f.p2.frame),"J2",4);await press(false);
  await wait(w=>w.f.p2.frame===(route==="late"?207:199),"J3 grant",4);
  await press(true);await p.clock.runFor(34);await press(false);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J3 exit",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],hits=rows.flatMap(r=>r.contacts);
  const {cells,sounds,impact}=await p.evaluate(([c,s,i])=>({cells:konanJ3Cells.slice(c),sounds:rooftopObserved.formats.slice(s),impact:konanJ3Impact.slice(i)}),observed);
  console.log(JSON.stringify({route,frames,hits,sounds,draws:cells.length,impact:impact.length,forward:rows.filter(r=>r.p2.frame===227&&r.worldRan).map(r=>[r.p2.x,r.p2.vecX]),energy:[old.p2.energy,rows.at(-1).p2.energy]}));
  if(route==="late"){assert(!frames.some(f=>f>=225&&f<256));assert.equal(cells.length,0);continue;}
  assert([227,231,233,235,239,247,255].every(f=>frames.includes(f)),"F199 must play the original third slash");
  const launch=rows.findIndex(r=>r.p2.frame===227&&r.p2.vecX===5*old.p2.facing);
  assert(launch>=0);const firstAdvance=rows.slice(launch+1).find(r=>r.worldRan);
  assert.equal(firstAdvance.p2.vecX,4.5*old.p2.facing);assert.equal(firstAdvance.p2.x-rows[launch].p2.x,2.5*old.p2.facing);
  assert(rows.some(r=>r.p2.frame===239&&r.p2.vecX===0));
  assert(cells.length>20&&cells.every(c=>c[1]===old.p2.facing));assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  assert.equal(sounds.filter(f=>f.join()==="22050,1,7267").length,1);assert.equal(sounds.filter(f=>f.join()==="22050,1,8261").length,1);
  if(route==="whiff"){assert.equal(hits.length,0);assert.equal(impact.length,0);assert.equal(sounds.filter(f=>f.join()==="22050,1,9024").length,0);}
  else{
   assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpBefore,h.hpAfter]),[["k1",2,1000,980],["k2",1,980,940],["k3",6,940,880]]);
   assert(impact.length>10&&rows.some(r=>r.konanJ3Fx?.effects.some(e=>e.source===507))&&rows.some(r=>r.konanJ3Fx?.cues.includes(29)));
   const h=hits[2];assert.equal(h.hurtVelocity.x,-4);assert.equal(h.hitVO.hurtTime,600);assert.equal(sounds.filter(f=>f.join()==="22050,1,9024").length,1);
   const k=rows.findIndex(r=>r.contacts.some(h=>h.id==="k3"));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,24);
   await wait(w=>w.f.p1.hp===1000,"practice recovery");
  }
 }
 await walk("ArrowLeft",gap=>gap<32);
}
