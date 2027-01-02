import assert from "node:assert/strict";
export async function verifyKonanDownUCancel({p,cdp,wait,read}){
 const J="Numpad1",U="Numpad4",D="ArrowDown",W="ArrowUp";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:await Promise.all(keys.map(async(k,i)=>({id:7+i,...await point(k)})))});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"actual direction before distance",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk released");};
 const floorAndOrder=async()=>{
  let f=(await read()).f;
  if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"target walks off source rooftop",4);await p.keyboard.up(dir);await wait(w=>w.f.p1.pose==="idle","target floor");}
  f=(await read()).f;if(f.p1.x>f.p2.x){await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.x>w.f.p1.x+70,"actual K crossing",4);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K crosses to floor");}
 };
 await p.evaluate(async()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const M=await import("./core/original-stock-konan.mjs"),F=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,F);
  const K=e.fields,named=[["#89",K.konanDownU.sound(444)],["#283",K.konanDownU.sound(450)],["#29",K.konanType6.voice],["#163",K.konanUpJ.sound(331)],["#166",K.konanUpJ.sound(333)],["#197",K.konanGroundU.sound(392)],["#138",K.konanGroundU.sound(398)],["#6",K.konanType5.audio]].filter(([,b])=>b?.getChannelData).map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const impact=K.konanType6.readImpact(0).image,impactSize=[impact.width,impact.height];e.dispose();F.dispose();
  window.konanDUCancel={child:[],root:0,heavy:0,up:0,u:0,magic:0,break:0,pcm:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){const out=draw.call(this,image,...a);if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===80)konanDUCancel.root++;
   if(image.width===175&&image.height===948){const r=bvnStockTrainingFightEvidence?.rows?.at(-1)?.p2;konanDUCancel.child.push([r?.frame??0,r?.konanDownUChildren?.[0]?.frame??0]);}
   if(image.width===impactSize[0]&&image.height===impactSize[1]&&this.globalCompositeOperation==="lighter")konanDUCancel.heavy++;
   if(image.width===512&&image.height===2023)konanDUCancel.u++;
   if(image.width===512&&image.height===1150)konanDUCancel.up++;
   if(image.width===59&&image.height===185&&this.globalCompositeOperation==="lighter")konanDUCancel.magic++;
   if(image.width===756&&image.height===756&&this.globalCompositeOperation==="lighter")konanDUCancel.break++;
  }return out;};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of named)if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanDUCancel.pcm.push(n);return start.apply(this,args);};
 });
 for(const route of ["up-near","u-near-evade","u-reverse-touch","early-late"]){
  const upper=route==="up-near",reverse=route==="u-reverse-touch",outside=route==="early-late",evade=route==="u-near-evade";
  if(evade)await walk("ArrowLeft",g=>g<32);
  if(reverse||outside)await walk("ArrowRight",g=>g>230);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanDUCancel.child.length,konanDUCancel.root,konanDUCancel.heavy,konanDUCancel.up,konanDUCancel.u,konanDUCancel.pcm.length,konanDUCancel.magic,konanDUCancel.break,rooftopObserved.formats.length]);
  if(evade)await p.keyboard.down("KeyK");
  if(reverse)await touch([D,U]);else{await p.keyboard.down(D);await p.keyboard.down(U);}
  await wait(w=>[442,443].includes(w.f.p2.frame),"actual down U",4);
  if(reverse)await touch([]);else{await p.keyboard.up(U);await p.keyboard.up(D);}
  if(evade)await p.keyboard.up("KeyK");
  const birth=(await wait(w=>w.f.p2.konanDownUChildren?.some(q=>q.frame===2),"child birth",4)).f;
  if(outside){
   await wait(w=>w.f.p2.frame===455,"before original grant",4);await p.keyboard.down(W);await p.keyboard.down(J);await p.clock.runFor(16);await p.keyboard.up(J);await p.keyboard.up(W);
   await wait(w=>w.f.p2.frame===466,"after original endAct",4);await p.keyboard.down(U);await p.clock.runFor(16);await p.keyboard.up(U);
  }else{
   await wait(w=>w.f.p2.frame===(reverse||evade?465:457),"original F457–465 grants",4);
   if(reverse)await touch([U]);else{if(upper)await p.keyboard.down(W);await p.keyboard.down(upper?J:U);}
   await wait(w=>[upper?329:390,upper?330:391].includes(w.f.p2.frame),"real granted action",4);
   if(reverse)await touch([]);else{await p.keyboard.up(upper?J:U);if(upper)await p.keyboard.up(W);}
  }
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.p2.konanDownUChildren?.length,"child retires and both recover",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],hits=rows.flatMap(r=>r.contacts),children=rows.flatMap(r=>r.p2.konanDownUChildren??[]),first=children[0],
   cancel=rows.find(r=>r.p2.frame===(upper?329:390)||r.p2.frame===(upper?330:391)),retire=rows.find((r,i)=>i>0&&rows[i-1].p2.konanDownUChildren?.length&&!r.p2.konanDownUChildren?.length);
  const {paint,root,heavy,up,u,pcm,magic,breakFx,sounds}=await p.evaluate(([c,r,h,a,b,n,m,br,so])=>({paint:konanDUCancel.child.slice(c),root:konanDUCancel.root-r,heavy:konanDUCancel.heavy-h,up:konanDUCancel.up-a,u:konanDUCancel.u-b,pcm:konanDUCancel.pcm.slice(n),magic:konanDUCancel.magic-m,breakFx:konanDUCancel.break-br,sounds:rooftopObserved.formats.slice(so)}),observed);
  console.log(JSON.stringify({route,frames,hits,birth:[birth.p1.x,birth.p1.y,birth.p2.y,birth.p2.facing,first],sameChild:cancel?.p2.konanDownUChildren?.[0],retire:retire?.p2.frame,outsideKeys:rows.filter(r=>r.p2.frame>=455&&r.p2.frame<474&&(r.p2.j||r.p2.u)).map(r=>[r.p2.frame,!!r.p2.j,!!r.p2.u]),child:paint.length,overlapPaint:paint.filter(([f])=>upper?f>=329&&f<373:f>=390&&f<428).length,root,heavy,up,u,pcm,magic,breakFx,sounds,qi:rows.at(-1).p2.qi,energy:rows.at(-1).p2.energy}));
  assert.equal(first.symbol,282);assert.equal(first.frame,2);assert.equal(first.y,birth.p2.y-42.05);assert(Math.abs(first.x-birth.p1.x)<8);
  assert.equal(new Set(children.map(q=>q.id)).size,1);assert.deepEqual([...new Set(children.map(q=>q.frame))],Array.from({length:28},(_,i)=>i+2));assert(children.every(q=>q.x===first.x&&q.y===first.y&&q.facing===first.facing));
  assert.equal(pcm.filter(n=>n==="#89").length,1);assert.equal(pcm.filter(n=>n==="#283").length,1);assert.equal(pcm.filter(n=>n==="#29").length,evade?0:1);
  const childHits=hits.filter(h=>h.id==="zh2");assert.equal(childHits.length,evade?0:1);if(evade){assert.equal(heavy,0);assert(rows.filter(r=>r.p2.konanDownUChildren?.some(q=>[3,4].includes(q.frame))).every(r=>r.p1.y+.5<first.y-32.5));}else{assert.equal(childHits[0].detachedSymbol,282);assert.equal(childHits[0].hpBefore-childHits[0].hpAfter,70);assert.equal(childHits[0].sourceFrame,3);assert(heavy>0);}assert(root>0&&paint.length>20);
  assert.equal(rows.at(-1).p2.qi,300);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(outside){assert(!cancel&&frames.includes(466)&&frames.includes(473));assert(rows.some(r=>r.p2.j&&[455,456].includes(r.p2.frame)));assert(rows.some(r=>r.p2.u&&r.p2.frame>=466&&r.p2.frame<474));assert.deepEqual(hits.map(h=>h.id),["zh2"]);assert.equal(retire.p2.frame,1);}
  else{
   assert(cancel?.p2.konanDownUChildren?.[0]?.id===first.id);assert.equal(cancel.p2.konanDownUChildren[0].hit,!evade);assert(retire.p2.frame>cancel.p2.frame&&retire.p2.frame<cancel.p2.frame+30);
   assert(paint.some(([f])=>upper?f>=329&&f<373:f>=390&&f<428));
   assert(upper?frames.includes(372):frames.includes(427));
   for(const cue of upper?["#163","#166"]:["#197","#138"])assert.equal(pcm.filter(n=>n===cue).length,1);
   if(reverse){assert.equal(first.facing,1);assert.deepEqual(hits.map(h=>h.id),["zh2"]);assert(u>20);}
   else{const own=hits.filter(h=>h.id===(upper?"kj2":"zh1"));assert(own.length>0);assert(hits.every(h=>h.id==="zh2"||h.id===(upper?"kj2":"zh1")));assert(upper?magic>0&&up>20:breakFx>0&&u>20);assert.equal(upper?sounds.filter(f=>f.join()==="22050,1,16128").length:pcm.filter(n=>n==="#6").length,own.length);}
  }
  await wait(w=>w.f.p1.hp===1000,"practice restore");await floorAndOrder();
 }
 await walk("ArrowRight",g=>g>200);
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"base K regression",4);await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K lands");
 await walk("ArrowLeft",g=>g<32);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"base J enters",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"base J still contacts");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"base J restored");
}
