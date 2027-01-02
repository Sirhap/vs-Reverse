import assert from "node:assert/strict";
export async function verifyKonanDownU({p,cdp,wait,read}){
 const J="Numpad1",U="Numpad4",D="ArrowDown";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const points=[{id:7,...await point(D)},{id:8,...await point(U)}],touch=press=>cdp.send("Input.dispatchTouchEvent",{type:press?"touchStart":"touchEnd",touchPoints:press?points:[]});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real direction before distance",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk ends");};
 const pressJ=async(entry)=>{await p.keyboard.down(J);await wait(w=>[entry,entry+1].includes(w.f.p2.frame),"original J action entry "+entry,4);await p.keyboard.up(J);};
 const floorAndOrder=async()=>{
  let f=(await read()).f;
  if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"target walks off source rooftop",4);await p.keyboard.up(dir);await wait(w=>w.f.p1.pose==="idle","target floor");}
  f=(await read()).f;if(f.p1.x>f.p2.x){await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.x>w.f.p1.x+70,"actual K crossing",4);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K crosses to floor");}
 };
 await p.evaluate(async()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const M=await import("./core/original-stock-konan.mjs"),F=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,F);
  if(!M.isOriginalKonanDownU(e.fields.konanDownU))throw Error("No original down U");
  const impact=e.fields.konanType6.readImpact(0).image,impactSize=[impact.width,impact.height];
  const named=[["#89",e.fields.konanDownU.sound(444)],["#283",e.fields.konanDownU.sound(450)],["#29",e.fields.konanType6.voice]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);e.dispose();F.dispose();
  window.konanDU={root:0,child:0,heavy:0,pcm:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){const out=draw.call(this,image,...a);if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===80)konanDU.root++;
   if(image.width===175&&image.height===948)konanDU.child++;
   if(image.width===impactSize[0]&&image.height===impactSize[1]&&this.globalCompositeOperation==="lighter")konanDU.heavy++;
  }return out;};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of named)if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanDU.pcm.push(n);return start.apply(this,args);};
 });
 for(const route of ["near","far-touch","evasion","j3-grant"]){
  if(route!=="near")await walk("ArrowRight",g=>g>220);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanDU.root,konanDU.child,konanDU.heavy,konanDU.pcm.length]);
  if(route==="j3-grant"){await pressJ(161);await wait(w=>w.f.p2.frame===169,"J2 grant",4);await pressJ(187);await wait(w=>w.f.p2.frame===199,"J3 grant",4);await pressJ(225);await wait(w=>w.f.p2.frame===239,"original J3 grants down U",4);}
  if(route==="evasion"){await p.keyboard.down("KeyD");await p.keyboard.down("KeyK");}
  if(route==="far-touch")await touch(true);else{await p.keyboard.down(D);await p.keyboard.down(U);}
  await wait(w=>[442,443].includes(w.f.p2.frame),"actual S+U entry",4);
  if(route==="far-touch")await touch(false);else{await p.keyboard.up(U);await p.keyboard.up(D);}
  if(route==="evasion")await p.keyboard.up("KeyK");
  const birth=(await wait(w=>w.f.p2.konanDownUChildren?.some(q=>q.frame===2),"detached child birth F450",4)).f;
  if(route==="evasion"){await wait(w=>w.f.p2.frame>=454,"child's two hit frames elapsed",4);await p.keyboard.up("KeyD");}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.p2.konanDownUChildren?.length,"root/child both end",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],hits=rows.flatMap(r=>r.contacts),children=rows.flatMap(r=>r.p2.konanDownUChildren??[]),first=children[0],rootIdle=rows.some(r=>r.p2.frame===1&&r.p2.konanDownUChildren?.length),victim=[...new Set(rows.map(r=>r.p1.actionState))];
  const hitWindow=rows.filter(r=>r.p2.konanDownUChildren?.some(q=>[3,4].includes(q.frame))).map(r=>[r.tick,r.p1.x,r.p1.y]);
  const maxTargetMove=Math.max(...rows.filter(r=>r.tick>=birth.tick).map(r=>Math.abs(r.p1.x-first.x)));
  const {root,child,heavy,pcm}=await p.evaluate(([r,c,h,n])=>({root:konanDU.root-r,child:konanDU.child-c,heavy:konanDU.heavy-h,pcm:konanDU.pcm.slice(n)}),observed);
  console.log(JSON.stringify({route,frames,hits,birth:[birth.p1.x,birth.p1.y,birth.p2.y,birth.p2.facing,first],childFrames:[...new Set(children.map(q=>q.frame))],rootIdle,root,child,heavy,pcm,victim,hitWindow,maxTargetMove,minimumY:Math.min(...rows.map(r=>r.p1.y)),shine:rows.some(r=>r.konanJ3Fx?.cast?.shine===.3),energy:rows.at(-1).p2.energy,qi:rows.at(-1).p2.qi}));
  assert([443,444,450,457,466,473].every(f=>frames.includes(f)));assert.equal(first.symbol,282);assert.equal(first.frame,2);assert(Math.abs(first.x-birth.p1.x)<8,"spawn uses actual rendered target position before body push");assert.equal(first.y,birth.p2.y-42.05);assert.equal(first.facing,birth.p2.facing);assert(rootIdle&&root>20&&child>20);
  assert.equal(new Set(children.map(q=>q.id)).size,1);assert.deepEqual([...new Set(children.map(q=>q.frame))],Array.from({length:28},(_,i)=>i+2));assert(children.every(q=>q.x===first.x&&q.y===first.y&&q.facing===first.facing&&!q.isApplyG&&!q.vecX&&!q.vecY));
  assert(rows.some(r=>r.konanJ3Fx?.cast?.shine===.3));assert(rows.filter(r=>r.p2.frame>=442&&r.p2.frame<474).every(r=>!r.p2.vecX&&r.p2.actionState===(r.p2.frame>=466?40:11)));assert.equal(pcm.filter(n=>n==="#89").length,route==="j3-grant"?2:1);assert.equal(pcm.filter(n=>n==="#283").length,1);assert.equal(rows.at(-1).p2.qi,300);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(route==="evasion"){assert.equal(hits.length,0);assert.equal(heavy,0);assert.equal(pcm.filter(n=>n==="#29").length,0);assert(hitWindow.length>=2&&hitWindow.every(([,x,y])=>y+.5<first.y-32.5),"actual target body is above marker during both active child frames");assert(maxTargetMove>10,"target moves while detached child remains at its birth x");}
  else{assert.equal(hits.length,1);const h=hits[0];assert.equal(h.id,"zh2");assert.equal(h.detachedSymbol,282);assert([3,4].includes(h.sourceFrame));assert.equal(h.hpBefore-h.hpAfter,70);assert.equal(h.hitType,6);assert.equal(h.hitVO.hurtType,0);assert.equal(h.hitVO.hurtTime,600);assert.equal(Math.abs(h.hurtVelocity.x),0);assert.equal(h.hurtVelocity.y,-14);assert(heavy>0);assert.equal(pcm.filter(n=>n==="#29").length,1);assert(victim.includes(21)&&!victim.some(v=>[22,23,24].includes(v)));const idx=rows.findIndex(r=>r.contacts.some(c=>c.id==="zh2"));let n=1;while(rows[idx+n]&&!rows[idx+n].worldRan)n++;assert.equal(n,24);await wait(w=>w.f.p1.hp===1000,"practice restore");}
  if(route==="far-touch")assert.equal(first.facing,1);
  await floorAndOrder();
 }
 await walk("ArrowRight",g=>g>200);
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"base K regression",4);await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K lands");
 await walk("ArrowLeft",g=>g<32);const before=(await read()).f.tick;await pressJ(161);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"old J1 contact");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"old J1 restored");
}
