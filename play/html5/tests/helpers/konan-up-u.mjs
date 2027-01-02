import assert from "node:assert/strict";
export async function verifyKonanUpU({p,cdp,wait,read}){
 const J="Numpad1",U="Numpad4",W="ArrowUp";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const points=[{id:7,...await point(W)},{id:8,...await point(U)}],touch=active=>cdp.send("Input.dispatchTouchEvent",{type:active?"touchStart":"touchEnd",touchPoints:active?points:[]});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real direction",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk release");};
 const floorAndOrder=async()=>{
  let f=(await read()).f;
  if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"target walks off source rooftop",4);await p.keyboard.up(dir);await wait(w=>w.f.p1.pose==="idle","target floor");}
  f=(await read()).f;if(f.p1.x>f.p2.x){await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.x>w.f.p1.x+70,"actual K crossing",4);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"cross to floor");}
 };
 await p.evaluate(async()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const M=await import("./core/original-stock-konan.mjs"),F=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,F);
  const K=e.fields;if(!M.isOriginalKonanUpU(K.konanUpU))throw Error("missing original upper U");
  const named=[["#89",K.konanUpU.sound(500)],["#293",K.konanUpU.sound("child20")],["#25",K.konanCatchFx.audio],["#15",K.konanFire.voice],["#16",K.konanLaunch.floor.audio[16]],["#22",K.konanLaunch.floor.audio[22]]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  e.dispose();F.dispose();window.konanUU={root:0,child:0,catch:0,fire:0,attached:0,tinted:0,pcm:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){const out=draw.call(this,image,...a);if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===204)konanUU.root++;
   if(image.width===162&&image.height===5587)konanUU.child++;
   if(image.width===134&&image.height===630)konanUU.catch++;
   if(image.width===209&&image.height===1773&&this.globalCompositeOperation==="lighter")konanUU.fire++;
   if(image.width===78&&image.height===1235&&this.globalCompositeOperation==="lighter")konanUU.attached++;
   if(this.filter==="brightness(0)")konanUU.tinted++;
  }return out;};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of named)if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanUU.pcm.push(n);return start.apply(this,args);};
 });
 for(const route of process.env.BVN_KONAN_UP_U_PRIORITY?["priority"]:["near","far-touch","walk","evade"]){
  const reverse=route==="far-touch",walking=route==="walk",evade=route==="evade",priority=route==="priority";
  if(reverse||evade)await walk("ArrowRight",g=>g>230);
  if(walking){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"actual walk before upper U",4);}
  const old=(await read()).f,observed=await p.evaluate(()=>{const {pcm,...a}=konanUU;return {...a,pcm:pcm.length};});
  if(priority)await p.keyboard.down("Numpad2");
  if(reverse)await touch(true);else{await p.keyboard.down(W);await p.keyboard.down(U);}
  await wait(w=>[497,498].includes(w.f.p2.frame),"W+U original root",4);
  if(walking)await p.keyboard.up("ArrowLeft");if(priority)await p.keyboard.up("Numpad2");
  if(reverse)await touch(false);else{await p.keyboard.up(U);await p.keyboard.up(W);}
  const birth=(await wait(w=>w.f.p2.konanUpUChildren?.some(q=>q.frame===2),"child F501 birth",4)).f;
  if(evade){await p.keyboard.down("KeyA");await wait(w=>w.f.p2.konanUpUChildren?.some(q=>q.frame===23),"target walks beyond both marker windows",4);await p.keyboard.up("KeyA");}
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.p2.konanUpUChildren?.length,"both original recover and child retires",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],victim=[...new Set(rows.map(r=>r.p1.frame))],children=rows.flatMap(r=>r.p2.konanUpUChildren??[]),first=children[0],hits=rows.flatMap(r=>r.contacts),end=rows.find((r,i)=>i>0&&rows[i-1].p2.konanUpUChildren?.length&&!r.p2.konanUpUChildren?.length);
  const media=await p.evaluate(old=>{const {pcm,...a}=konanUU;return {...Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v-old[k]])),pcm:pcm.slice(old.pcm)};},observed);
  const markers=rows.filter(r=>r.p2.konanUpUChildren?.some(q=>[11,12,13,20,21,22].includes(q.frame))).map(r=>[r.p2.konanUpUChildren[0].frame,r.p1.x,r.p1.y]),hold=rows.filter(r=>r.p1.konanCatchHold!=null);
  console.log(JSON.stringify({route,frames,victim,hits,birth:[birth.p1.x,birth.p1.y,birth.p2.facing,first],children:[...new Set(children.map(c=>c.frame))],retire:end?.p2.frame,hold:hold.map(r=>[r.p1.frame,r.p1.konanCatchHold,r.p1.hitGap]).slice(0,5),markers,media,qi:rows.at(-1).p2.qi,energy:rows.at(-1).p2.energy,attachedFinished:rows.some(r=>r.konanJ3Fx?.attachedFire?.finished),shine:rows.some(r=>r.konanJ3Fx?.fireShine===20)}));
  assert.equal(first.symbol,342);assert.equal(first.frame,2);assert.equal(first.y,birth.p1.y-20);assert(Math.abs(first.x-birth.p1.x)<8);assert.equal(first.facing,birth.p2.facing);
  assert([498,500,501,544,547].every(f=>frames.includes(f)));assert.equal(new Set(children.map(q=>q.id)).size,1);assert.deepEqual([...new Set(children.map(q=>q.frame))],Array.from({length:43},(_,i)=>i+2));
  assert(children.every(q=>q.x===first.x&&q.y===first.y&&q.facing===first.facing&&!q.isApplyG&&!q.vecX&&!q.vecY));assert.equal(end.p2.frame,544);
  assert.equal(media.pcm.filter(n=>n==="#89").length,1);assert.equal(media.pcm.filter(n=>n==="#293").length,1);assert(media.root>20&&media.child>20);
  assert(rows.filter(r=>r.p2.frame>=497&&r.p2.frame<548).every(r=>!r.p2.vecX&&r.p2.actionState===11));
  assert.equal(rows.at(-1).p2.qi,300);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(evade){assert.equal(hits.length,0);assert.equal(media.catch,0);assert.equal(media.fire,0);assert.equal(media.attached,0);assert(!media.pcm.includes("#25")&&!media.pcm.includes("#15"));assert(markers.every(([,x])=>Math.abs(x-first.x)>40));}
  else{
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),[["zh31",11,1000,980,11],["zh3",20,980,900,7]]);
   assert(hits.every(h=>h.detachedSymbol===342));assert.equal(hits[0].hitVO.isBreakDef,true);assert.equal(hits[0].hitVO.hurtTime,400);assert.equal(hits[0].hitVO.hurtType,0);assert.equal(hits[1].hitVO.hurtType,1);assert.equal(hits[1].hurtVelocity.x,10*first.facing);assert.equal(hits[1].hurtVelocity.y,0);
   assert(hold.length>3&&hold.every(r=>r.p1.frame===777));assert([790,795,805,814,823].every(f=>victim.includes(f)));
   assert(media.catch>0&&media.fire>0&&media.attached>0&&media.tinted>0);assert(rows.some(r=>r.konanJ3Fx?.attachedFire?.finished)&&rows.some(r=>r.konanJ3Fx?.fireShine===20));
   for(const cue of ["#25","#15","#16","#22"])assert.equal(media.pcm.filter(n=>n===cue).length,1);
   for(const h of hits){const idx=rows.findIndex(r=>r.contacts.some(c=>c.id===h.id));let n=1;while(rows[idx+n]&&!rows[idx+n].worldRan)n++;assert.equal(n,24);}
   if(reverse)assert.equal(first.facing,1);
   await wait(w=>w.f.p1.hp===1000,"practice recovery");
  }
  await floorAndOrder();
 }
 await walk("ArrowRight",g=>g>200);
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"base K regress",4);await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K lands");
 await walk("ArrowLeft",g=>g<32);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J starts",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"old J hits");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"old J recovered");
}
