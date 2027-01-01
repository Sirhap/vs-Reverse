import assert from "node:assert/strict";
export function observeGhostCoexist(){
  const proof=window.__ghostCoexist={voice:[],draws:0,audioSignatures:[]},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer;
    if(b&&!this.loop&&b.numberOfChannels===1){
      proof.audioSignatures.push(b.sampleRate+"/"+b.length);
      const id=({"11025/4130":19,"22050/35210":44,"22050/17952":20,"11025/13248":8})[b.sampleRate+"/"+b.length];if(id)proof.voice.push(id);
    }
    return Reflect.apply(start,this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(im?.width===187&&im.height===1989&&this.canvas.id==="duel")proof.draws++;
    return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyRepresentativeGhostCoexist({p,cdp,waitFight}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const wait=(fn,label)=>waitFight(fn,label).then(w=>w.last);
  const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),ev=(r,type)=>r.kon?.events?.find(e=>e.type===type);
  const recover=()=>wait(r=>r.p1.y===570&&r.p1.frame===1&&r.p1.qi===300&&r.p1.ghostEnergy>=100-1e-9,"actual full caster recovery");
  async function start(dir){
    const q=(await read()).p1.qi;
    await down(dir);await down("KeyL");
    const entry=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.qi===q-60,"source ghost begins while other actor exists");
    await up("KeyL");await up(dir);return entry;
  }
  async function finish(entry){
    const ended=await wait(r=>r.p1.ghostStep?.phase==="ended"&&r.p1.qi===entry.p1.qi,"source ghost releases");
    const trace=(await rows()).filter(r=>r.tick>=entry.tick&&r.tick<=ended.tick);
    assert(trace.every(r=>r.world===entry.world&&r.p2.frame===entry.p2.frame&&r.p2.x===entry.p2.x&&r.p2.y===entry.p2.y&&r.p2.fzqi===entry.p2.fzqi&&!r.contacts.length));
    return ended;
  }
  await p.clock.runFor(80);
  await down("Numpad1");
  const attack=await wait(r=>r.p2.frame>=128&&r.p2.frame<132,"genuine second-seat attack wind-up");await up("Numpad1");
  const against=await start("KeyS");assert(against.p2.frame>=128&&against.p2.frame<132);
  const endAttack=await finish(against);
  const resumedAttack=await wait(r=>r.world>endAttack.world&&r.p2.frame>against.p2.frame,"opponent original attack resumes");
  assert.equal(endAttack.p1.hp,attack.p1.hp);
  await recover();await wait(r=>r.p2.frame===1,"opponent returns to original stand");
  console.log("active P2 original J paused and resumed");

  // Reproduce the already-signed Kon standing range (same original source
  // target geometry). Spawn through actual P1 O, not a constructed assist.
  await down("ArrowLeft");await wait(r=>r.p2.x-r.p1.x<=103+1e-6,"approach Kon target");await up("ArrowLeft");
  const poised=await wait(r=>r.p2.frame===1&&r.p1.frame===1,"settled Kon target");
  assert(Math.abs(poised.p2.x-poised.p1.x-99)<=4);
  const control=await p.locator('#local-duel-controls [data-key="KeyO"]').boundingBox();assert(control);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:95,x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const summoned=await wait(r=>ev(r,"kon-summon")&&r.p1.fzqi<100,"actual O summoned original Kon");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert(summoned.kon.frame<15);
  // The original Kon portal is an EffectView; ghost exclusivity must freeze
  // the assister actor, not its independently clocked portal.
  const during=await start("KeyW");assert(during.kon.frame<15&&during.kon.visible);
  const hold=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostStep.steps>=6,"held exclusive caster clock");
  assert.equal(hold.kon.frame,during.kon.frame);assert.equal(hold.kon.x,during.kon.x);assert.equal(hold.kon.y,during.kon.y);
  assert(hold.p1.fzqi>during.p1.fzqi,"real caster FZ continues while ordinary world frozen");
  const portal=during.kon.visualEffects.find(e=>e.kind==="portal");assert(portal);
  const advanced=hold.kon.visualEffects.find(e=>e.kind==="portal");
  assert(!advanced||advanced.age>portal.age,"independent original effect clock advances");
  const endDuring=await finish(during);
  assert.equal(endDuring.kon.frame,during.kon.frame);
  // Existing Kon exclusive cut-in prevents new P1 actions. This is a real
  // admission gate rather than an artificial ban on any active assistance.
  const cut=await wait(r=>r.kon.frame===15&&r.kon.mapHidden,"original Kon cinematic");
  await down("KeyS");await down("KeyL");await p.clock.runFor(95);await up("KeyS");await up("KeyL");
  const denied=await read();assert(denied.kon.frame>cut.kon.frame&&denied.kon.frame<30);
  assert.equal(denied.p1.qi,cut.p1.qi);assert.equal(denied.p1.ghostStep.phase,"ended");
  assert.equal(denied.world,cut.world);
  await wait(r=>r.kon.frame===30&&!r.kon.mapHidden,"original Kon cinematic returns world");
  const hit=await wait(r=>r.contacts.some(c=>c.attacker==="kon"&&c.sourceFrame===63)&&r.p2.hp===990,"resumed original Kon hit");
  await wait(r=>r.kon.buff?.remaining>0&&!r.kon.buff.finished,"original Kon owner buff grants");
  const ground=await wait(r=>r.p1.frame===1&&r.p1.y===570&&r.p1.qi>=60&&!r.p1.ghostOverload&&r.kon.buff?.remaining>0,"caster landed while original buff active");
  const buffed=await start("KeyS");assert(buffed.kon.buff?.remaining>0);
  const endBuff=await finish(buffed);
  assert.equal(endBuff.kon.buff.remaining,buffed.kon.buff.remaining-(endBuff.tick-buffed.tick),"only live ghost caster's original buff render clock continues");
  const sustain=endBuff.kon.powerEffects.find(e=>e.kind==="sustain");assert(sustain&&sustain.x===endBuff.p1.x&&sustain.y===endBuff.p1.y);
  await wait(r=>r.kon.frame>=101||ev(r,"kon-remove"),"original Kon resumes and removes");
  const media=await p.evaluate(()=>window.__ghostCoexist);
  console.log("Kon actual media",JSON.stringify(media),"source events",JSON.stringify((await rows()).flatMap(r=>r.kon?.events??[]).filter(e=>e.type==="kon-source-sound")));
  assert.equal(media.voice.filter(v=>v===19).length,1);assert.equal(media.voice.filter(v=>v===44).length,1);assert(media.draws>0);
  console.log(JSON.stringify({against:{before:against.p2.frame,resumed:resumedAttack.p2.frame,world:against.world},kon:{frozen:during.kon.frame,resumedHit:hit.p2.hp,portalAge:portal.age,portalLater:advanced?.age??"removed",fz:[during.p1.fzqi,hold.p1.fzqi],buff:[buffed.kon.buff.remaining,endBuff.kon.buff.remaining],effectTickWorldFrozen:true},actualKonVoice:media.voice,canvasKonDraws:media.draws,cutInDenied:true}));
}
