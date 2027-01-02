import assert from "node:assert/strict";
export async function verifyKonanUpJ({p,cdp,wait,read}){
 const key="Numpad1",up="ArrowUp",down="ArrowDown";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touches=[{id:7,...await point(up)},{id:8,...await point(key)}];
 const touch=pt=>cdp.send("Input.dispatchTouchEvent",{type:pt.length?"touchStart":"touchEnd",touchPoints:pt});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 await p.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.konanUp={actor:0,magic:0};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const out=draw.call(this,image,...a);
   if(this.canvas.id==="duel"&&image.width===512&&image.height===1150)konanUp.actor++;
   if(this.canvas.id==="duel"&&image.width===59&&image.height===185&&this.globalCompositeOperation==="lighter")konanUp.magic++;
   return out;
  };
 });
 for(const route of ["near","derived","whiff","walk"]){
  if(route==="whiff")await walk("ArrowRight",gap=>gap>200);
  if(route==="derived")await walk("ArrowLeft",gap=>gap<30);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanUp.actor,konanUp.magic,rooftopObserved.formats.length]);
  if(route==="derived"){
   await p.keyboard.down(down);await p.keyboard.down(key);
   await wait(w=>[269,270].includes(w.f.p2.frame),"down J",4);await p.keyboard.up(key);await p.keyboard.up(down);
   await wait(w=>w.f.p2.frame===277,"down J original upper grant",4);
  }
  if(route==="walk"){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"actual walk before W+J",4);}
  if(route==="whiff")await touch(touches);else {await p.keyboard.down(up);await p.keyboard.down(key);}
  await wait(w=>[329,330].includes(w.f.p2.frame),"real W+J",4);
  if(route==="walk")await p.keyboard.up("ArrowLeft");
  if(route==="whiff")await touch([]);else {await p.keyboard.up(key);await p.keyboard.up(up);}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","up J exits and victim recovers",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],victim=[...new Set(rows.map(r=>[r.p1.frame,r.p1.actionState].join(":")))],hits=rows.flatMap(r=>r.contacts);
  const {paint,magic,sounds}=await p.evaluate(([a,i,s])=>({paint:konanUp.actor-a,magic:konanUp.magic-i,sounds:rooftopObserved.formats.slice(s)}),observed);
  console.log(JSON.stringify({route,frames,victim,hits,paint,magic,sounds,minY:Math.min(...rows.map(r=>r.p1.y)),qi:rows.at(-1).p2.qi,energy:rows.at(-1).p2.energy}));
  assert([330,331,333,335,354,355,364,372].every(f=>frames.includes(f)));assert(paint>30);
  assert(rows.filter(r=>r.p2.frame>=330&&r.p2.frame<373).every(r=>r.p2.vecX===0));
  assert.equal(sounds.filter(f=>f.join()==="22050,1,7472").length,1);assert.equal(sounds.filter(f=>f.join()==="22050,1,27264").length,1);
  assert.equal(rows.at(-1).p2.energy,old.p2.energy);assert.equal(rows.at(-1).p2.qi,300);
  const upper=hits.filter(h=>h.id==="kj2");assert.equal(sounds.filter(v=>v.join()==="22050,1,16128").length,upper.length);
  if(route==="whiff"||route==="walk"){assert.equal(hits.length,0);assert.equal(magic,0);}
  else{
   assert(upper.length>0&&magic>0);assert.equal(upper[0].hurtVelocity.x,-5);assert.equal(upper[0].hurtVelocity.y,-13);
   for(const h of upper){const k=rows.findIndex(r=>r.contacts.some(c=>c.id==="kj2"&&c.hpAfter===h.hpAfter));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,3);assert.equal(h.hitType,4);assert.equal(h.hitVO.hurtType,0);assert.equal(h.hpBefore-h.hpAfter,20);assert.equal(h.hitVO.hurtTime,600);}
   for(const h of upper.slice(1))assert.equal(h.hurtVelocity.y,-10);
   assert(rows.every(r=>![22,23,24].includes(r.p1.actionState))&&Math.min(...rows.map(r=>r.p1.y))<550);
   await wait(w=>w.f.p1.hp===1000,"practice recovery");
   // If the original raised roof actually catches Ichigo after the launch,
   // walk him off with real controls before the next floor-only probe.
   if((await read()).f.p1.y<570){
    await p.keyboard.down("KeyD");await wait(w=>w.f.p1.y===570,"walk off real rooftop",4);await p.keyboard.up("KeyD");
    await wait(w=>w.f.p1.pose==="idle","target returned to ground");
   }
  }
 }
 // Preserve generic default-route movement witnesses within the bounded
 // fight trace: the long upper-J scenarios can otherwise age out the entry jump.
 await walk("ArrowRight",gap=>gap>200);
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"original jump regression",4);await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"jump lands on original floor");
 await walk("ArrowLeft",gap=>gap<32);
 const before=(await read()).f.tick;await p.keyboard.down(key);
 await wait(w=>[161,162].includes(w.f.p2.frame),"base J1 still available",4);await p.keyboard.up(key);
 await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"real base J1 contacts");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"base J1 recovers");
}
