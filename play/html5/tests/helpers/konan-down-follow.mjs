import assert from "node:assert/strict";
export async function verifyKonanDownFollow({p,cdp,wait,read}){
 const key="Numpad1",down="ArrowDown";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const points=[{id:7,...await point(down)},{id:8,...await point(key)}];
 const touch=pt=>cdp.send("Input.dispatchTouchEvent",{type:pt.length?"touchStart":"touchEnd",touchPoints:pt});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 await p.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.konanFollow={actor:0,slash:0,fly:0};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const out=draw.call(this,image,...a);
   if(this.canvas.id==="duel"&&image.width===512&&image.height===284)konanFollow.actor++;
   if(this.canvas.id==="duel"&&image.width===116&&image.height===605&&this.globalCompositeOperation==="lighter")konanFollow.slash++;
   if(this.canvas.id==="duel"&&image.width===101&&image.height===649)konanFollow.fly++;
   return out;
  };
 });
 for(const route of ["near","whiff","early","late"]){
  if(route==="whiff")await walk("ArrowRight",gap=>gap>200);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanFollow.actor,konanFollow.slash,rooftopObserved.formats.length,konanFollow.fly]);
  if(route==="whiff")await touch(points);else {await p.keyboard.down(down);await p.keyboard.down(key);}
  await wait(w=>[269,270].includes(w.f.p2.frame),"real S+J",4);
  if(route==="whiff")await touch([]);else {await p.keyboard.up(key);await p.keyboard.up(down);}
  await wait(w=>w.f.p2.frame===(route==="early"?275:route==="late"?282:277),"follow grant boundary",4);
  if(route==="whiff")await touch([points[1]]);else await p.keyboard.down(key);
  await p.clock.runFor(route==="early"?20:34);
  if(route==="whiff")await touch([]);else await p.keyboard.up(key);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","follow exits, victim fully rises",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],victim=[...new Set(rows.map(r=>r.p1.frame))],hits=rows.flatMap(r=>r.contacts);
  const {paint,slash,sounds,fly}=await p.evaluate(([a,i,s,f])=>({paint:konanFollow.actor-a,slash:konanFollow.slash-i,sounds:rooftopObserved.formats.slice(s),fly:konanFollow.fly-f}),observed);
  console.log(JSON.stringify({route,frames,victim,hits,paint,slash,fly,sounds,launch:rows.filter(r=>r.p2.frame===292&&r.worldRan).map(r=>[r.p2.x,r.p2.vecX]),floor:rows.filter(r=>r.konanJ3Fx?.floor?.effects.length).map(r=>r.konanJ3Fx.floor.effects[0].source).filter((v,i,a)=>i===0||v!==a[i-1]),minY:Math.min(...rows.map(r=>r.p1.y))}));
  if(route==="early"||route==="late"){assert(rows.some(r=>r.p2.j&&r.p2.frame>=(route==="early"?275:282)&&r.p2.frame<(route==="early"?277:285)));assert(!frames.some(f=>f>=291&&f<305));assert.equal(paint,0);continue;}
  assert([292,293,295,297,304].every(f=>frames.includes(f)));assert(paint>5);
  const launch=rows.findIndex(r=>r.p2.frame===292&&r.p2.vecX===10*old.p2.facing);assert(launch>=0);const next=rows.slice(launch+1).find(r=>r.worldRan);
  assert.equal(next.p2.vecX,8*old.p2.facing);if(route==="whiff")assert.equal(next.p2.x-rows[launch].p2.x,5*old.p2.facing);
  assert.equal(sounds.filter(f=>f.join()==="22050,1,5088").length,1);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(route==="whiff"){assert.equal(hits.length,0);assert.equal(slash,0);assert.equal(sounds.filter(v=>v.join()==="22050,1,7423").length,0);}
  else{
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore-h.hpAfter]),[["kj1",70],["kj12",50]]);
   const h=hits.at(-1);assert(fly>10);assert.equal(h.hitType,1);assert.equal(h.hitVO.hurtType,1);assert.deepEqual(h.hurtVelocity,{x:-5,y:-11});assert(slash>0);
   assert.equal(sounds.filter(v=>v.join()==="22050,1,7423").length,1);
   const voice=rows.find(r=>typeof r.konanJ3Fx?.flyVoice==="boolean")?.konanJ3Fx.flyVoice;assert.equal(typeof voice,"boolean");if(voice)assert(sounds.some(v=>v.join()==="22050,1,11635"));assert.equal(sounds.filter(v=>v.join()==="22050,1,26262").length,1);assert.equal(sounds.filter(v=>v.join()==="22050,1,15296").length,1);
   const k=rows.findIndex(r=>r.contacts.some(h=>h.id==="kj12"));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,3);
   assert([790,795,805,814,823].every(f=>victim.includes(f)));assert(Math.min(...rows.map(r=>r.p1.y))<550);
   assert(rows.some(r=>r.konanJ3Fx?.floor?.cues.includes(16))&&rows.some(r=>r.konanJ3Fx?.floor?.cues.includes(22)));
   await wait(w=>w.f.p1.hp===1000,"practice recovery");
  }
 }
 await walk("ArrowLeft",gap=>gap<32);
 // The surrounding default-route harness also expects the existing J1 and
 // Type2 output. Execute a real fresh J1 rather than weakening that guard.
 const before=(await read()).f.tick;await p.keyboard.down(key);
 await wait(w=>[161,162].includes(w.f.p2.frame),"base J1 still available",4);await p.keyboard.up(key);
 await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"real base J1 contacts");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"base J1 recovers");
}
