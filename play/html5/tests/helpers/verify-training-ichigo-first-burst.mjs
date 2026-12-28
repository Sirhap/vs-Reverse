import assert from "node:assert/strict";
export function observeIchigoFirstBurst(){
 const audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,seen=new WeakSet();
 let art=0,gold=0;
 CanvasRenderingContext2D.prototype.drawImage=function(i,...args){if(this.canvas.id==="duel"){
  if(i.width===966&&i.height===2433)art++;
  if(i instanceof OffscreenCanvas&&!seen.has(i)){seen.add(i);const a=i.getContext("2d").getImageData(0,0,i.width,i.height).data;let n=0;
   for(let j=0;j<a.length;j+=4)if(a[j]===255&&a[j+1]===255&&a[j+2]===0&&a[j+3])n++;if(n>0)gold+=n;}
 }return Reflect.apply(draw,this,[i,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__firstBurst",{get:()=>({art,gold,audio:audio.slice()})});
}
export async function verifyIchigoFirstBurst({p,cdp,waitFight,low=false,touch=false,preGuard=false,corner=false,lowQi=false,overload=false,assistGuard=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.qi===300&&r.p2.hp===1000&&!r.p1.burst,"ordinary source stand");
 await idle();
 if(assistGuard){
  await p.keyboard.down("s");const warm=(await waitFight(r=>r.p1.frame===756&&r.p1.guarding,"real warm guard for original O assist")).last;
  await p.keyboard.down("o");const spawn=(await waitFight(r=>r.kon?.events?.some(e=>e.type==="kon-summon"),"original guard O summoned Kon")).last;
  await p.keyboard.up("o");await p.keyboard.up("s");assert.equal(spawn.p1.qi,300);assert(spawn.p1.fzqi<=.2+1e-6);assert(!spawn.p1.burst);
  await waitFight(r=>r.kon?.frame===15&&r.kon.mapHidden,"true native Kon freeze");
  await waitFight(r=>r.kon?.frame===30&&!r.kon.mapHidden,"true native Kon resumes");
  const buff=(await waitFight(r=>r.kon?.frame===69&&r.kon.buff,"true native Kon owner buff")).last;
  const ended=await waitFight(r=>r.kon?.events?.some(e=>e.type==="kon-remove"),"source Kon removed");
  assert((await rows()).filter(r=>r.tick>=warm.tick&&r.tick<=ended.last.tick).every(r=>!r.p1.burst));
  console.log(JSON.stringify({guard:warm.p1.frame,spawn:[spawn.p1.fzqi,spawn.p1.qi],buff:buff.kon.frame,removed:ended.last.kon.events}));return;
 }
 if(corner){await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>980,"actual east wall");await p.keyboard.up("ArrowRight");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1,"turn from east wall");await p.keyboard.up("ArrowLeft");await idle();}
 // Actual warm close frontal target with no assistance summoned.
 await p.keyboard.down("d");if(!corner)await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<40&&r.p1.facing===1&&r.p2.facing===-1,"same live bodies close");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 if(preGuard){await p.keyboard.down("s");await waitFight(r=>r.p1.frame===756&&r.p1.guarding,"true prior original guard");await p.keyboard.up("s");await idle();}
 if(low||overload){
  const paid=[];
  for(const dir of overload?["a","d"]:["a","d","a","d"]){await p.keyboard.down(dir);await p.keyboard.down("l");const w=await waitFight(r=>r.p1.active==="dash"&&r.p1.frame===35,"real 20 energy dash");paid.push(w.last.p1.energy);await p.keyboard.up("l");await p.keyboard.up(dir);await waitFight(r=>r.p1.frame===1,"real dash returns");await p.clock.runFor(35);}
  assert.deepEqual(paid,overload?[80,60]:[80,60,40,20]);
 }
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<40,"true actual opponent attack range");await p.keyboard.up("ArrowLeft");
 if(lowQi){
  await p.keyboard.down("a");await waitFight(r=>r.p2.x-r.p1.x>70&&r.p1.facing===-1,"original reverse super away from opponent");await p.keyboard.up("a");await idle();
  await p.keyboard.down("s");await p.keyboard.down("i");await waitFight(r=>r.p1.admitted===671&&r.p1.qi===0,"real reverse maximum super paid 300");await p.keyboard.up("i");await p.keyboard.up("s");
  await waitFight(r=>r.p1.frame===1&&r.p1.qi<100&&r.p2.hp===1000,"genuine reverse super ends before native Qi refill");
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<38,"actual reapproach before qi replenished");await p.keyboard.up("ArrowLeft");
 }
 await p.keyboard.down("Numpad1");
 const hit=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p2")&&r.p1.hp===980,"real first J ordinary hurt")).last;await p.keyboard.up("Numpad1");if(lowQi)assert.equal(hit.p1.qi,1.6);assert.equal(hit.p1.frame,777);
 const media=await p.evaluate(()=>__firstBurst);
 if(touch){const b=await p.locator('#local-duel-controls [data-key="KeyO"]').boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:b.x+b.width/2,y:b.y+b.height/2}]});}
 else await p.keyboard.down("o");
 const release=async()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up("o");
 if(low||lowQi){if(lowQi){await waitFight(r=>r.p1.frame>=780&&r.p1.frame<=784&&r.p1.qi<100,"held O during uninterrupted genuinely low qi");await release();}await waitFight(r=>r.p1.frame===1,"starved ordinary hurt recovers");if(!lowQi)await release();const t=(await rows()).filter(r=>r.tick>hit.tick),m=await p.evaluate(()=>__firstBurst);assert(!t.some(r=>r.p1.burst));assert(m.audio.slice(media.audio.length).every(n=>n!==21572&&n!==31505));if(low)assert(hit.p1.energy<50);else assert(hit.p1.qi<100);console.log(JSON.stringify({rejected:true,energy:hit.p1.energy,hitQi:hit.p1.qi,qi:t.at(-1).p1.qi,art:m.art}));return;}
 const start=(await waitFight(r=>r.p1.burst?.hold===42,"actual ordinary hurt O")).last;await release();assert.equal(start.p1.qi,200);assert.equal(start.p1.energy,0);assert.equal(start.p1.fzqi,100);if(overload){assert.equal(start.p1.burst.overload,true);assert(hit.p1.energy>=50&&hit.p1.energy<100);}
 const resume=(await waitFight(r=>r.p1.burst?.hold===0&&r.p1.burst.fx===911,"actual burst resumes")).last;
 const held=(await rows()).filter(r=>r.tick>=start.tick&&r.tick<=resume.tick);assert.equal(new Set(held.map(r=>r.world)).size,1);assert(held.length>=42);
 const strike=(await waitFight(r=>r.contacts.some(h=>h.type==="ichigo-burst"),"ordinary #642 true fixed area contact")).last;
 assert.equal(strike.p2.hp,950);assert.equal(strike.p1.qi,208.5);assert.equal(strike.p1.frame,1);
 await waitFight(r=>r.p2.frame===1051,"true original burst heavy fly landing");
 if(corner){
  const stable=(await waitFight(r=>r.p2.active==="move"&&r.p1.burst?.steel>0,"original Naruto down recovery within yellow steel")).last;
  console.log("steel window",stable.p1.x,stable.p2.x,stable.p1.burst);
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<34&&r.p2.facing===-1,"actual second fist approach");await p.keyboard.up("ArrowLeft");
  await p.keyboard.down("Numpad1");const h=(await waitFight(r=>r.contacts.some(h=>h.kind==="steel"&&h.target==="p1"),"ordinary O true source super steel second fist")).last;await p.keyboard.up("Numpad1");
  const c=h.contacts.find(h=>h.kind==="steel"&&h.target==="p1");assert.equal(c.superSteel,true);assert.equal(c.hpBefore-c.hpAfter,6);assert.equal(c.energyAfter,Math.max(0,c.energyBefore-4));console.log(JSON.stringify({steel:c.hpAfter,energy:[c.energyBefore,c.energyAfter],freeze:c.freeze,frame:h.p1.frame}));
 }
 const end=(await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000&&r.p2.frame===1&&r.p2.hp===1000&&!r.p1.burst,"both normal recover")).last;
 const trace=(await rows()).filter(r=>r.tick>=resume.tick&&r.tick<=end.tick);
 if(preGuard){for(let i=1;i<trace.length;i++)assert(trace[i-1].p1.energyCooldown-trace[i].p1.energyCooldown<=1,"one stamina callback, never double from old guard");}
 const m=await p.evaluate(()=>__firstBurst),pcm=m.audio.slice(media.audio.length);
 console.log(JSON.stringify({touch,start:[start.p1.frame,start.p1.qi,start.p1.energy,start.p1.fzqi],hold:held.length,hit:[strike.p1.frame,strike.p1.qi,strike.p2.hp],end:[end.p1.hp,end.p2.hp],art:m.art-media.art,gold:m.gold-media.gold,pcm}));
 assert(m.art-media.art>=40&&m.gold-media.gold>0);assert.equal(pcm.filter(n=>n===21572).length,1);assert.equal(pcm.filter(n=>n===31505).length,1);if(corner)assert(pcm.includes(30848),"original super steel contact PCM");
}
