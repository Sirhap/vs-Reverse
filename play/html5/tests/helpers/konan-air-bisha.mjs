import assert from "node:assert/strict";
export async function verifyKonanAirBisha({p,cdp,wait,read}){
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
  const E=await import("./core/original-stock-konan.mjs"),{getOriginalKonAudioBuffers}=await import("./core/original-kon-audio.mjs"),first=await E.loadOriginalKonanFirstJ(),e=await E.loadKonanTrainingExtras(undefined,first),k=e.fields,pack=k.konanAirBisha;
  if(!E.isOriginalKonanAirBisha(pack))throw Error("missing verified original air bisha");
  const marks=[[8,getOriginalKonAudioBuffers(k.konanBishaAudio)[8]],[197,pack.sound("750a")],[357,pack.sound("750b")],[163,pack.sound(768)],[476,pack.sound(898)],[6,k.konanType5.audio]].map(([i,b])=>[i,b.sampleRate,Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice())]);
  const can=new OffscreenCanvas(169,120),cc=can.getContext("2d",{willReadFrequently:true});cc.drawImage(pack.face("bisha"),0,0);const rgba=cc.getImageData(0,0,169,120).data;
  e.dispose();first.dispose();
  const drawn=window.airBishaProof={root:0,screen:0,face:0,exactFace:0,orange:0,hit:0,fly:0,signs:[],sounds:[],touch:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,fill=CanvasRenderingContext2D.prototype.fillRect;
  document.addEventListener("touchstart",e=>{if(e.isTrusted)drawn.touch.push(e.touches.length);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){
   if(im.width===267&&im.height===5310){drawn.root++;drawn.signs.push(Math.sign(this.getTransform().a));if(this.globalCompositeOperation==="screen"&&Math.abs(this.getTransform().b)>.1&&Math.abs(this.getTransform().c)>.1)drawn.screen++;}
   if(im.width===169&&im.height===120&&args[2]===254&&args[3]===180){drawn.face++;cc.clearRect(0,0,169,120);cc.drawImage(im,0,0);const pixels=cc.getImageData(0,0,169,120).data,deltas=[null,null,null];let same=true,count=0;
    for(let i=0;i<rgba.length;i+=4){if(pixels[i+3]!==rgba[i+3]){same=false;break;}if(rgba[i+3]!==255)continue;count++;for(let c=0;c<3;c++)if(pixels[i+c]<255){const d=pixels[i+c]-rgba[i+c];if(d<0||deltas[c]!=null&&deltas[c]!==d)same=false;else deltas[c]=d;}}
    if(same&&count>100&&deltas.some(x=>x!=null)){for(let i=0;i<rgba.length&&same;i+=4)if(rgba[i+3]===255)for(let c=0;c<3;c++)if(deltas[c]!=null&&pixels[i+c]!==Math.min(255,rgba[i+c]+deltas[c]))same=false;if(same)drawn.exactFace++;}}
   if(im.width===756&&im.height===756&&this.globalCompositeOperation==="lighter")drawn.hit++;
   if(im.width===101&&im.height===649)drawn.fly++;
  }return draw.call(this,im,...args);};
  CanvasRenderingContext2D.prototype.fillRect=function(...args){if(this.canvas.id==="duel"&&this.fillStyle==="#fa6503"&&this.globalCompositeOperation==="lighter")drawn.orange++;return fill.apply(this,args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [id,hz,pcm] of marks)if(b.sampleRate===hz&&b.length===pcm[0].length&&b.numberOfChannels===pcm.length&&pcm.every((a,d)=>b.getChannelData(d).every((x,i)=>x===a[i])))drawn.sounds.push([id,bvnStockTrainingFightEvidence.rows.at(-1)?.tick]);return start.apply(this,args);};
 });
 const snap=()=>p.evaluate(()=>({...airBishaProof,signs:airBishaProof.signs.length,sounds:airBishaProof.sounds.length,touch:airBishaProof.touch.length})),delta=m=>p.evaluate(m=>({draw:["root","screen","face","exactFace","orange","hit","fly"].map(k=>airBishaProof[k]-m[k]),signs:[...new Set(airBishaProof.signs.slice(m.signs))],sounds:airBishaProof.sounds.slice(m.sounds),touch:airBishaProof.touch.slice(m.touch)}),m);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const counterOnly=process.env.BVN_KONAN_AIR_BISHA_COUNTER==="1",wanted=process.env.BVN_KONAN_AIR_BISHA_ROUTES?.split(",");
 for(const [route,face,dist,touchInput] of counterOnly?[]:[["near",-1,35,false],["floor-hit",1,80,true],["high",1,150,false],["linked",1,165,true]].filter(r=>!wanted||wanted.includes(r[0]))){
  await position(face,dist);
  if(route==="high"){
   await p.keyboard.down(K);await at(q=>q.p2.frame===58&&q.p2.y<570&&!!q.p2.konanAirMove,"actual roof entry K",4);await p.keyboard.up(K);await at(q=>q.p2.pose==="idle"&&q.p2.y<570,"true source rooftop contact",5);
  }
  const base=(await read()).f,t=base.tick,m=await snap();
  await hold(K,touchInput);await at(f=>f.p2.frame===58&&f.p2.y<570,"original K rise",4);await release(K,touchInput);
  if(route==="high"){
   await at(f=>f.p2.frame===63&&f.p2.vecY>=0&&f.p2.konanAirMove?.jumpGranted,"source second K grant",4);await p.keyboard.down(K);await at(f=>f.p2.frame===58&&f.p2.konanAirMove?.jumps===0,"real second jump",4);await p.keyboard.up(K);
   await at(f=>[63,68].includes(f.p2.frame)&&f.p2.vecY>=0&&f.p2.y<260&&f.p2.konanAirMove?.jumps===0,"genuine high second apex",4);
  }
  if(route==="linked"){
   await at(f=>f.p2.frame===63&&f.p2.y<570&&!!f.p2.konanAirMove,"actual original air J permission",4);await hold(J,true);await at(f=>f.p2.konanAirJ?.frame===90||f.p2.konanAirJ?.frame===91,"trusted actual air J",4);await release(J,true);await at(f=>f.p2.frame===102&&f.p2.konanAirJ?.skill,"actual F102 grant",4);
  }
  const before=(await read()).f;
  if(route==="floor-hit"){await touch(["ArrowUp",I]);}else await hold(I,touchInput);
  await at(f=>f.p2.konanBisha?.kind==="air","native aerial I at 100 Qi",4);await release(I,touchInput);
  await at(f=>f.p2.pose==="idle"&&!f.p2.konanBisha,"actual wait for floor and restore",8);
  const rows=await trace(t),first=rows.find(r=>r.p2.konanBisha?.kind==="air"),cast=rows.filter(r=>r.p2.konanBisha?.kind==="air"),frozen=cast.filter(r=>r.p2.konanBisha.casterOnly&&!r.worldRan),hits=rows.flatMap(r=>r.contacts).filter(h=>h.id==="cbs"&&h.attacker==="p2"),out=await delta(m),dive=cast.find(r=>r.p2.frame===888),land=cast.find(r=>r.p2.konanBisha.tailEvent==="floor"),stops=cast.filter(r=>r.p2.frame===895);
  console.log(JSON.stringify({route,face,source:[before.p2.frame,before.p2.x,before.p2.y,before.p2.qi],entry:[first?.p2.frame,first?.p2.qi,first?.p2.konanBisha.from,first?.p2.konanBisha.jumpTimes],exclusive:frozen.length,frames:[...new Set(cast.map(r=>r.p2.frame))],dive:dive?.p2,landing:land?.p2,stop:stops.map(r=>[r.p2.x,r.p2.y,r.p2.vecX,r.p2.vecY,r.p2.konanBisha.childTick]),hits,media:out}));
  assert(first&&first.p2.qi===200&&first.p2.konanBisha.from===(route==="linked"?"跳砍":"jump"));assert.equal(first.p2.konanBisha.airHitTimes,0);
  assert(frozen.length>=28&&new Set(frozen.map(r=>r.world)).size===1&&frozen.at(-1).p2.frame===766);
  assert(dive&&dive.p2.vecX===15*face&&dive.p2.vecY===25&&land&&land.p2.konanBisha.inAir===false&&land.p2.konanBisha.jumpTimes===2&&land.p2.konanBisha.airHitTimes===1);
  assert(!cast.some(r=>r.p2.frame===770||r.p2.frame===896)&&cast.some(r=>r.p2.frame===904&&r.p2.actionState===40));
  if(route==="high")assert(stops.length>=2&&stops.at(-1).p2.y>stops[0].p2.y&&stops.every(r=>r.p2.vecX===15*face&&r.p2.vecY===25));
  assert(out.draw.slice(0,5).every(n=>n>0)&&out.signs.includes(face));
  const sounds=out.sounds.filter(x=>x[0]!==6);assert.deepEqual(sounds.map(x=>x[0]),[197,357,8,163,476]);assert.equal(sounds[0][1],sounds[1][1]);
  if(touchInput)assert(out.touch.length>0);if(route==="floor-hit")assert(out.touch.includes(2));
  if(route==="linked"){assert.equal(first.p2.konanBisha.jumpTimes,0);assert.equal(hits.length,0);assert.equal(out.draw[5],0);}
  else{assert.equal(hits.length,1);assert.equal(hits[0].hpBefore-hits[0].hpAfter,250);assert.equal(hits[0].hurtVelocity.x,10*face);assert(out.draw[5]>0&&out.draw[6]>0);assert.equal(out.sounds.filter(x=>x[0]===6).length,1);if(route==="floor-hit")assert(hits[0].sourceFrame>=899);}
  await safe();
 }
 if(counterOnly){
  await position(-1,24);const base=(await read()).f,t=base.tick,m=await snap();await p.keyboard.down(K);await at(f=>f.p2.frame===58&&f.p2.y<570&&!!f.p2.konanAirMove,"counter precondition true K",4);await p.keyboard.up(K);
  await p.keyboard.down(I);await at(f=>f.p2.konanBisha?.kind==="air"&&f.p2.frame===751,"source cold frame before cut",4);await p.keyboard.up(I);
  await p.keyboard.down("KeyJ");await at(f=>f.p1.active==="attack","P1 real J pre-enters world pause",4);await p.keyboard.up("KeyJ");
  const hurt=await at(f=>f.p2.konanAirHurt?.from==="air-bisha","real warm body is interrupted",4);
  await at(f=>f.p2.pose==="idle"&&!f.p2.konanBisha,"actual hurt recovery",8);
  const rows=await trace(t),pair=rows.find(r=>r.contacts.some(h=>h.id==="cbs")&&r.contacts.some(h=>h.id==="k1"&&h.attacker==="p1")),out=await delta(m);
  console.log(JSON.stringify({route:"true-counter",hurt:hurt.p2,pair:pair?.contacts,media:out}));
  assert(pair&&hurt.p2.frame===946&&hurt.p2.hp===960&&hurt.p2.konanAirHurt.fromFrame===888&&hurt.p2.konanAirHurt.jumpTimes===1&&hurt.p2.konanAirHurt.airHitTimes===0&&!hurt.p2.konanBisha);
  assert.deepEqual(pair.contacts.map(h=>[h.id,h.hpBefore-h.hpAfter]),[["cbs",250],["k1",40]]);
  assert.deepEqual(out.sounds.filter(x=>x[0]!==6).map(x=>x[0]),[197,357,8,163]);assert.equal(out.sounds.filter(x=>x[0]===6).length,1);await safe();
 }
 await position(-1,26);await p.keyboard.down(J);await at(f=>f.p2.active==="candidate-j","old normal J");await p.keyboard.up(J);await at(f=>f.p1.hp===980,"ordinary J after air Bisha");await safe();
}
