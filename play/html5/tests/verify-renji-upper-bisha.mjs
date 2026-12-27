import assert from "node:assert/strict";
export async function verifyRenjiUpperBisha({p,cdp,wait,read}){
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 await wait(ready,"recover before upper I");
 await p.evaluate(()=>{const m=rooftopObserved;m.upperArt=m.upperFace=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...args){if(this.canvas.id==="duel"){if(i.width===252&&i.height===2067)m.upperArt++;if(i.width===169&&i.height===120)m.upperFace++;}return draw.call(this,i,...args);};});
 for(const reverse of [true,false]){
  const f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft",toward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(reverse?away:toward);await wait(w=>reverse?Math.abs(w.f.p2.x-w.f.p1.x)>200:Math.abs(w.f.p2.x-w.f.p1.x)<110,"set W+I distance");await p.keyboard.up(reverse?away:toward);await wait(ready,"settle W+I");
  const from=(await read()).f.tick,offset=await p.evaluate(()=>rooftopObserved.formats.length);
  if(reverse){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}
  else{
   const points=[];for(const key of ["ArrowUp","Numpad5"]){const r=await p.locator('[data-key="'+key+'"]').boundingBox();assert(r);points.push({x:r.x+r.width/2,y:r.y+r.height/2,id:points.length+1});}
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }
  await wait(w=>w.f.p2.renjiBisha?.casterOnly,"original upper cut-in");
  if(reverse){await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");}
  else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.renjiBisha,"upper end");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
  const hits=rows.flatMap(r=>r.contacts).filter(c=>c.attacker==="p2"),film=rows.filter(r=>r.p2.renjiBisha?.casterOnly),shots=rows.flatMap(r=>r.p2.renjiUpperShots??[]);
  console.log("upper",JSON.stringify({reverse,film:film.length,frames:[film[0]?.p2.frame,film.at(-1)?.p2.frame],hits:hits.map(h=>[h.sourceFrame,h.id,h.hpAfter,h.hurtVelocity]),shot:shots[0],endQi:rows.filter(r=>r.p2.renjiBisha).at(-1)?.p2.qi}));
  assert([57,58].includes(film.length));assert.equal(film[0].p2.frame,607);assert.equal(film.at(-1).p2.frame,635);
  assert(film.every(r=>r.p1.frame===film[0].p1.frame&&r.p1.x===film[0].p1.x&&r.p2.qi===200));
  assert.equal(shots[0].frame,2);assert.equal(shots.at(-1).frame,39);
  assert(shots.some(s=>Math.abs(s.renderX-s.x)>1));assert(rows.at(-1).p2.renjiUpperShots.length===0);
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[5,9,13,17,21,25,38].map((n,i)=>[i===6?"sbs":"sbs1",n,[970,940,910,880,850,820,720][i]]));
  assert.equal(hits.at(-1).hurtVelocity.x,3*shots.at(-1).facing);assert.equal(hits.at(-1).hurtVelocity.y,-11);
  assert(Math.abs(rows.filter(r=>r.p2.renjiBisha).at(-1).p2.qi-236.4)<1e-8);
  const m=await p.evaluate(t=>({pcm:rooftopObserved.formats.slice(t).map(r=>r[2]),art:rooftopObserved.upperArt,face:rooftopObserved.upperFace}),offset);
  console.log("upper-media",JSON.stringify(m));assert(m.art>100&&m.face>20);assert.equal(m.pcm.filter(n=>n===7423).length,6);for(const n of [13248,78336,11635,9024])assert(m.pcm.includes(n));
  await wait(ready,"actual training recovery");
 }
}
