import assert from "node:assert/strict";
export async function verifyKenshinFloorDirection({p,cdp,read,wait}){
 const J="Numpad1",U="Numpad4",K="Numpad2",Left="ArrowLeft",Right="ArrowRight";
 const neutral=async()=>(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.p2.kenshinCatchReserved,"both original actors ready",5)).f;
 const touch=async keys=>{const points=await Promise.all(keys.map(async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {id:id+74,x:b.x+b.width/2,y:b.y+b.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:points.length?"touchStart":"touchEnd",touchPoints:points});};
 const rows=async t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const {loadOriginalKenshinFirstJ,loadOriginalKenshinGroundU}=await import("./core/original-stock-kenshin.mjs");
  const [j,u]=await Promise.all([loadOriginalKenshinFirstJ(),loadOriginalKenshinGroundU()]);
  const clip=(tag,b)=>({tag,hz:b.sampleRate,n:b.length,ch:[...Array(b.numberOfChannels)].map((_,i)=>b.getChannelData(i).slice())});
  const sounds=[clip("J",j.sound(160)),...u.sounds(316).map((b,i)=>clip("U"+i,b))];
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;window.kenshinDirectionMedia={J:0,U:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===66&&image.height===259)kenshinDirectionMedia.J++;if(image.width===82&&image.height===2069)kenshinDirectionMedia.U++;}return draw.apply(this,[image,...a]);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const q of sounds)if(b.sampleRate===q.hz&&b.length===q.n&&b.numberOfChannels===q.ch.length&&q.ch.every((pcm,i)=>b.getChannelData(i).every((x,j)=>x===pcm[j])))kenshinDirectionMedia.sounds.push(q.tag);return start.apply(this,args);};
  j.dispose();u.dispose();
 });
 const snap=()=>p.evaluate(()=>({...kenshinDirectionMedia,sounds:kenshinDirectionMedia.sounds.length})),delta=m=>p.evaluate(m=>({J:kenshinDirectionMedia.J-m.J,U:kenshinDirectionMedia.U-m.U,sounds:kenshinDirectionMedia.sounds.slice(m.sounds)}),m);
 async function near(){
  const q=await neutral(),dir=q.p2.x>q.p1.x?Left:Right,d=q.p2.x>q.p1.x?-1:1;
  await p.keyboard.down(dir);await wait(w=>w.f.p2.facing===d&&Math.abs(w.f.p2.x-w.f.p1.x)<=20,"real approach to signed bodies",5);await p.keyboard.up(dir);await neutral();const ready=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.kenshinCatchGate?.geometry&&w.f.p2.facing===d,"warm actual signed catch geometry",5)).f;return {q:ready,dir,d};
 }
 async function reserve(kind,tactile){
  const {q,dir,d}=await near(),m=await snap(),key=kind===1?J:U;
  if(tactile)await touch([dir,key]);else {await p.keyboard.down(dir);await p.keyboard.down(key);}
  const entry=(await wait(w=>w.f.tick>q.tick&&(kind===1?w.f.p2.j:w.f.p2.skillHeld),"actual native catch input world sample",5)).f;console.log("catch first input",JSON.stringify({kind,pre:q.p2.kenshinCatchGate,now:entry.p2.kenshinCatchGate,frame:entry.p2.frame,input:[entry.p2.left,entry.p2.right,entry.p2.j,entry.p2.skillHeld],reservation:entry.p2.kenshinCatchReserved??null}));if(kind===1)assert(entry.p2.active==="kenshin-throw"&&[471,472].includes(entry.p2.frame));else assert(entry.p2.active==="kenshin-throw"&&[488,489].includes(entry.p2.frame));
  if(tactile)await touch([]);else {await p.keyboard.up(key);await p.keyboard.up(dir);}
  const end=await neutral(),trace=await rows(q.tick),media=await delta(m);
  console.log("actual catch priority",JSON.stringify({kind,tactile,d,coordinates:[q.p2.x,q.p1.x],entry:entry.p2.kenshinCatchReserved,frames:[...new Set(trace.map(x=>x.p2.frame))],end:[end.p1.hp,end.p2.qi,end.p2.energy],media}));
  if(kind===1)assert.deepEqual(trace.flatMap(x=>x.contacts).filter(c=>c.attacker==="p2").map(c=>[c.id,c.hpBefore-c.hpAfter]),[["sh1",0],["sh12",50]]);else{const hits=trace.flatMap(x=>x.contacts).filter(c=>c.attacker==="p2");assert.equal(hits[0]?.id,"sh2");assert.equal(hits[0].hpBefore-hits[0].hpAfter,0);assert(hits.length===1||hits.length===2&&hits[1].id==="sh22"&&hits[1].hpBefore-hits[1].hpAfter===150);}assert.equal(end.p2.qi,q.p2.qi);assert.equal(end.p2.energy,q.p2.energy);assert.deepEqual(media,{J:0,U:0,sounds:[]});
 }
 await reserve(1,false);await reserve(2,true);
 // No valid geometry at range. Actual right-facing input must enter J instead
 // of turning into a walk; actual reversed direction touch U stays ordinary.
 let q=await neutral(),away=q.p2.x>q.p1.x?Right:Left,back=away===Right?Left:Right,awayFace=away===Right?1:-1;
 await p.keyboard.down(away);await wait(w=>w.f.p2.facing===awayFace&&Math.abs(w.f.p2.x-w.f.p1.x)>=115,"actual far spacing",5);await p.keyboard.up(away);q=await neutral();
 async function ordinary(q,keys,frame,kind,wantHit,tactile){
  const m=await snap();if(tactile)await touch(keys);else for(const k of keys)await p.keyboard.down(k);
  const start=(await wait(w=>w.f.p2.frame===frame||w.f.p2.frame===frame+1,"original directional fallback "+frame,5)).f;
  if(tactile)await touch([]);else for(const k of keys.reverse())await p.keyboard.up(k);
  const end=await neutral(),trace=await rows(q.tick),contact=trace.flatMap(x=>x.contacts).filter(x=>x.attacker==="p2"),media=await delta(m);
  console.log("actual ordinary directional fallback",JSON.stringify({keys,kind,tactile,start:[start.p2.frame,start.p2.facing,start.p2.x,start.p1.x],end:[end.p2.qi,end.p2.energy],contacts:contact.map(h=>[h.id,h.sourceFrame,h.hpBefore-h.hpAfter]),media}));
  assert(trace.every(x=>!x.p2.kenshinCatchReserved));assert(media[kind]>0);assert.deepEqual(media.sounds,kind==="J"?["J"]:["U0","U1"]);assert.equal(end.p2.energy,q.p2.energy);
  if(wantHit)assert(contact.some(h=>h.id==="zh1"&&h.hpBefore-h.hpAfter===40));else assert.equal(contact.length,0);
 }
 await ordinary(q,[away,J],156,"J",false,false);
 // Turn back by physical movement, leave genuine spacing for the four root
 // attack zones; no forced coordinates or target HP.
 await p.keyboard.down(back);await wait(w=>w.f.p2.facing===-awayFace,"actual facing opponent",5);await p.keyboard.up(back);q=await neutral();
 assert(Math.abs(q.p2.x-q.p1.x)>60&&Math.abs(q.p2.x-q.p1.x)<170);
 await ordinary(q,[back,U],316,"U",true,true);
}
