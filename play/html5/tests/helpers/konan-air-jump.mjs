import assert from "node:assert/strict";
export async function verifyKonanAirJump({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.y===570&&w.f.p1.hp===1000,"both idle/ground HP recovery");
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&pred(w.f.p2),"actual signed movement",22);await p.keyboard.up(key);await idle();};
 await p.evaluate(async()=>{
  const {loadOriginalStockGroundJumpFx}=await import("./core/original-stock-ground-jump-fx.mjs"),pack=await loadOriginalStockGroundJumpFx({air:true});if(!pack)throw Error("missing original ground jump/landing media");
  const sounds=[7,17].map(n=>[n,pack.audio[n].sampleRate,pack.audio[n].getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanAirJumpMedia={actor:0,jump:0,air:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===512&&image.height===638)konanAirJumpMedia.actor++;if(image.width===342&&image.height===22)konanAirJumpMedia.jump++;if(image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")konanAirJumpMedia.air++;if(image.width===333&&image.height===17)konanAirJumpMedia.land++;}return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanAirJumpMedia.sounds.push(n);return start.apply(this,args);};
  pack.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanAirJumpMedia,sounds:konanAirJumpMedia.sounds.length})),delta=m=>p.evaluate(m=>{const {sounds,...r}=konanAirJumpMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),sounds:sounds.slice(m.sounds)};},m);
 const press=async v=>{if(v)await touch([K]);else await p.keyboard.down(K);},release=async v=>{if(v)await touch([]);else await p.keyboard.up(K);};
 const route=async(name,touchInput)=>{
  const old=(await read()).f,m=await snap(),t=old.tick;
  await press(touchInput);await wait(w=>w.f.p2.frame===58&&w.f.narutoJump?.event==="launch","ordinary launch",4);await release(touchInput);
  await wait(w=>w.f.p2.frame===63,"original midair F63",4);await press(touchInput);
  await p.clock.runFor(240);let rows=await rowsSince(t);
  const second=rows.find(r=>r.narutoJump?.event==="air-launch");
  if(!second){console.log(JSON.stringify({route:name,red:rows.filter(r=>r.p2.k).map(r=>[r.p2.frame,r.narutoJump?.jumpTimes]),events:rows.filter(r=>r.narutoJump?.event).map(r=>[r.narutoJump.event,r.narutoJump.jumpTimes])}));assert(second,"real second K missing original air-launch");}
  await release(touchInput);
  await wait(w=>w.f.p2.frame===63&&w.f.narutoJump?.jumpTimes===0,"second original midair F63",4);
  await press(touchInput);await p.clock.runFor(240);await release(touchInput);
  await idle();rows=await rowsSince(t);
  const events=rows.filter(r=>r.narutoJump?.event).map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes]),draw=await delta(m);
  console.log(JSON.stringify({route:name,facing:old.p2.facing,events,draw,minY:Math.min(...rows.map(r=>r.p2.y)),thirdSamples:rows.filter(r=>r.p2.k&&r.narutoJump?.jumpTimes===0).length,end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  assert.deepEqual(events.map(x=>[x[0],x[2]]),[["admit",2],["launch",1],["air-launch",0],["land",2],["idle",2]]);
  assert(rows.some(r=>r.p2.k&&r.narutoJump?.jumpTimes===0&&r.p2.frame===63));
  assert(rows.at(-1).p2.qi===old.p2.qi&&rows.at(-1).p2.energy===old.p2.energy);assert(draw.actor>0&&draw.jump>0&&draw.air>0&&draw.land>0);assert.deepEqual(draw.sounds,[7,7,17]);assert(Math.min(...rows.map(r=>r.p2.y))<438);
 };
 await walk("ArrowRight",a=>a.x>530);await route("keyboard-east",false);
 await walk("ArrowLeft",a=>a.x<470);await route("touch-west",true);
 // Both ordinary J and real opponent counter are still exercised in outer driver.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<30,"real close",16);await p.keyboard.up("ArrowLeft");await idle();
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
