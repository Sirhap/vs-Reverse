import assert from "node:assert/strict";
export function observeIchigoAirJ(){
 const draws=[],guardDraw=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&args.length===8){if(img.width===137&&img.height===787)draws.push([args[1],Math.sign(this.getTransform().a)]);if(img.width===52&&img.height===462&&this.globalCompositeOperation==="lighter")guardDraw.push(args[1]);}return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"44100/1/2778":"air73","22050/1/7423":27,"22050/1/13824":14})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__airJDraw",{get:()=>draws.slice()});Object.defineProperty(window,"__airJGuardDraw",{get:()=>guardDraw.slice()});Object.defineProperty(window,"__airJAudio",{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoAirJ({p,cdp,waitFight,born,missing=false,air=false,guard=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"original recovered");
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<born.p1.x-30&&r.p1.facing===-1,"reverse far move");await p.keyboard.up("a");await idle();
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<535&&r.p1.actionState===14,"natural far jump");await p.keyboard.up("k");await p.keyboard.down("j");
 if(missing){await p.clock.runFor(1200);await p.keyboard.up("j");const all=await rows();assert(!all.some(r=>r.p1.admitted===87));console.log("air J missing actor refused");return;}
 const far=await waitFight(r=>r.p1.admitted===87,"reverse air J");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===94&&r.p1.airJSkill,"F94 air skill grant");await idle();assert(!(await rows()).filter(r=>r.tick>=far.last.tick).some(r=>r.contacts.length));
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"close approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<550&&r.p1.actionState===14,"near actual jump");await p.keyboard.up("k");
 const btn=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();assert(btn);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:30,x:Math.round(btn.x+btn.width/2),y:Math.round(btn.y+btn.height/2)}]});
 const entry=await waitFight(r=>r.p1.admitted===87,"true touch air J");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==="tk"),"F91 air contact");const h=hit.last.contacts.find(c=>c.id==="tk");assert.deepEqual([h.sourceFrame,h.hpAfter,h.hurtVelocity],[91,970,{x:2,y:6}]);await idle();const proof=await p.evaluate(()=>({draw:__airJDraw,audio:__airJAudio}));assert(proof.draw.some(x=>x[0]===263&&x[1]===1));assert(proof.draw.some(x=>x[1]===-1));assert.deepEqual(proof.audio,["air73","air73",27]);console.log(JSON.stringify({hit:h,draw:proof.draw.length,audio:proof.audio,entry:entry.last.p1}));
 if(air){
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<37&&r.p1.facing===1&&r.p2.facing===-1,"air pair approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("k");await p.keyboard.down("Numpad2");await waitFight(r=>r.p1.y<510&&r.p2.y<510&&r.p1.actionState===14&&r.p2.actionState===14,"both seats real jump");await p.keyboard.up("k");await p.keyboard.up("Numpad2");
  await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===87,"actual aerial slash");await p.keyboard.up("j");
  const h=await waitFight(r=>r.contacts.some(x=>x.id==="tk"&&x.targetAirborne),"actual air-air contact");const c=h.last.contacts.find(x=>x.id==="tk");assert.deepEqual([c.hpAfter,c.hurtVelocity],[970,{x:2,y:6}]);assert.equal(h.last.p2.actionState,21);assert(h.last.p2.y<570);
  await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.y>h.last.p2.y,"original airborne ordinary hurt descends");await idle();console.log(JSON.stringify({air:{hit:c,p1:h.last.p1,p2:h.last.p2},audio:await p.evaluate(()=>__airJAudio)}));
 }

 if(guard){
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"guard pair approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding,"Naruto real guard");
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<550&&r.p1.actionState===14,"actual guarded contact jump");await p.keyboard.up("k");await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===87,"source guarded air J");await p.keyboard.up("j");
  const h=await waitFight(r=>r.contacts.some(x=>x.id==="tk"&&x.kind==="block"),"actual original guard");const c=h.last.contacts.find(x=>x.id==="tk");assert.deepEqual([c.hpAfter,c.energyAfter,c.hitGap,c.holdAnimation,c.guardFx.symbolId,c.guardFx.soundId],[998.5,94,4,5,571,14]);await p.keyboard.up("ArrowDown");await idle();
  const audio=await p.evaluate(()=>__airJAudio);assert.deepEqual(audio,["air73","air73",27,"air73",14]);const guardDraw=await p.evaluate(()=>__airJGuardDraw);assert(guardDraw.length>0);console.log(JSON.stringify({guard:c,audio,guardDraw:guardDraw.length}));
 }

}
