import assert from "node:assert/strict";
// Real physical keys at normal Mode20. Existing fixture picks enemy and
// legal CPU rolls only; no actor, HP, stage position or receipt writes.
export async function verifyArcadeIchigoAirDash({p}){
 const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground();let g=initial;
 const until=async(c,label)=>{for(let i=0;i<1000;i++){g=await ground();if(c(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(8);}assert.fail(label+JSON.stringify(g));};
 const launches=g=>g.playerDash.events.filter(e=>e.type==="dash-launch"&&e.airborne);
 await p.evaluate(()=>{window.arcAirLProof={audio:0,actor:0,shadow:0,airFx:0};const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
   AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&b.length===17952&&b.sampleRate===22050&&b.numberOfChannels===1)window.arcAirLProof.audio++;return start.apply(this,args);};
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){
     if(im?.width===76&&im.height===193){if(this.globalAlpha<1)window.arcAirLProof.shadow++;else window.arcAirLProof.actor++;}
     if(im?.width===69&&im.height===1028)window.arcAirLProof.airFx++;}return draw.call(this,im,...args);};
 });
 const runs=[];
 for(const sign of [-1,1]){
   const dir=sign===1?"d":"a",opposite=sign===1?"a":"d",before=await ground(),n=launches(before).length;
   await p.keyboard.down(dir);await until(g=>g.p1.pose==="walk"&&g.p1.facing===sign,"real directional walk");
   await p.keyboard.down("k");const jump=await until(g=>g.p1.inAir&&g.p1.y<before.p1.y-28,"real first K");await p.keyboard.up("k");await p.keyboard.up(dir);
   assert.equal(jump.p1.facing,sign);assert.equal(jump.p1.jump.jumpTimes,1);
   await p.keyboard.down(opposite);await p.keyboard.down("l");
   const launched=await until(g=>launches(g).length===n+1,"original air L F35");
   await p.keyboard.up(opposite);
   assert.equal(launched.p1.airDash,true);assert.equal(launched.p1.energy,Math.max(0,jump.p1.energy-30));assert.equal(launched.p1.vecX,sign*15);
   assert.equal(launched.p1.facing,sign);assert.equal(launched.p1.jumpTimes,0);assert.equal(launched.p1.isApplyG,false);assert.equal(launched.p1.hittable,false);
   const brake=await until(g=>g.p1.pose==="dash"&&g.p1.frame===46,"original F46 brake");
   assert.equal(brake.p1.y,launched.p1.y);assert.equal(brake.p1.dampingX,7.5);assert.equal(brake.p1.hittable,true);
   const fall=await until(g=>g.p1.pose==="jump"&&g.p1.frame===69,"original F49 resumes fall");
   assert.equal(fall.p1.jump.jumpTimes,0);
   const done=await until(g=>g.p1.pose==="idle"&&g.p1.frame===1,"real landing after L");
   assert.equal(launches(done).length,n+1);await p.keyboard.up("l");await p.clock.runFor(34);
   runs.push({jump:jump.p1,launched:launched.p1,brake:brake.p1,fall:fall.p1,done:done.p1,events:done.playerDash.events.slice(-4)});
 }
 const media=await p.evaluate(()=>window.arcAirLProof);
 assert.equal(media.audio,2);assert(media.actor>0&&media.shadow>0&&media.airFx>0);
 assert.equal(g.p1.hp,initial.p1.hp);assert.equal(g.p2.hp,initial.p2.hp);assert.equal(g.score,initial.score);
 console.log(JSON.stringify({airL:runs,media,score:g.score}));
}
