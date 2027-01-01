import assert from "node:assert/strict";
export function recordRukiaActiveAssist(){
  const proof=window.__rukiaKon={voice:[],draws:0,impact:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer;
    if(b&&!this.loop&&b.numberOfChannels===1){
      const id=({"11025/4130":19,"22050/35210":44,"22050/17952":20,"11025/13248":8})[b.sampleRate+"/"+b.length];
      if(id)proof.voice.push({id,state:this.context.state});
      if(b.sampleRate===22050&&b.length===16128&&this.context.state==="running")proof.impact++;
    }
    return Reflect.apply(start,this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(im?.width===187&&im.height===1989&&this.canvas.id==="duel")proof.draws++;
    return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyRukiaActiveAssist({p,c,until,directShikai,touchCombat}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const ev=(r,type)=>r.kon?.events?.find(e=>e.type===type);
  const wait=(fn,label,options)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,options).then(w=>w.g.r);
  const activate=async()=>{
    if(!touchCombat){await p.keyboard.down("KeyO");return ()=>p.keyboard.up("KeyO");}
    const r=await p.locator('#local-duel-controls [data-key="KeyO"]').boundingBox();assert(r);
    const cdp=await c.newCDPSession(p);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:41,x:r.x+r.width/2,y:r.y+r.height/2}]});
    return ()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  // Air O cannot summon the floor-mode assister or spend its full FZ.
  await p.keyboard.down("KeyK");await wait(r=>r.p1.y<540,"actual Rukia jump");
  await p.keyboard.up("KeyK");let releaseAir=await activate();await p.clock.runFor(80);await releaseAir();
  const inAir=await read();assert.equal(inAir.p1.fzqi,100);assert(!inAir.kon?.visible);
  await wait(r=>r.p1.frame===1&&r.p1.y===570,"real Rukia lands");
  await p.keyboard.down("KeyD");
  await wait(r=>r.p2.x-r.p1.x<=103,"Rukia moves to signed Kon range",{step:5});
  await p.keyboard.up("KeyD");
  const standing=await wait(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.y===570,"Rukia at rest");
  const release=await activate();
  await p.clock.runFor(150);
  await release();
  const trace=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const summoned=trace.find(r=>ev(r,"kon-summon"));
  assert(summoned,"Standing O must actually summon the signed, already loaded Kon");
  assert.equal(summoned.p1.actorSymbol,directShikai?952:499);
  assert.equal(ev(summoned,"kon-summon").owner,"p1");
  assert.equal(ev(summoned,"kon-summon").fzqiBefore,100);assert(summoned.p1.fzqi<1);
  assert.equal(summoned.p1.energy,standing.p1.energy);
  const gauges=await p.evaluate(()=>bvnStockTrainingFightEvidence.hud.assists);assert.equal(gauges.length,1);assert.equal(gauges[0].id,"kon");assert(gauges[0].fzqi<10);
  const cut=await wait(r=>r.kon?.frame===15,"actual Kon exclusive source cut");
  await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");await p.clock.runFor(100);
  await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad1");
  const still=await read();assert.equal(still.p1.frame,cut.p1.frame);assert.equal(still.p2.frame,cut.p2.frame);
  assert.equal(still.p1.fzqi,cut.p1.fzqi);assert(still.kon.frame>15);
  await wait(r=>r.kon?.frame>=65,"complete original attack window");
  const hit=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.find(r=>r.kon?.hit?.sourceFrame>=37));
  assert(hit,"expected actual original source contact");
  assert.equal(hit.p2.hp,990);assert.equal(hit.kon.hit.ownerQiDelta,1.5);
  const contactImpact=await p.evaluate(()=>window.__rukiaKon.impact);assert.equal(contactImpact,1);
  const buff=await wait(r=>r.kon?.buff?.remaining>0,"authored F69 owner buff");
  assert.equal(buff.kon.buff.ownerId,"p1");assert.equal(buff.kon.buff.attackRate,1.3);
  await wait(r=>r.kon?.frame===101,"authored F101 removal");
  const restored=await wait(r=>r.p1.fzqi===100,"authentic Mode40 FZ refill");
  assert(restored.kon.buff.remaining>0);
  // The buff is a real owner rate, not just a displayed indicator. An
  // ordinary neutral hit with original base 30 must debit 39 for either form.
  await p.keyboard.down("KeyD");await wait(r=>r.p2.x-r.p1.x<=40,"walk into original J range",{step:5});
  await p.keyboard.up("KeyD");await wait(r=>r.p1.frame===1&&r.p2.frame===1,"neutral after approach");
  await p.keyboard.down("KeyJ");await wait(r=>r.p1.frame===(directShikai?151:149)||r.p1.frame===(directShikai?152:150),"original J begins",{step:5});await p.keyboard.up("KeyJ");
  await wait(r=>r.p1.frame>=(directShikai?164:162),"complete original J hit window",{step:5});
  const boosted=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.find(r=>r.contact?.ownerAttackRate===1.3));assert(boosted,"actual owner buffed J damage");
  assert.deepEqual([boosted.contact.hitVO.power,boosted.contact.hpBefore-boosted.contact.hpAfter,boosted.p2.hp],[30,39,boosted.contact.hpAfter]);
  const media=await p.evaluate(()=>window.__rukiaKon);assert(media.draws>=10);
  assert.deepEqual(media.voice.map(x=>x.id),[20,8,19,44,20]);
  assert(media.voice.every(x=>x.state==="running"));
  console.log(JSON.stringify({selected:directShikai?952:499,touch:touchCombat,sourceContact:hit.kon.hit.sourceFrame,hp:hit.p2.hp,canvas:media.draws,pcm:media.voice,fzqi:summoned.p1.fzqi,ownerBuff:buff.kon.buff.attackRate,boostedJ:39,airRejected:true,restoredFz:restored.p1.fzqi,contactImpact}));
}
