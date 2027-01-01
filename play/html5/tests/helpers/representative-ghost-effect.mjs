import assert from "node:assert/strict";
export function observeRepresentativeGhostEffect(){
  const proof=window.__ghostEffectProof={audio:[],draws:[]},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const result=Reflect.apply(start,this,args),a=this.buffer;
    if(a?.length===15968&&a.sampleRate===22050&&a.numberOfChannels===1&&!this.loop){
      const data=a.getChannelData(0),pcm=new Uint8Array(2*data.length),view=new DataView(pcm.buffer),row={length:a.length,hash:null,state:this.context.state};
      for(let i=0;i<data.length;i++)view.setInt16(i*2,Math.round(data[i]*32768),true);
      proof.audio.push(row);crypto.subtle.digest("SHA-256",pcm).then(b=>row.hash=Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join(""));
    }
    return result;
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(im?.width===255&&im.height===135&&args.length===8&&this.canvas.id==="duel")proof.draws.push({sx:args[0],sy:args[1],sw:args[2],sh:args[3],blend:this.globalCompositeOperation,facing:Math.sign(this.getTransform().a)});
    return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyRepresentativeGhostEffect({p,waitFight,missing=false}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),proof=()=>p.evaluate(()=>window.__ghostEffectProof);
  const wait=(fn,label)=>waitFight(fn,label).then(w=>w.last),pulse=async key=>{await p.keyboard.down(key);await p.clock.runFor(75);await p.keyboard.up(key);await p.clock.runFor(60);};
  const waitAudio=async count=>{
    for(let i=0;i<80;i++){const m=await proof();if(m.audio.length===count&&m.audio.every(a=>a.hash))return m;await new Promise(r=>setTimeout(r,10));}
    return proof();
  };
  const digest="6b63eaadc98b3331a3e1cae4b378bd7f1a3695c7650d30efa665dc70d805a4af";
  await p.clock.runFor(80);
  // Real ordinary walk into source crossing range, no ghost-step audio.
  await p.keyboard.down("KeyD");await wait(r=>r.p2.x-r.p1.x<65,"normal walk to opposing actor");await p.keyboard.up("KeyD");
  await wait(r=>r.p1.frame===1,"warmed real normal walk");
  assert.equal((await proof()).audio.length,0);assert.equal((await proof()).draws.length,0);
  async function sourceGhost(expectedQi,count){
    await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");
    await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.qi===expectedQi,"actual ghost step");
    await p.keyboard.up("KeyS");await p.keyboard.up("KeyL");
    const end=await wait(r=>r.p1.ghostStep?.phase==="ended"&&r.p1.qi===expectedQi,"actual ghost step releases");
    const m=await waitAudio(count);
    assert.equal(m.audio.length,count,"each authentic F12/F20 must play its signed independent source PCM");
    assert(m.audio.every(a=>a.hash===digest&&a.state==="running"),JSON.stringify(m.audio));
    assert.equal(end.p1.ghostStep.sound,"missing-source","independent #21 must never stand in for missing main sound");
    return end;
  }
  const first=await sourceGhost(240,missing?0:2);
  if(missing){
    assert.equal(first.ghostStepFx?.available,false);assert.equal((await proof()).draws.length,0);
    console.log(JSON.stringify({missing:true,ghostMechanism:true,actualAudio:0,draws:0}));return;
  }
  assert(first.p1.x>first.p2.x,"true ghost crossed opponent");
  assert.equal(first.ghostStepFx.instances.length,2);
  const spawns=first.ghostStepFx.events.filter(e=>e.type==="spawn");
  assert.deepEqual(spawns.map(e=>[e.walkFrame,e.sound,e.symbol,e.facing]),[[12,21,313,1],[20,21,313,1]]);
  assert(spawns[1].x>spawns[0].x);
  assert.equal(spawns[1].fxTick-spawns[0].fxTick,8);
  // Manual pause freezes the effect clock while the authorized tail remains
  // on screen. Resuming does not trigger another audio node.
  await pulse("Escape");const paused=(await waitFight((r,f)=>f.pause?.open,"manual pause while ghost effect remains")).last;
  assert(paused.ghostStepFx.instances.length>0);
  await p.clock.runFor(450);const parked=await read();
  assert.equal(parked.ghostStepFx.fxTick,paused.ghostStepFx.fxTick);
  assert.deepEqual(parked.ghostStepFx.instances,paused.ghostStepFx.instances);
  assert.equal((await proof()).audio.length,2);
  await pulse("Escape");
  const drained=await wait(r=>r.ghostStepFx?.instances.length===0,"both effect tails clear independently after ghost actor returned");
  const removals=drained.ghostStepFx.events.filter(e=>e.type==="remove");
  assert.deepEqual(removals.map(e=>e.age),[15,15]);
  assert.deepEqual(removals.map((e,i)=>e.fxTick-spawns[i].fxTick),[15,16]);
  const firstProof=await proof();assert(firstProof.draws.length>0);
  const firstFrames=new Set(firstProof.draws.map(d=>1+Math.round((d.sy-1)/45)*5+Math.round((d.sx-1)/51)));
  assert.deepEqual([...firstFrames].sort((a,b)=>a-b),Array.from({length:14},(_,i)=>i+1));
  assert(firstProof.draws.every(d=>d.blend==="lighter"&&d.facing===1&&d.sw===49&&d.sh===43));
  // Second actual ghost now faces left: original crossing and source facing
  // at begin are independent of the P1 seat label.
  const second=await sourceGhost(180,4);
  assert.deepEqual(second.ghostStepFx.events.filter(e=>e.type==="spawn").slice(-2).map(e=>[e.walkFrame,e.facing]),[[12,-1],[20,-1]]);
  const beforeReject=await read();assert(beforeReject.p1.ghostOverload);
  await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");await p.clock.runFor(100);await p.keyboard.up("KeyS");await p.keyboard.up("KeyL");
  assert.equal((await read()).p1.qi,beforeReject.p1.qi);
  assert.equal((await proof()).audio.length,4);
  const finalProof=await proof();assert(finalProof.draws.some(d=>d.facing===-1&&d.blend==="lighter"));
  // Genuine return-title path while an independent ghost effect tail still
  // exists. No retired effect renders or plays after the original owner exits.
  const titleGen=await p.evaluate(()=>bvnStockTitleEvidence.generation);
  await pulse("Escape");const menu=await waitFight((r,f)=>f.pause?.open,"pause before return title");
  assert(menu.last.ghostStepFx.instances.length>0);
  const tapRow=async row=>{const c=await p.locator("#duel").boundingBox();await p.touchscreen.tap(c.x+(row.x+row.width/2)*c.width/800,c.y+(row.y+row.height/2)*c.height/600);};
  const btn=menu.pause.paint.rows.find(r=>r.key==="game-title");assert(btn);await tapRow(btn);await p.clock.runFor(80);await tapRow(btn);
  const confirm=await waitFight((r,f)=>f.pause?.titleConfirm?.tweenProgress===1,"source title confirm");
  const yes=confirm.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");assert(yes);
  await tapRow(yes);await p.clock.runFor(80);await tapRow(yes);
  let returned=false;for(let i=0;i<200;i++){returned=await p.evaluate(g=>bvnStockTitleEvidence?.phase==="title"&&bvnStockTitleEvidence.generation>g,titleGen);if(returned)break;await p.clock.runFor(22);}
  assert(returned,"actual returned to original title");
  const cleared=await proof();await p.clock.runFor(400);
  assert.deepEqual(await proof(),cleared,"retired ghost effect must not draw or play on title");
  console.log(JSON.stringify({actualAudio:cleared.audio,draws:cleared.draws.length,sourceFrames:[...firstFrames].sort((a,b)=>a-b),spawnTicks:spawns.map(e=>e.fxTick),removeTicks:removals.map(e=>e.fxTick),pauseHeld:true,overloadRejected:true,realReturnedTitle:true}));
}
