import assert from "node:assert/strict";
export async function verifyRenjiRoofSuper({p,cdp,read,wait}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000;
 const point=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();assert(b);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 await wait(idle,"original Renji ready");
 await p.evaluate(()=>{const m=rooftopObserved;m.roofSuper={actor:0,face:0,fx:0};const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...args){if(this.canvas.id==="duel"){if(i.width===402&&i.height===13298)m.roofSuper.actor++;if(i.width===169&&i.height===120)m.roofSuper.face++;if(i.width===941&&i.height===1166)m.roofSuper.fx++;}return draw.call(this,i,...args);};});
 // Actual right roof from the default right-side seat.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.x>770,"walk under right roof");await p.keyboard.up("ArrowRight");await wait(idle,"actual stand");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<472,"rise through true roof");await p.keyboard.up("Numpad2");
 await wait(w=>idle(w)&&Math.abs(w.f.p2.y-492.2)<1e-6,"actual right roof");
 for(const touch of [false,true]){
  const guard=await point("ArrowDown",1),superKey=await point("Numpad5",2);
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[guard]});else await p.keyboard.down("ArrowDown");
  await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"warm F1020 on authored roof");
  const before=(await read()).f,media=await p.evaluate(()=>({start:rooftopObserved.formats.length,draws:{...rooftopObserved.roofSuper}}));
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[guard,superKey]});else await p.keyboard.down("Numpad5");
  await wait(w=>w.f.p2.renjiBisha?.casterOnly&&w.f.p2.renjiBisha.from==="guard"&&w.f.p2.qi===0,"true S+I source guard grant");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");}
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.renjiBisha,"super return to roof");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
  const film=rows.filter(r=>r.p2.renjiBisha?.casterOnly),hits=rows.flatMap(r=>r.contacts).filter(c=>c.attacker==="p2");
  const m=await p.evaluate(start=>({draws:rooftopObserved.roofSuper,pcm:rooftopObserved.formats.slice(start).map(r=>r[2])}),media.start);
  const art=Object.fromEntries(Object.entries(m.draws).map(([k,v])=>[k,v-media.draws[k]]));
  console.log("roof-guard-super",JSON.stringify({touch,roof:before.p2.y,x:before.p2.x,film:film.length,art,pcm:m.pcm,hits:hits.map(h=>[h.sourceFrame,h.hpAfter]),end:rows.at(-1).p2.y}));
  assert([307,308].includes(film.length));assert.equal(film[0].p2.frame,801);assert.equal(film.at(-1).p2.frame,954);
  assert(film.every(r=>r.p1.x===film[0].p1.x&&r.p1.frame===film[0].p1.frame&&r.p2.qi===0&&r.renjiCamera.zoom===3.5));
  assert(rows.every(r=>r.p2.y===before.p2.y&&r.p2.x===before.p2.x&&r.p1.hp===1000));assert.equal(hits.length,0);
  assert(art.actor>400&&art.face>10&&art.fx>0);for(const n of [29952,220032,110592])assert.equal(m.pcm.filter(x=>x===n).length,1);
  await wait(idle,"actual roof recovery full qi");
 }
}
