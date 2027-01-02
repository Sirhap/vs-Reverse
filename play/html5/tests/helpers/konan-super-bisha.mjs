import assert from "node:assert/strict";
export async function verifyKonanSuperBisha({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1",I="Numpad5",left="ArrowLeft",right="ArrowRight";
 const at=async(fn,label,step=5)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=()=>at(f=>f.p1.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p2.qi===300,"practice restore",60);
 const button=async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 const touch=async keys=>cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:await Promise.all(keys.map((k,i)=>button(k,9+i)))});
 const hold=async(key,t)=>{if(t)await touch([key]);else await p.keyboard.down(key);};
 const release=async(key,t)=>{if(t)await touch([]);else await p.keyboard.up(key);};
 const walk=async(key,fn)=>{await p.keyboard.down(key);await at(f=>f.p2.pose==="walk"&&f.p2.facing===(key===right?1:-1)&&fn(f),"native signed approach",8);await p.keyboard.up(key);await at(f=>f.p2.pose==="idle","released walk");};
 async function floor(){
  let f=await safe();for(const [seat,keys] of [["p1",["KeyA","KeyD"]],["p2",[left,right]]])if(f[seat].y<570){
   const dir=f[seat].x<500?keys[1]:keys[0];await p.keyboard.down(dir);await at(q=>q[seat].y===570,"real platform exit",16);await p.keyboard.up(dir);f=await safe();
  }
  return f;
 }
 async function position(face,distance){
  let f=await floor();const side=q=>(q.p1.x-q.p2.x)*face;
  if(Math.abs(f.p1.x-400)>8){
   if(f.p1.x<400&&f.p2.x<620)await walk(right,q=>q.p2.x>620);
   if(f.p1.x>400&&f.p2.x>180)await walk(left,q=>q.p2.x<180);
   f=(await read()).f;const dir=f.p1.x<400?"KeyD":"KeyA";await p.keyboard.down(dir);await at(q=>dir==="KeyD"?q.p1.x>=398:q.p1.x<=402,"native target reset from impact travel",8);await p.keyboard.up(dir);f=await safe();
  }
  if(side(f)<0){const dir=face===1?left:right;await p.keyboard.down(dir);await p.keyboard.down(K);await at(q=>side(q)>65,"real K crossing");await p.keyboard.up(K);await p.keyboard.up(dir);f=await floor();}
  if(side(f)<distance+12)await walk(face===1?left:right,q=>side(q)>distance+14);
  await walk(face===1?right:left,q=>side(q)<=distance+2);
  f=(await read()).f;assert.equal(f.p2.facing,face);assert(side(f)>distance-14&&side(f)<distance+8);
 }
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),{loadOriginalFirstJFx}=await import("./core/original-first-j-fx.mjs"),first=await E.loadOriginalKonanFirstJ(),e=await E.loadKonanTrainingExtras(undefined,first),k=e.fields,pack=k.konanSuperBisha,old=k.konanAirBisha,fx=await loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"});
  if(!E.isOriginalKonanSuperBisha(pack))throw Error("missing verified super bisha");
  const marks=[[4,k.konanSuperFlash.audio],[410,pack.sound(796)],[357,pack.sound(824)],[197,pack.sound(887)],[476,old.sound(898)],[27,fx.audio.hit],[6,k.konanType5.audio]].map(([i,b])=>[i,b.sampleRate,Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice())]);
  const can=new OffscreenCanvas(169,120),cc=can.getContext("2d",{willReadFrequently:true});cc.drawImage(old.face("bisha"),0,0);const rgba=cc.getImageData(0,0,169,120).data;
  e.dispose();first.dispose();fx.dispose?.();
  const drawn=window.superBishaProof={prefix:0,tail:0,screen:0,face:0,exactFace:0,flash:0,white:0,hit1:0,hit5:0,signs:[],sounds:[],touch:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,fill=CanvasRenderingContext2D.prototype.fillRect;
  document.addEventListener("touchstart",e=>{if(e.isTrusted)drawn.touch.push(e.touches.length);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){
   if(im.width===202&&im.height===3893){drawn.prefix++;drawn.signs.push(Math.sign(this.getTransform().a));}
   if(im.width===267&&im.height===5310){drawn.tail++;if(this.globalCompositeOperation==="screen"&&Math.abs(this.getTransform().b)>.1&&Math.abs(this.getTransform().c)>.1)drawn.screen++;}
   if(im.width===941&&im.height===1166&&this.globalCompositeOperation==="lighter")drawn.flash++;
   if(im.width===169&&im.height===120&&args[2]===254&&args[3]===180){drawn.face++;cc.clearRect(0,0,169,120);cc.drawImage(im,0,0);const pixels=cc.getImageData(0,0,169,120).data,deltas=[null,null,null];let same=true,count=0;
    for(let i=0;i<rgba.length;i+=4){if(pixels[i+3]!==rgba[i+3]){same=false;break;}if(rgba[i+3]!==255)continue;count++;for(let c=0;c<3;c++)if(pixels[i+c]<255){const d=pixels[i+c]-rgba[i+c];if(d<0||deltas[c]!=null&&deltas[c]!==d)same=false;else deltas[c]=d;}}
    if(same&&count>100&&deltas.some(x=>x!=null)){for(let i=0;i<rgba.length&&same;i+=4)if(rgba[i+3]===255)for(let c=0;c<3;c++)if(deltas[c]!=null&&pixels[i+c]!==Math.min(255,rgba[i+c]+deltas[c]))same=false;if(same)drawn.exactFace++;}}
   if(im.width===116&&im.height===605&&this.globalCompositeOperation==="lighter")drawn.hit1++;
   if(im.width===756&&im.height===756&&this.globalCompositeOperation==="lighter")drawn.hit5++;
  }return draw.call(this,im,...args);};
  CanvasRenderingContext2D.prototype.fillRect=function(...args){if(this.canvas.id==="duel"&&this.fillStyle==="#ffffff"&&this.globalCompositeOperation==="lighter"&&this.globalAlpha<=.31)drawn.white++;return fill.apply(this,args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [id,hz,pcm] of marks)if(b.sampleRate===hz&&b.length===pcm[0].length&&b.numberOfChannels===pcm.length&&pcm.every((a,d)=>b.getChannelData(d).every((x,i)=>x===a[i])))drawn.sounds.push([id,bvnStockTrainingFightEvidence.rows.at(-1)?.tick]);return start.apply(this,args);};
 });
 const keys=["prefix","tail","screen","face","exactFace","flash","white","hit1","hit5"];
 const snap=()=>p.evaluate(()=>({...superBishaProof,signs:superBishaProof.signs.length,sounds:superBishaProof.sounds.length,touch:superBishaProof.touch.length})),delta=m=>p.evaluate(({m,keys})=>({draw:keys.map(k=>superBishaProof[k]-m[k]),signs:[...new Set(superBishaProof.signs.slice(m.signs))],sounds:superBishaProof.sounds.slice(m.sounds),touch:superBishaProof.touch.slice(m.touch)}),{m,keys});
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),S="ArrowDown",L="Numpad3",wanted=process.env.BVN_KONAN_SUPER_BISHA_ROUTES?.split(",");
 async function superInput(t){if(t)await touch([S,I]);else{await p.keyboard.down(S);await p.keyboard.down(I);}await at(f=>f.p2.konanBisha?.kind==="super","source S+I at 300",4);if(t)await touch([]);else{await p.keyboard.up(I);await p.keyboard.up(S);}}
 for(const [route,face,dist,t] of [["left",-1,35,false],["right",1,55,true],["far",1,300,false],["dash",-1,100,false],["j2",-1,60,false],["downj",1,65,true],["guard",-1,35,false],["guard-recovery",1,28,true],["walk-guard",-1,65,false]].filter(r=>!wanted||wanted.includes(r[0]))){
  await position(face,dist);
  const initial=(await read()).f,tick=initial.tick,m=await snap();
  if(route==="dash"){await hold(L,false);await at(f=>f.p2.konanDash?.frame===30,"source dash F30",4);await release(L,false);}
  if(route==="j2"){await hold(J,false);await at(f=>[161,162].includes(f.p2.frame),"J1",4);await release(J,false);await at(f=>f.p2.frame===169,"source J1→J2",4);await hold(J,false);await at(f=>[187,188].includes(f.p2.frame),"J2",4);await release(J,false);await at(f=>f.p2.frame===199,"source J2 F199",4);}
  if(route==="downj"){await touch([S,J]);await at(f=>[269,270].includes(f.p2.frame),"true touch down J",4);await touch([]);await at(f=>f.p2.frame===277,"source lower J F277",4);}
  if(route==="guard"||route==="guard-recovery"){
   await p.keyboard.down(S);await at(f=>f.p2.konanDefense?.active&&f.p2.frame===931,"original warm defense",4);
   if(route==="guard-recovery"){
    await p.keyboard.down("KeyJ");const hit=await at(f=>f.p2.konanDefense?.hiting&&f.p2.hp===998,"real P1 front guard contact",4);await p.keyboard.up("KeyJ");
    await p.keyboard.down(I);await at(f=>f.worldRan&&f.p2.konanDefense?.hiting&&f.p2.konanSuperInput,"real fresh I in source defense hold",4);await p.keyboard.up(I);
    await at(f=>f.p2.konanDefense&&!f.p2.konanDefense.hiting,"original guard hold clears",4);await p.keyboard.up(S);
    await at(f=>f.p2.frame===934,"original F934 recovery grant",4);
    const before=await trace(hit.tick-1);assert(before.some(r=>r.worldRan&&r.p2.konanDefense?.hiting&&r.p2.konanSuperInput));assert(before.every(r=>!r.p2.konanBisha&&r.p2.qi===300));
    assert(before.flatMap(r=>r.contacts).some(x=>x.attacker==="p1"&&x.kind==="block"&&x.chip===2&&x.holdAnimation===5));
   }
  }
  if(route==="walk-guard"){await p.keyboard.down(left);await at(f=>f.p2.pose==="walk"&&f.p2.frame>=10&&f.p2.frame<=22,"original walking before guard",4);}
  const source=(await read()).f;
  await superInput(t);
  if(route==="walk-guard")await p.keyboard.up(left);
  await at(f=>f.p2.pose==="idle"&&!f.p2.konanBisha,"original real floor callback and stand",8);
  const rows=await trace(tick),cast=rows.filter(r=>r.p2.konanBisha?.kind==="super"),first=cast[0],exclusive=cast.filter(r=>r.p2.konanBisha.casterOnly&&!r.worldRan),prefix=cast.find(r=>r.p2.frame===824),land=cast.find(r=>r.p2.konanBisha.tailEvent==="floor"),dive=cast.find(r=>r.p2.frame===888),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"&&["cbs1","cbs"].includes(h.id)),out=await delta(m);
  console.log(JSON.stringify({route,face,source:[source.p2.frame,source.p2.x,source.p2.y,source.p2.qi],entry:[first?.p2.frame,first?.p2.qi,first?.p2.konanBisha.from],exclusive:exclusive.length,exclusiveFrames:[...new Set(exclusive.map(r=>r.p2.frame))],zoom:[...new Set(exclusive.map(r=>r.konanCamera?.zoom))],rise:prefix?.p2,landing:land?.p2,finalCamera:rows.at(-1)?.konanCamera,hits,media:out}));
  assert(first&&first.p2.qi===0&&first.p2.actionState===13&&first.p2.konanBisha.from===({dash:"瞬步",j2:"砍2",downj:"砍技1",guard:"防御","guard-recovery":"防御","walk-guard":"防御"}[route]??"idle"));
  if(route==="walk-guard"){const pre=rows.filter(r=>r.tick<first.tick);assert(pre.some(r=>r.p2.frame>=928&&r.p2.frame<=931&&r.p2.konanDefense&&r.p2.qi===300));}
  if(["guard","guard-recovery","walk-guard"].includes(route))assert(!first.p2.konanDefense);
  assert(exclusive.length>=66&&exclusive.length<=68);assert.equal(new Set(exclusive.map(r=>r.world)).size,1);assert(exclusive.every(r=>r.konanCamera.zoom===3.5));assert.deepEqual([...new Set(exclusive.map(r=>r.p2.frame).filter(f=>f>=790))],Array.from({length:33},(_,i)=>790+i));assert.equal(exclusive.at(-1).p2.frame,822);
  assert(prefix.p2.vecY===-20&&prefix.p2.konanBisha.isApplyG===false&&cast.some(r=>r.p2.frame===882&&r.p2.y<460&&r.p2.vecY===0));
  assert(dive&&dive.p2.vecX===15*face&&dive.p2.vecY===25&&dive.p2.actionState===13&&dive.p2.konanBisha.isApplyG===false);
  assert(land&&land.p2.konanBisha.jumpTimes===2&&land.p2.konanBisha.airHitTimes===1&&land.p2.konanBisha.isApplyG===true&&land.p2.actionState===13&&cast.some(r=>r.p2.frame===904&&r.p2.actionState===40));
  assert(rows.at(-1).konanCamera.zoom<3.5);assert(out.draw.slice(0,7).every(n=>n>0)&&out.signs.includes(face));
  assert.deepEqual(out.sounds.filter(x=>[4,410,357,197,476].includes(x[0])).map(x=>x[0]),[4,410,357,197,476]);
  if(t)assert(out.touch.includes(2));
  if(route==="far"){assert.equal(hits.length,0);assert.equal(out.draw[7],0);assert.equal(out.draw[8],0);}
  else{const low=hits.filter(x=>x.id==="cbs1"),end=hits.filter(x=>x.id==="cbs");assert(low.length>2&&low.every(h=>h.hpBefore-h.hpAfter===20&&h.hitType===1&&h.hurtVelocity.x===0));assert.equal(end.length,1);assert.equal(end[0].hpBefore-end[0].hpAfter,250);assert(out.draw[7]>0&&out.draw[8]>0);assert(out.sounds.filter(x=>x[0]===27).length>=low.length);assert.equal(out.sounds.filter(x=>x[0]===6).length,1);}
  await safe();
 }
 if(!wanted||wanted.includes("walk-expired")||wanted.includes("left")){
  await position(-1,200);await p.keyboard.down(left);const before=await at(f=>f.p2.pose==="walk"&&f.p2.frame>=10&&f.p2.frame<=22,"original walk before fresh S+I",4);
  await p.keyboard.down(S);await p.keyboard.down(I);const guard=await at(f=>f.p2.konanDefense&&f.p2.frame>=928&&f.p2.frame<=931,"original guard must precede super grant",4);
  await p.keyboard.up(S);await p.keyboard.up(left);await p.clock.runFor(180);await p.keyboard.down(S);
  await at(f=>f.p2.konanDefense?.active&&f.p2.qi===300,"expired I can only guard",4);await p.clock.runFor(180);await p.keyboard.up(I);await p.keyboard.up(S);await safe();
  const refused=await trace(before.tick);assert(refused.some(r=>r.p2.konanDefense&&r.p2.frame>=928&&r.p2.frame<=931)&&refused.every(r=>!r.p2.konanBisha&&r.p2.qi===300),"I released from S before grant, later expired I cannot consume 300 or release to neutral");
  console.log(JSON.stringify({route:"real moving fresh I expires before guard grant",source:before.p2.frame,firstGuard:guard.p2.frame,frames:[...new Set(refused.map(r=>r.p2.frame))],qi:[...new Set(refused.map(r=>r.p2.qi))]}));
 }
 // The original moving floor authorizes normal I and W+I directly.
 // These are not SUPER's walk→guard continuation. Use true same-direction
 // held walking then fresh I; existing B/C routes establish their full media.
 if(!wanted||wanted.includes("walk-normal-up"))for(const [kind,face,dist] of [["normal",-1,40],["upper",1,50]]){
  await position(face,dist);const dir=face===1?right:left;await p.keyboard.down(dir);
  const source=await at(f=>f.p2.pose==="walk"&&f.p2.frame>=10&&f.p2.frame<=22,"original walking before "+kind,4),m=await snap();
  if(kind==="upper")await p.keyboard.down("ArrowUp");await p.keyboard.down(I);
  const cast=await at(f=>f.p2.konanBisha?.kind===kind,"original moving "+kind+" I",4);
  assert.equal(cast.p2.konanBisha.from,"walk");assert.equal(cast.p2.qi,200);assert(cast.p2.frame===(kind==="normal"?599:665)||cast.p2.frame===(kind==="normal"?600:666));
  await p.keyboard.up(I);if(kind==="upper")await p.keyboard.up("ArrowUp");await p.keyboard.up(dir);
  await at(f=>f.p2.pose==="idle"&&!f.p2.konanBisha,"original "+kind+" returns",8);
  const rows=await trace(source.tick),frames=[...new Set(rows.filter(r=>r.p2.konanBisha?.kind===kind).map(r=>r.p2.frame))],out=await delta(m),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  assert(!rows.some(r=>r.p2.konanDefense));assert(frames.includes(kind==="normal"?615:681));assert(frames.includes(kind==="normal"?627:729));
  assert(rows.some(r=>r.p2.konanBisha?.casterOnly&&!r.worldRan));if(kind==="upper")assert(rows.some(r=>r.p2.konanUpperBishaChildren?.length));
  console.log(JSON.stringify({route:"walk-"+kind,source:[source.p2.frame,source.p2.qi],entry:[cast.p2.frame,cast.p2.qi,cast.p2.konanBisha.from],frames,hits,sharedPCM:out.sounds}));await safe();
 }
 // Native runner follows with reverse J, counter and title. Reposition both
 // actors using the real controls; final fly movement can cross the caster.
 await position(-1,26);await hold(J,false);await at(f=>f.p2.active==="candidate-j","old ordinary J after super",4);await release(J,false);await at(f=>f.p1.hp===980,"ordinary J hits after super");await safe();await position(-1,26);

}
