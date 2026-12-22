import assert from "node:assert/strict";
export function recordDownJVoices(){
  const cues=[],start=AudioBufferSourceNode.prototype.start;
  const ids={"44100/2/18432":152,"22050/1/17952":18,"22050/1/12691":82,"11025/1/9216":6,"22050/1/10944":1,"22050/1/3990":17};
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer,id=b&&!this.loop&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(id&&this.context.state==="running")cues.push(id);return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__downJCues",{get:()=>cues.slice()});
}
export async function verifyRukiaDownJ({p,c,until,down,up,approach}){
  const cdp=await c.newCDPSession(p);
  const points=[];
  for(const [i,k] of ["KeyS","KeyJ"].entries()){
    const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();
    assert(r?.height>0);points.push({id:i+1,x:r.x+r.width/2,y:r.y+r.height/2});
  }
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({w:r.world,f:r.p1.frame,a:r.p1,
    b:r.p2,mode:r.p1Mode,slow:r.skillClock,freeze:r.freeze,h:r.downJContact,fx:r.downJImpactFx,dash:r.downJDashFx,events:r.events})));
  const audio=()=>p.evaluate(()=>window.__downJCues);
  const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  const start=(await rows()).at(-1).w;
  await down("s");await until(w=>w.g.r.held.s&&w.g.r.p1Mode==="guard","genuine guard before S+J");await p.clock.runFor(120);await up("s");
  assert(!(await rows()).some(r=>r.w>start&&r.mode==="down-j"));
  for(const direction of [1,-1]){
    await until(w=>idle(w)&&w.g.r.p2.hp===1000,"target restored");
    const since=(await rows()).at(-1).w,voiceIndex=(await audio()).length;
    // Actual separate physical contact points held on both visible seat-one buttons.
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    await until(w=>w.g.r.p1Mode==="down-j"&&w.g.r.held.j&&w.g.r.held.s,"physical down+attack");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await until(w=>w.g.r.p2.hp===940&&w.g.r.freeze>0,"authored down+J hit and stop");
    if(direction===1&&process.env.BVN_RUKIA_DOWN_J_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_DOWN_J_SHOT});
    await until(idle,"down+J and ordinary hurt-fall recovery");
    const run=(await rows()).filter(r=>r.w>since),entry=run.find(r=>r.events.some(e=>e.type==="down-j-request"&&e.frame===251)),warp=run.find(r=>r.f===261);
    const at=f=>run.find(r=>r.f===f)?.w;
    assert.equal(entry.a.facing,direction);assert.equal(warp.a.facing,-direction);
    assert(Math.abs(warp.a.x-(warp.b.x+30*direction))<1e-6);
    assert.equal(at(261)-at(258),9,"three actor advances take nine source world callbacks at 20 Hz");
    const slow=run.filter(r=>r.slow?.slowLeft>0);
    assert(slow.length===29&&slow.every(r=>r.slow.speedPlus===1/3&&r.slow.cameraTween===3));
    assert(run.some(r=>r.dash?.source===386));assert(run.some(r=>r.fx?.source===679));
    const hits=run.filter(r=>r.h);assert.equal(hits.length,1);assert([266,267].includes(hits[0].f));
    assert.equal(hits[0].freeze,24);assert.equal(hits[0].b.hp,940);
    assert(run.some(r=>r.b.frame===1033));assert(!run.some(r=>r.b.frame===1046||r.b.frame===1070));
    const heard=(await audio()).slice(voiceIndex);
    assert.deepEqual(heard.filter(id=>id!==1),[152,18,82,6,17]);
    assert(run.some(r=>r.b.frame===69)&&run.some(r=>r.b.frame===75));
    console.log(JSON.stringify({direction,crossedTo:warp.a.x,damage:60,freeze:24,slowWalls:slow.length,voices:heard}));
  }
  // At close range hold into J3, then add down while keeping attack held.
  // This tests F216 rather than substituting the standing move after J3 ends.
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"before linked attack");await approach();
  const before=(await rows()).at(-1).w;
  await p.keyboard.down("j");await until(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=204,"J3 before down+J");
  await p.keyboard.down("s");await until(w=>w.g.r.p1Mode==="down-j","F216 continuation");
  await p.keyboard.up("s");await p.keyboard.up("j");await until(idle,"linked down+J recovered");
  const linked=(await rows()).filter(r=>r.w>before),request=linked.flatMap(r=>r.events).find(e=>e.type==="down-j-request");
  assert.deepEqual([request.from,request.grantFrame],["j3",216]);
  const contact=linked.find(r=>r.h)?.h;assert(contact);assert.equal(contact.hpBefore-contact.hpAfter,60);
  console.log(JSON.stringify({chain:"J3→S+J",grantFrame:request.grantFrame,damage:60,priorHp:contact.hpBefore}));
  // A walking actor does not own this skill until defense is entered. Keep
  // horizontal input held all the way through, like holding a diagonal.
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"before moving down+J");
  const startWalk=(await rows()).at(-1);
  const away=startWalk.a.x>startWalk.b.x?"d":"a";
  await p.keyboard.down(away);await until(w=>Math.abs(w.g.r.p1.x-startWalk.a.x)>=15,"walking away");
  await p.keyboard.down("s");await p.keyboard.down("j");
  await until(w=>w.g.r.p1Mode==="down-j","walk → guard → down+J");
  await p.keyboard.up("j");await p.keyboard.up("s");await p.keyboard.up(away);
  await until(idle,"walking down+J recovered");
  const moving=(await rows()).filter(r=>r.w>startWalk.w);
  assert(moving.some(r=>r.mode==="guard"));assert(moving.some(r=>r.events.some(e=>e.type==="down-j-request"&&e.from==="guard")));
  assert(moving.some(r=>r.h?.rawDamage===60));
  console.log(JSON.stringify({walkToGuardToDownJ:true}));
  // Leave Rukia on the original left side for the shared neutral-J scenario.
  if((await rows()).at(-1).a.x>(await rows()).at(-1).b.x){
    await down("a");await until(w=>w.g.r.p1.x<w.g.r.p2.x-65,"physically cross back");await up("a");
    await until(w=>idle(w)&&w.g.r.p1.facing===1,"turn toward target");
  }
}
