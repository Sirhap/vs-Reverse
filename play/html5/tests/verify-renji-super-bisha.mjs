import assert from "node:assert/strict";
export async function verifyRenjiSuperBisha({p,cdp,wait,read}){
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 await wait(ready,"recover before S+I");
 await p.evaluate(()=>{const m=rooftopObserved;m.superArt=m.superFace=m.superFlash=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...args){if(this.canvas.id==="duel"){if(i.width===402&&i.height===13298)m.superArt++;if(i.width===169&&i.height===120)m.superFace++;if(i.width===941&&i.height===1166)m.superFlash++;}return draw.call(this,i,...args);};});
 for(const miss of [true,false]){
  const f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft",toward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(miss?away:toward);await wait(w=>miss?Math.abs(w.f.p2.x-w.f.p1.x)>200:Math.abs(w.f.p2.x-w.f.p1.x)<85,"set S+I distance");await p.keyboard.up(miss?away:toward);await wait(ready,"stand for S+I");
  const from=(await read()).f.tick,offset=await p.evaluate(()=>rooftopObserved.formats.length);
  if(miss){await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");}
  else{
   const points=[];for(const key of ["ArrowDown","Numpad5"]){const r=await p.locator('[data-key="'+key+'"]').boundingBox();assert(r);points.push({x:r.x+r.width/2,y:r.y+r.height/2,id:points.length+1});}
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }
  await wait(w=>w.f.p2.renjiBisha?.casterOnly,"original super intro");
  if(miss){await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.renjiBisha,"super ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
  const hits=rows.flatMap(r=>r.contacts).filter(c=>c.attacker==="p2"),film=rows.filter(r=>r.p2.renjiBisha?.casterOnly),shake=rows.filter(r=>r.renjiShakeY!==0);
  console.log("super",JSON.stringify({miss,film:film.length,frames:[film[0]?.p2.frame,film.at(-1)?.p2.frame],shake:shake.length,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity])}));
  assert([307,308].includes(film.length));assert.equal(film[0].p2.frame,801);assert.equal(film.at(-1).p2.frame,954);
  assert(film.every(r=>r.p1.x===film[0].p1.x&&r.p1.frame===film[0].p1.frame&&r.p1.hp===1000&&r.p2.qi===0&&r.renjiCamera.zoom===3.5));
  assert(film.at(-1).renjiCamera.scale>3.49&&rows.at(-1).renjiCamera.zoom<=2.5);assert([103,104].includes(shake.length));assert.deepEqual([...new Set(shake.map(r=>r.renjiShakeY))].sort(),[-3,3]);
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.hpAfter]),miss?[]:[[956,970],[960,940],[964,910],[968,880],[972,850],[976,820],[980,520]]);
  assert(rows.filter(r=>r.contacts.length).every(r=>r.p2.qi===0));if(!miss)assert(rows.some(r=>r.p1.flyPhase&&r.p1.actionState===22));
  const m=await p.evaluate(t=>({pcm:rooftopObserved.formats.slice(t).map(r=>r[2]),art:rooftopObserved.superArt,face:rooftopObserved.superFace,flash:rooftopObserved.superFlash}),offset);
  console.log("super-media",JSON.stringify(m));assert(m.art>400&&m.face>10&&m.flash>0);for(const n of [29952,220032,110592])assert.equal(m.pcm.filter(x=>x===n).length,1);
  if(!miss)assert.equal(m.pcm.filter(x=>x===7423).length,6);
  await wait(ready,"restore after S+I");
 }
}
