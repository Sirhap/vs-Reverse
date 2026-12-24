import assert from "node:assert/strict";
export function recordShikaiDownU(){
 const draws={actor:0,shadow:0,catchFx:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){
   if(im.width===164&&im.height===1562)draws.actor++;
   if(im.width===25&&im.height===99)draws.shadow++;
   if(im.width===134&&im.height===630)draws.catchFx++;
  }return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiDownU={draws,sounds};
}
export async function verifyShikaiDownU({p,c,until,down,up,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed host before true catch"),dir=ready.g.r.p1.x<ready.g.r.p2.x?1:-1,near=dir===1?"d":"a",away=dir===1?"a":"d";
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function holdChord(){
  if(cdp){const controls=await Promise.all(["KeyS","KeyU"].map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));
   assert(controls.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:controls.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2}))});}
  else{await down("s");await down("u");}
 }
 async function releaseChord(){if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("u");await up("s");}}
 async function spacing(){
  let s=await wait(idle,"idle for spacing"),gap=Math.abs(s.g.r.p1.x-s.g.r.p2.x);
  if(gap>140){await down(near);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<132,"real near distance");await up(near);}
  else if(gap<105){await down(away);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)>122,"real backing distance");await up(away);}
  await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"actual oriented ready");
 }
 async function cast(guard=false){
  const from=(await rows()).at(-1).world;
  await holdChord();await wait(w=>w.g.r.p1Mode==="shikai-down-u","actual S+U request");await releaseChord();
  if(guard){await wait(w=>w.g.r.p2Mode==="down-u-hurt","true guard bypass into stopped hurt");await p.keyboard.up("ArrowDown");}
  await wait(idle,"cast and target actual recovery");
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await cast();assert(miss.every(r=>!r.contact)&&miss.some(r=>r.p1.frame===462));
 await spacing();const hitRows=await cast(),hits=hitRows.flatMap(r=>r.contact?[r.contact]:[]),events=hitRows.flatMap(r=>r.events);
 const hit=hits[0],n=await p.evaluate(()=>__shikaiDownU);
 console.log(JSON.stringify({hit:hit&&[hit.sourceFrame,hit.hitType,hit.hpBefore,hit.hpAfter,hit.bypassedGuard],cues:events.filter(e=>e.type==="shikai-down-u-swing"),native:n,stopped:hitRows.filter(r=>r.p2.frame===1033).length}));
 assert.equal(hits.length,1);assert.deepEqual([hit.hitVO.id,hit.hitType,hit.hpBefore,hit.hpAfter,hit.bypassedGuard],["zh2",11,1000,950,false]);
 assert([462,463].includes(hit.sourceFrame)&&hitRows.some(r=>r.shikaiDownUShadow?.paintOrder?.length));
 assert(events.some(e=>e.type==="shikai-down-u-qi"&&e.frame===443&&e.gain===10));
 assert.deepEqual(events.filter(e=>e.type==="shikai-down-u-swing").map(e=>[e.frame,e.soundId]),[[444,633],[461,229]]);
 assert(hitRows.some(r=>r.shikaiDownUShines.some(s=>s.color==="#ffffff"&&s.frame===459)));
 assert(hitRows.filter(r=>r.p2.frame===1033).length>=60);
 assert(n.draws.actor>0&&n.draws.shadow>0&&n.draws.catchFx>0&&n.sounds.includes(10469)&&n.sounds.includes(31552)&&n.sounds.includes(5344));
 await spacing();await p.keyboard.down("ArrowDown");const guarded=await wait(w=>w.g.r.p2Mode==="guard"&&w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"actual defending Naruto");
 const g=await cast(true),ghits=g.flatMap(r=>r.contact?[r.contact]:[]),h=ghits[0];
 console.log(JSON.stringify({guard:h&&[h.sourceFrame,h.bypassedGuard,h.hpBefore,h.hpAfter],energy:[guarded.g.r.p2.energy,g.find(r=>r.contact)?.p2.energy],stopped:g.filter(r=>r.p2.frame===1033).length}));
 assert.equal(ghits.length,1);assert(h.bypassedGuard&&h.hitType===11&&h.hpBefore-h.hpAfter===50);
 assert.equal(g.find(r=>r.contact)?.p2.energy,guarded.g.r.p2.energy);
}
