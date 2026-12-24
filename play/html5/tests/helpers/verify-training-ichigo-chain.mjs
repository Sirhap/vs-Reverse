import assert from "node:assert/strict";
export function observeIchigoChain(){
  const cells=[],voices=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const r=Reflect.apply(draw,this,[image,...args]);
    if(this.canvas.id==="duel"&&args.length===8&&image.width===132&&image.height===499)
      cells.push([args[1],Math.sign(this.getTransform().a)]);
    return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    const id=b&&!this.loop&&({"44100/1/8064":73,"22050/1/7423":27})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(id)voices.push([id,this.context.state]);
    return r;
  };
  Object.defineProperty(window,"__chainDraws",{get:()=>cells.slice()});
  Object.defineProperty(window,"__chainVoices",{get:()=>voices.slice()});
}
export async function verifyTrainingIchigoChain({p,cdp,waitFight,born}){
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const since=async tick=>(await rows()).filter(r=>r.tick>=tick);
  const idle=()=>waitFight(r=>!r.p1.j&&r.p1.frame===1,"Ichigo did not release to idle");
  // W+J at grant time is not a neutral J continuation, nor queued after release.
  await p.keyboard.down("j");const neg=await waitFight(r=>r.p1.frame===133,"No real J1 before directional veto");
  await p.keyboard.down("w");await waitFight(r=>r.p1.frame===138,"Directional J incorrectly skipped source tail");
  await p.keyboard.up("j");await p.keyboard.up("w");await idle();
  assert(!(await since(neg.last.tick)).some(r=>r.p1.admitted===144));
  // Far (including failed direction-J grab distance), reversed, both strikes miss.
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<born.p1.x-12,"No reverse walk");
  await p.keyboard.down("j");
  const far=await waitFight(r=>r.p1.admitted===127&&r.p1.facing===-1,"Far direction-J must fall through to reverse attack");
  await p.keyboard.up("a");await waitFight(r=>r.p1.admitted===144,"Reverse far J2 did not admit");
  await p.keyboard.up("j");await idle();
  assert(!(await since(far.last.tick)).some(r=>r.contacts.length));
  assert((await p.evaluate(()=>window.__chainDraws)).some(([sy,dir])=>sy===167&&dir===-1));
  // Forward touch J held through the real grant: J1 and J2 land separately.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p1.facing===1&&Math.abs(r.p1.x-r.p2.x)<=43,"Both seats must approach real overlap");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
  const control=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();
  assert(control?.height>0);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:13,
    x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const near=await waitFight(r=>r.p1.admitted===127,"Physical touch J1 absent");
  const second=await waitFight(r=>r.p1.admitted===144&&r.p1.j,"Physical touch J2 absent");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hit=await waitFight(r=>r.p2.hp===910,"J2 did not cause distinct 50 damage");
  assert(second.last.tick>near.last.tick);
  const contacts=(await since(near.last.tick)).flatMap(r=>r.contacts);
  assert.deepEqual(contacts.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter]),[["k1",131,1000,960],["k2",148,960,910]]);
  assert.deepEqual([hit.last.p1.qi,hit.last.p2.qi],[300,300]); // Training retains original capped Qi.
  await idle();assert((await p.evaluate(()=>window.__chainDraws)).some(([sy,dir])=>sy===167&&dir===1));
  assert.deepEqual(await p.evaluate(()=>window.__chainVoices),[73,73,73,73,27,73,27].map(id=>[id,"running"]));
  console.log(JSON.stringify({source:"Mode40 default chain",contacts:contacts.map(c=>[c.id,c.sourceFrame,c.hpAfter]),reverseWhiff:true,directionVeto:true,realAudio:true}));
}
