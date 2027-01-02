import assert from "node:assert/strict";
export async function verifyKonanDownJ({p,cdp,wait,read}){
 const key="Numpad1",down="ArrowDown";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const points=[{id:7,...await point(down)},{id:8,...await point(key)}];
 const touch=press=>cdp.send("Input.dispatchTouchEvent",{type:press?"touchStart":"touchEnd",touchPoints:press?points:[]});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 await p.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.konanDownJ={actor:0,impact:0};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const out=draw.call(this,image,...a);
   if(this.canvas.id==="duel"&&image.width===512&&image.height===396)konanDownJ.actor++;
   if(this.canvas.id==="duel"&&image.width===283&&image.height===2547&&this.globalCompositeOperation==="lighter")konanDownJ.impact++;
   return out;
  };
 });
 for(const route of ["near","derived","whiff"]){
  if(route==="whiff")await walk("ArrowRight",gap=>gap>200);
  else if(route==="derived")await walk("ArrowLeft",gap=>gap<30);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanDownJ.actor,konanDownJ.impact,rooftopObserved.formats.length]);
  if(route==="derived"){
   await p.keyboard.down(key);await wait(w=>[161,162].includes(w.f.p2.frame),"J1",4);await p.keyboard.up(key);
   await wait(w=>w.f.p2.frame===169,"J2 grant",4);await p.keyboard.down(key);
   await wait(w=>[187,188].includes(w.f.p2.frame),"J2",4);await p.keyboard.up(key);
   await wait(w=>w.f.p2.frame===199,"skill1 grant",4);
  }
  if(route==="whiff")await touch(true);else {await p.keyboard.down(down);await p.keyboard.down(key);}
  await wait(w=>[269,270].includes(w.f.p2.frame),"real S+J",4);
  if(route==="whiff")await touch(false);else {await p.keyboard.up(key);await p.keyboard.up(down);}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","down J exits",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],hits=rows.flatMap(r=>r.contacts);
  const {paint,impact,sounds}=await p.evaluate(([a,i,s])=>({paint:konanDownJ.actor-a,impact:konanDownJ.impact-i,sounds:rooftopObserved.formats.slice(s)}),observed);
  console.log(JSON.stringify({route,frames,hits,paint,impact,sounds,launch:rows.filter(r=>r.p2.frame===270&&r.worldRan).map(r=>[r.p2.x,r.p2.vecX]),qi:rows.at(-1).p2.qi,energy:rows.at(-1).p2.energy}));
  assert([270,272,273,275,277,282,284].every(f=>frames.includes(f)));assert(paint>5);
  const launch=rows.findIndex(r=>r.p2.frame===270&&r.p2.vecX===15*old.p2.facing);assert(launch>=0);
  const next=rows.slice(launch+1).find(r=>r.worldRan);assert.equal(next.p2.vecX,13.5*old.p2.facing);if(route==="whiff")assert.equal(next.p2.x-rows[launch].p2.x,7.5*old.p2.facing);
  else assert((next.p2.x-rows[launch].p2.x)*old.p2.facing>=0,"body push can shorten the raw near displacement");
  assert.equal(sounds.filter(f=>f.join()==="22050,1,7267").length,1);assert.equal(sounds.filter(f=>f.join()==="22050,1,8261").length,1);
  assert.equal(rows.at(-1).p2.energy,old.p2.energy);assert.equal(rows.at(-1).p2.qi,300);
  if(route==="whiff"){assert.equal(hits.length,0);assert.equal(impact,0);assert.equal(sounds.filter(v=>v.join()==="22050,1,9024").length,0);}
  else{
   const expected=route==="derived"?[["k1",20],["k2",40],["kj1",70]]:[["kj1",70]];
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore-h.hpAfter]),expected);
   const h=hits.at(-1);assert.equal(h.hitType,6);assert.equal(h.hitVO.hurtTime,350);assert.equal(h.hurtVelocity.x,-3);assert(impact>10);
   assert.equal(sounds.filter(v=>v.join()==="22050,1,9024").length,1);
   const k=rows.findIndex(r=>r.contacts.some(h=>h.id==="kj1"));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,24);
   await wait(w=>w.f.p1.hp===1000,"practice recovery");
  }
 }
 await walk("ArrowLeft",gap=>gap<32);
}
