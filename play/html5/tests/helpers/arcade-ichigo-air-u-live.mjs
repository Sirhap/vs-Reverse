import assert from "node:assert/strict";

// Normal Mode20, trusted physical keyboard. The fixture selects only the
// opponent and uses the existing controlled CPU roll; no state or receipt is injected.
export async function verifyArcadeIchigoAirU({p,mission}){
  const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground();let g=initial;const trace=[];
  const until=async(cond,label)=>{for(let i=0;i<420;i++){g=await ground();trace.push({tick:g.tick,reason:g.reason,p1:g.p1,p2:g.p2,shots:g.groundU?.airShots,contacts:g.contacts,freeze:g.freeze});if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2,shots:g.groundU?.airShots}));await p.clock.runFor(8);}console.log(JSON.stringify({trace}));assert.fail(label+JSON.stringify(g));};
  await p.evaluate(()=>{window.arcAirUProof={audio:[],body:0,shot:0};const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
    AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)window.arcAirUProof.audio.push([b.length,b.sampleRate,b.numberOfChannels]);return start.apply(this,args);};
    CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){if(im?.width===202&&im.height===1611)window.arcAirUProof.body++;if(im?.width===56&&im.height===507&&args.length===8&&Math.abs(this.getTransform().b)>.1)window.arcAirUProof.shot++;}return draw.call(this,im,...args);};});
  if(process.env.BVN_AIR_U_KON==="1"){
    await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<48,"approach original Kon");await p.keyboard.up("d");
    await p.keyboard.down("o");await until(g=>g.kon?.kon?.active,"real summon");await p.keyboard.up("o");
    const buff=await until(g=>g.kon?.buff?.attackRate===1.3,"source F69 owner power buff");
    await until(g=>g.kon.kon.frame===101&&!g.kon.kon.active,"source F101 retires assist");
    const before=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"both genuine idle");
    await p.keyboard.down("k");await until(g=>g.p1.inAir&&g.p1.y<initial.p1.y-40,"real K under buff");await p.keyboard.up("k");
    await p.keyboard.down("u");await until(g=>g.p1.frame===103,"real U startup");await p.keyboard.up("u");
    const stopped=await until(g=>g.reason,"boosted original fire is explicit boundary before mint");
    assert.equal(stopped.reason,"kon-power-air-u-entry");assert.equal(stopped.p1.frame,109);assert.equal(stopped.groundU.airShots.length,0);
    assert.equal(stopped.p2.hp,before.p2.hp);assert.equal(stopped.score,before.score);assert.equal(stopped.p1.qi,before.p1.qi+5);
    console.log(JSON.stringify({konAirUBoundary:{buff:buff.kon.buff,before:before.p1,stopped:stopped.p1,reason:stopped.reason,shots:stopped.groundU.airShots,score:stopped.score}}));
  }else if(process.env.BVN_AIR_U_CHAIN==="1"){
    await p.keyboard.down("a");await p.keyboard.down("k");
    await until(g=>g.p1.inAir&&g.p1.y<initial.p1.y-30,"real jump before link");await p.keyboard.up("a");await p.keyboard.up("k");
    await p.keyboard.down("j");await until(g=>g.p1.frame>=87&&g.p1.frame<=93,"real J startup");
    const grant=await until(g=>g.p1.frame===94,"authored skillAIR grant");
    await p.keyboard.down("u");const start=await until(g=>g.p1.frame>=103&&g.p1.frame<119,"real F94 AIR-J to U even while held J");
    await p.keyboard.up("j");await p.keyboard.up("u");
    const fire=await until(g=>g.groundU.airShots.length,"real detached look-left shot");
    const floor=await until(g=>g.groundU.airShots.some(s=>s.floorImpact),"real floor boundary");
    const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&!g.groundU.airShots.length,"real landing after chain");
    assert.equal(done.p2.hp,initial.p2.hp);assert.equal(done.score,initial.score);assert.equal(done.p1.qi,5);assert.equal(fire.groundU.airShots.length,1);assert.equal(fire.groundU.airShots[0].facing,start.p1.facing);
    const media=await p.evaluate(()=>window.arcAirUProof);assert(media.body>0&&media.shot>0);
    console.log(JSON.stringify({chain:{grant:grant.p1,start:start.p1,shot:fire.groundU.airShots,floor:floor.groundU.airShots,done:done.p1,score:done.score,media}}));
  }else{
    await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<105,"approach");await p.keyboard.up("d");
    await p.keyboard.down("k");const jump=await until(g=>g.p1.inAir&&g.p1.y<initial.p1.y-50,"real jump before Air U");await p.keyboard.up("k");
    await p.keyboard.down("u");const start=await until(g=>g.p1.frame>=103&&g.p1.frame<119,"real AIR U starts");await p.keyboard.up("u");
    const fire=await until(g=>g.groundU?.airShots?.length,"detached #107");const hit=await until(g=>g.contacts.some(h=>h.sourceAction==="ichigo-air-u"),"real hit");
    assert.equal(start.p1.qi,5);assert.equal(hit.p2.hp,initial.p2.hp-80);assert.equal(hit.freeze,24);
    const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&!g.groundU.airShots.length,"real recovery");
    const media=await p.evaluate(()=>window.arcAirUProof);
    console.log(JSON.stringify({jump:jump.p1,start:start.p1,fire:fire.groundU.airShots,hit:hit.contacts.at(-1),victim:hit.p2,done:done.p2,score:done.score,media,trace:trace.map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p2.vecY,r.p1.qi,r.p2.qi,r.freeze,r.shots?.map(s=>[s.frame,s.x,s.y])])}));
    assert.equal(done.score,initial.score+(mission.keyMode===0?280:224));assert.equal(done.p1.qi,13);assert.equal(done.p2.qi,6.4);assert(media.body>0&&media.shot>0);
    assert(media.audio.some(x=>x.join()==="15868,22050,1")&&media.audio.some(x=>x.join()==="12691,22050,1"));
  }
}
