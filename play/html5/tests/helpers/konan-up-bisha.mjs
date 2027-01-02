import assert from "node:assert/strict";
export async function verifyKonanUpperBisha({p,cdp,read,wait}){
 const J="Numpad1",I="Numpad5",L="Numpad3",U="Numpad4",left="ArrowLeft",right="ArrowRight",up="ArrowUp",down="ArrowDown";
 const at=async(fn,label,step=5)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=()=>at(f=>f.p1.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p2.qi===300,"practice full restore",60);
 const point=async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 const walk=async(key,pred)=>{await p.keyboard.down(key);await at(f=>f.p2.pose==="walk"&&f.p2.facing===(key===right?1:-1),"native Konan walk");await at(pred,"actual distance",8);await p.keyboard.up(key);await at(f=>f.p2.pose==="idle","release walk");};
 async function floorAndOrder(){
  let f=await safe();
  if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await at(q=>q.p1.y===570,"real target platform exit");await p.keyboard.up(dir);await at(q=>q.p1.pose==="idle","target floor");}
  f=(await read()).f;
  if(f.p1.x>f.p2.x){await p.keyboard.down(right);await p.keyboard.down("Numpad2");await at(q=>q.p2.x>q.p1.x+70,"real K crossing");await p.keyboard.up("Numpad2");await p.keyboard.up(right);await at(q=>q.p2.pose==="idle"&&q.p2.y===570,"actual cross lands");}
 }
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),F=await import("./core/original-naruto-j1-fx.mjs"),{getOriginalKonAudioBuffers}=await import("./core/original-kon-audio.mjs"),first=await E.loadOriginalKonanFirstJ(),e=await E.loadKonanTrainingExtras(undefined,first),k=e.fields,fx=await F.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"});
  if(!E.isOriginalKonanUpperBisha(k.konanUpperBisha)||!F.isVerifiedOriginalNarutoJ1Fx(fx))throw Error("missing original upper bisha");
  const pack=k.konanUpperBisha,spec=pack.attacker(),marks=[[8,getOriginalKonAudioBuffers(k.konanBishaAudio)[8]],[163,pack.sound(682)],[96,pack.sound(684)],[283,pack.sound("child20")],[3,fx.audio.hit],[29,k.konanType6.voice]].map(([i,b])=>[i,b.sampleRate,Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice())]);
  e.dispose();first.dispose();fx.dispose();
  const drawn=window.upperProof={root:0,child:0,rot:0,face:0,light:0,heavy:0,fly:0,sounds:[],touch:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  document.addEventListener("touchstart",e=>{if(e.isTrusted)drawn.touch.push(e.touches.length);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){
    if(im.width===512&&im.height===102)drawn.root++;
    if(im.width===252&&im.height===1408){drawn.child++;if(Math.abs(this.getTransform().b)>.1&&Math.abs(this.getTransform().c)>.1)drawn.rot++;}
    if(im.width===169&&im.height===120&&args[2]===254&&args[3]===180)drawn.face++;
    if(im.width===59&&im.height===184&&this.globalCompositeOperation==="lighter")drawn.light++;
    if(im.width===283&&im.height===2547&&this.globalCompositeOperation==="lighter")drawn.heavy++;
    if(im.width===101&&im.height===649)drawn.fly++;
   }
   return draw.call(this,im,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [id,hz,pcm] of marks)if(b.sampleRate===hz&&b.length===pcm[0].length&&b.numberOfChannels===pcm.length&&pcm.every((a,d)=>b.getChannelData(d).every((x,i)=>x===a[i])))drawn.sounds.push(id);return start.apply(this,args);};
 });
 const media=()=>p.evaluate(()=>({...upperProof,sounds:upperProof.sounds.length,touch:upperProof.touch.length})),delta=m=>p.evaluate(m=>({draw:["root","child","rot","face","light","heavy","fly"].map(k=>upperProof[k]-m[k]),sounds:upperProof.sounds.slice(m.sounds),touch:upperProof.touch.slice(m.touch)}),m);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 for(const route of ["idle","touch-moving","瞬步","招2"]){
  await floorAndOrder();
  if(route!=="idle"){
   const f=(await read()).f;
   if(f.p2.x-f.p1.x<280)await walk(right,q=>q.p2.x-q.p1.x>280);
   await walk(left,q=>q.p2.x-q.p1.x<330);
  }
  if(route==="瞬步"){
   await p.keyboard.down(L);await at(f=>f.p2.frame===30&&f.p2.active==="dash","source L grant F30");await p.keyboard.up(L);
  }
  if(route==="招2"){
   await p.keyboard.down(down);await p.keyboard.down(U);await at(f=>[442,443].includes(f.p2.frame),"source lower U");await p.keyboard.up(U);await p.keyboard.up(down);
   await at(f=>f.p2.frame===457&&f.p2.konanDownUChildren?.length,"real down U upper-bisha grant");
  }
  const b=(await read()).f,t=b.tick,m=await media(),beforeHP=b.p1.hp;
  if(route==="touch-moving"){
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(up,7),await point(I,8)]});await at(f=>f.p2.konanBisha?.kind==="upper","trusted actual W+I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }else{
   await p.keyboard.down(up);await p.keyboard.down(I);await at(f=>f.p2.konanBisha?.kind==="upper","keyboard actual W+I");await p.keyboard.up(I);await p.keyboard.up(up);
  }
  if(route==="touch-moving"){
   await at(f=>f.p2.frame===681,"cut-in releases original target");await p.keyboard.down("KeyA");
   await at(f=>f.contacts.some(h=>h.detachedSymbol===397),"moving target receives first actual child hit");await p.keyboard.up("KeyA");
  }
  await at(f=>f.p2.pose==="idle"&&!f.p2.konanUpperBishaChildren?.length,"root and child actual completion",10);
  const rows=await trace(t),first=rows.find(r=>r.p2.konanBisha?.kind==="upper"),frozen=rows.filter(r=>r.p2.konanBisha?.casterOnly&&!r.worldRan),children=rows.flatMap(r=>(r.p2.konanUpperBishaChildren??[]).map(q=>[q.frame,q.x,q.y,r.p1.x,r.p1.y,r.p2.frame])),hits=rows.flatMap(r=>r.contacts).filter(h=>h.detachedSymbol===397),out=await delta(m);
  console.log(JSON.stringify({route,source:[b.p2.frame,b.p2.qi,b.p2.x,b.p1.x,beforeHP],first:first?.p2,exclusive:frozen.length,exclusiveFrames:[...new Set(frozen.map(r=>r.p2.frame))],hits,children:[children[0],children.at(-1),new Set(children.map(q=>q[1])).size],media:out}));
  assert(first&&first.p2.qi===b.p2.qi-100&&first.p2.actionState===12);assert.equal(first.p2.konanBisha.from,route==="touch-moving"?"idle":route);
  if(route==="touch-moving"){assert(out.touch.includes(2));assert(new Set(children.map(q=>q[1])).size>1,"target actually moved");}
  assert.equal(new Set(frozen.map(r=>r.world)).size,1);assert(frozen.length>=24);assert.equal(frozen.at(-1).p2.frame,680);assert(rows.some(r=>r.p2.frame===729&&r.p2.actionState===40));
  assert.deepEqual([...new Set(children.map(q=>q[0]))],Array.from({length:40},(_,i)=>i+2));assert(children.every(q=>q[1]===q[3]&&q[2]===q[4]));
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore-h.hpAfter]),[["sbs",3,10],["sbs",7,10],["sbs",11,10],["sbs1",22,150]]);
  assert(out.draw.slice(0,6).every(x=>x>0));assert.deepEqual(out.sounds.filter(x=>[8,163,96,283].includes(x)),[8,163,96,283]);assert.equal(out.sounds.filter(x=>x===3).length,3);assert.equal(out.sounds.filter(x=>x===29).length,1);
 }
 await floorAndOrder();await walk(left,f=>f.p2.x-f.p1.x<29);await p.keyboard.down(J);await at(f=>f.p2.active==="candidate-j","old original ground J");await p.keyboard.up(J);await at(f=>f.p1.hp===980,"original ordinary hit after upper");await safe();
}
