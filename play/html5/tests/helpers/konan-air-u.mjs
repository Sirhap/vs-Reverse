import assert from "node:assert/strict";
export async function verifyKonanAirU({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1",U="Numpad4";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle/HP recovery",4);
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&pred(w.f),"actual movement",16);await p.keyboard.up(key);await idle();};
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),H=await import("./core/original-tenten-type6.mjs"),G=await import("./core/original-stock-ground-jump-fx.mjs");
  const [u,h,g]=await Promise.all([E.loadOriginalKonanAirU(),H.loadOriginalTentenType6(),G.loadOriginalStockGroundJumpFx({air:true})]);
  if(!E.isOriginalKonanAirU(u)||!H.isOriginalTentenType6(h)||!g)throw Error("missing actual signed U media");
  const sounds=[[89,u.sound(124)],[96,u.sound(127)],[29,h.voice],[7,g.audio[7]],[17,g.audio[17]],[16,h.floor.audio[16]],[22,h.floor.audio[22]]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanAirUMedia={actor:0,signs:[],impact:0,fly:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===160){konanAirUMedia.actor++;konanAirUMedia.signs.push(Math.sign(this.getTransform().a));}
   if(image.width===283&&image.height===2547&&this.globalCompositeOperation==="lighter")konanAirUMedia.impact++;
   if(image.width===101&&image.height===649)konanAirUMedia.fly++;
   if(image.width===333&&image.height===17)konanAirUMedia.land++;
  }return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanAirUMedia.sounds.push(n);return start.apply(this,args);};
  u.dispose();h.dispose();g.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanAirUMedia,signs:konanAirUMedia.signs.length,sounds:konanAirUMedia.sounds.length,allPCM:rooftopObserved.formats.length})),delta=m=>p.evaluate(m=>{const {signs,sounds,...r}=konanAirUMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),signs:[...new Set(signs.slice(m.signs))],sounds:sounds.slice(m.sounds),allPCM:rooftopObserved.formats.slice(m.allPCM)};},m);
 const press=async(key,t)=>{if(t)await touch([key]);else await p.keyboard.down(key);},release=async(key,t)=>{if(t)await touch([]);else await p.keyboard.up(key);};
 const route=async(name,t,target=null)=>{
  const old=(await read()).f,m=await snap(),tick=old.tick;await press(K,t);await wait(w=>w.f.p2.frame===58,"original K",4);await release(K,t);
  await wait(w=>w.f.p2.frame===63&&w.f.p2.vecY>=0&&w.f.p2.y>545,"late air",4);
  if(target!==null){await press(J,t);await wait(w=>[90,91].includes(w.f.p2.frame)&&w.f.p2.konanAirJ,"original air J",4);await release(J,t);await wait(w=>w.f.p2.frame===target,"exact original J grant boundary",4);}
  await press(U,t);
  const allowed=target===null||target>=102&&target<108;
  if(allowed){await wait(w=>[122,123].includes(w.f.p2.frame)&&w.f.p2.konanAirU,"real air U entry",4);await release(U,t);}
  else{await wait(w=>w.f.p2.u&&w.f.p2.konanAirJ&&w.f.p2.frame===target,"real U rejected at source boundary",4);await release(U,t);}
  await idle();
  const rows=await rowsSince(tick),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),acts=rows.filter(r=>r.p2.konanAirU),media=await delta(m),movement=acts.find(r=>r.p2.frame===126&&r.p2.konanAirU.raw[1]===-2),events=rows.filter(r=>r.narutoJump?.event&&r.p2.active==="move").map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes]),uHits=hits.filter(h=>h.id.startsWith("tz"));
  console.log(JSON.stringify({route:name,facing:old.p2.facing,frames:[...new Set(acts.map(r=>r.p2.frame))],events,hits,media,movement:movement?.p2.konanAirU,jSource:target==null?null:rows.find(r=>r.p2.frame===target&&r.p2.konanAirJ)?.p2,inputs:rows.filter(r=>r.p2.u).map(r=>r.p2.frame),end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.energy,rows.at(-1).p2.qi]}));
  if(!allowed){assert(!acts.length&&!media.actor&&!media.sounds.includes(89)&&!media.sounds.includes(96));assert(rows.some(r=>r.p2.u&&r.p2.konanAirJ&&r.p2.frame===target));return;}
  assert(acts.length>30&&acts.every(r=>r.p2.konanAirU.jumpTimes===0&&r.p2.konanAirU.airHitTimes===0));
  assert.equal(acts[0].p2.konanAirU.from,target===null?"jump":"跳砍");assert(movement);assert.deepEqual(movement.p2.konanAirU.raw,[-old.p2.facing,-2]);assert.deepEqual(movement.p2.konanAirU.damping,[.05,.05]);
  assert(acts.some(r=>r.p2.frame===150)&&events.some(e=>e[0]==="land"&&e[2]===2)&&events.some(e=>e[0]==="idle"));assert(media.actor>0&&media.signs.includes(old.p2.facing)&&media.land>0);
  assert.equal(media.sounds.filter(x=>x===89).length,1);assert.equal(media.sounds.filter(x=>x===96).length,1);assert.equal(media.sounds.filter(x=>x===7).length,1);assert.equal(media.sounds.filter(x=>x===17).length,1);
  assert.equal(rows.at(-1).p2.energy,old.p2.energy);assert.equal(rows.at(-1).p2.qi,old.p2.qi);
  if(uHits.length){assert(uHits.every(h=>h.hitType===6&&h.hitVO.hurtType===1&&h.hpBefore-h.hpAfter===80));assert(media.impact>0&&media.fly>0);assert.equal(media.sounds.filter(x=>x===29).length,uHits.length);assert.equal(media.sounds.filter(x=>x===16).length,1);assert.equal(media.sounds.filter(x=>x===22).length,1);for(const h of uHits){const k=rows.findIndex(r=>r.contacts.some(z=>z.id===h.id&&z.hpBefore===h.hpBefore));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,24);}}
  else assert(!media.impact&&!media.sounds.includes(29));
  if(name==="direct-near"||name==="chain102")assert(uHits.length>0);if(name==="direct-reverse-far")assert(!hits.length);
 };
 await route("direct-near",false);
 const near=async()=>{
  let f=(await read()).f;
  // Heavy contacts may push Ichigo under the real left roof. Reset the
  // geometry using actual walking; do not inject coordinates or HP.
  if(f.p2.x<420||f.p2.y<570)await walk("ArrowRight",w=>w.p2.x>=425&&w.p2.y===570);
  else if(f.p2.x>450)await walk("ArrowLeft",w=>w.p2.x<=445&&w.p2.y===570);
  f=(await read()).f;
  if(f.p1.x<365||f.p1.x>385||f.p1.y<570){const right=f.p1.x<365,key=right?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>(right?w.f.p1.x>=370:w.f.p1.x<=380)&&w.f.p1.y===570,"real target returns to center floor",8);await p.keyboard.up(key);await idle();}
  await walk("ArrowLeft",w=>w.p2.x-w.p1.x<31&&w.p2.y===570);
 };
 await near();await route("chain102",false,102);
 await near();await route("early",false,101);
 await near();await route("late",false,108);
 await near();await route("chain107",true,107);
 let f=(await read()).f;await walk(f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft",w=>Math.abs(w.p2.x-w.p1.x)>200);await route("direct-reverse-far",true);
 if((await read()).f.p2.y<570){const dir=(await read()).f.p2.x<500?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.y===570,"actual walk off roof",16);await p.keyboard.up(dir);await idle();}
 if((await read()).f.p1.y<570){const dir=(await read()).f.p1.x<500?"KeyA":"KeyD";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"actual target walk off roof",16);await p.keyboard.up(dir);await idle();}
 await near();const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
