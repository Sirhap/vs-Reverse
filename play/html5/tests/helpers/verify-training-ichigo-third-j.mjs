import assert from "node:assert/strict";
export function observeIchigoThirdJ(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
  if(this.canvas.id==="duel"&&args.length===8){
   if(img.width===127&&img.height===801)draws.push(["j3",args[1],Math.sign(this.getTransform().a)]);
   if(img.width===283&&img.height===2547&&this.globalCompositeOperation==="lighter")draws.push(["hit6",args[1]]);
  }
  return Reflect.apply(draw,this,[img,...args]);
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer,id=b&&!this.loop&&({"22050/2/8261":149,"22050/1/9024":29,"22050/1/10944":1})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
  if(id)audio.push(id);return Reflect.apply(start,this,args);
 };
 Object.defineProperty(window,"__thirdJDraws",{get:()=>draws.slice()});Object.defineProperty(window,"__thirdJAudio",{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoThirdJ({p,cdp,waitFight,born,missing=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),since=async t=>(await rows()).filter(r=>r.tick>=t);
 const idle=()=>waitFight(r=>!r.p1.j&&r.p1.frame===1,"Ichigo release");
 if(missing){
  await p.keyboard.down("j");const first=await waitFight(r=>r.p1.admitted===127,"J1");await waitFight(r=>r.p1.admitted===144,"J2 retained");
  await waitFight(r=>r.p1.frame===161,"J2 tail without J3");await p.keyboard.up("j");await idle();
  assert(!(await since(first.last.tick)).some(r=>r.p1.frame>=164&&r.p1.frame<184));assert(!(await p.evaluate(()=>window.__thirdJDraws)).length);
  assert(!(await p.evaluate(()=>window.__thirdJAudio)).length);console.log("missing J3: signed route remains J1/J2");return;
 }
 // Far reverse J3 via real keyboard; do not choose orientation from rendered proof.
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<born.p1.x-12,"reverse walk");
 await p.keyboard.down("j");const far=await waitFight(r=>r.p1.admitted===127,"reverse J1");
 await p.keyboard.up("a");await waitFight(r=>r.p1.admitted===144,"reverse J2");
 await waitFight(r=>r.p1.admitted===164,"reverse J3");await p.keyboard.up("j");await idle();
 assert(!(await since(far.last.tick)).some(r=>r.contacts.length));
 // Actual W+J at second grant must not silently enter neutral J3.
 await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===144,"J2 before directional veto");await waitFight(r=>r.p1.frame===151,"pregrant");
 await p.keyboard.down("w");await waitFight(r=>r.p1.admitted===238,"W+J now consumes source skill2 grant instead of neutral J3");await p.keyboard.up("w");await p.keyboard.up("j");await idle();
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
 await waitFight(r=>r.p1.facing===1&&r.p2.facing===-1&&Math.abs(r.p1.x-r.p2.x)<=43,"near real original BDMN");
 await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
 const r=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();assert(r);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:13,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}]});
 const start=await waitFight(r=>r.p1.admitted===127,"touch J1");
 await waitFight(r=>r.p1.admitted===144,"touch J2");await waitFight(r=>r.p1.admitted===164,"touch J3");
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.p2.hp===840&&r.contacts.some(h=>h.id==="k3"),"70 damage");
 const contacts=(await since(start.last.tick)).flatMap(r=>r.contacts);
 assert.deepEqual(contacts.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["k1",1000,960],["k2",960,910],["k3",910,840]]);
 assert.equal(contacts[2].hitVO.hurtType,0);assert.equal(contacts[2].hitType,6);assert.deepEqual(contacts[2].hurtVelocity,{x:7,y:-13});
 assert.deepEqual([hit.last.p1.qi,hit.last.p2.qi],[300,300]);
 await waitFight(r=>r.p2.y<520&&r.p2.actionState===21,"ordinary airborne hurt, not knockdown");
 await waitFight(r=>r.p2.frame===1&&r.p2.y===570&&r.p2.hp===1000,"alive original idle restored");
 const trace=await since(start.last.tick);assert(!trace.some(r=>r.p2.actionState===22||r.p2.frame>=1046));
 const proof=await p.evaluate(()=>({draw:window.__thirdJDraws,audio:window.__thirdJAudio,fx:bvnStockTrainingFightEvidence.thirdJ}));
 assert(proof.draw.some(r=>r[0]==="j3"&&r[2]===1)&&proof.draw.some(r=>r[0]==="j3"&&r[2]===-1));assert(proof.draw.some(r=>r[0]==="hit6"));assert.deepEqual(proof.audio.filter(x=>x!==1),[149,149,29]);
 console.log(JSON.stringify({contacts:contacts.map(h=>[h.id,h.sourceFrame,h.hpAfter]),tail:trace.at(-1),audio:proof.audio,fx:proof.fx,draw:proof.draw.length}));
}
