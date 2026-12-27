import assert from "node:assert/strict";
export function observeIchigoAirBreak(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...a){if(this.canvas.id==="duel"&&a.length===8){const id=({"52/462":"light","220/1050":"heavy","756/756":"impact","137/787":"airj","202/1611":"airu"})[img.width+"/"+img.height];if(id)draws.push([id,a[1],this.globalCompositeOperation]);}return Reflect.apply(draw,this,[img,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer,id=b&&!this.loop&&({"44100/1/2778":"air73","22050/1/13824":14,"22050/1/14842":26,"11025/1/9216":6,"22050/1/15868":84,"22050/1/12691":87})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__airBreak",{get:()=>({draws:draws.slice(),audio:audio.slice()})});
}
export async function verifyIchigoAirBreak({p,cdp,waitFight,which}){
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovery");
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<55&&r.p1.facing===1&&r.p2.facing===-1,"source real guard approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding&&r.p2.facing===-1,"actual source guard");
 await p.keyboard.down("s");await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===186,"real S+J energy primer");await p.keyboard.up("j");await p.keyboard.up("s");
 const primed=await waitFight(r=>r.contacts.some(x=>x.id==="kj1"&&x.kind==="block"),"original S+J 90 stamina block");assert.equal(primed.last.p2.energy,10);
 await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"original guard remains after primer");
 const before=await p.evaluate(()=>__airBreak),hits=[];
 for(let i=0;i<6;i++){
  let q=await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"actual original guard ready");
  if(which==="J"){
   await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1,"source air J guard shoulder");await p.keyboard.up("d");
  }else{
   if(q.last.p2.x-q.last.p1.x<60){await p.keyboard.down("a");await waitFight(r=>r.p2.x-r.p1.x>80,"correct detached projectile gap");await p.keyboard.up("a");}
   await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<70&&r.p1.facing===1,"correct facing projectile gap");await p.keyboard.up("d");
  }
  await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"source settled guard");
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<(which==="J"?550:510)&&r.p1.actionState===14,"source guard contact jump");await p.keyboard.up("k");
  const key=which.toLowerCase(),frame=which==="J"?87:103,id=which==="J"?"tk":"tz";
  await p.keyboard.down(key);await waitFight(r=>r.p1.admitted===frame,"original air guard action");await p.keyboard.up(key);
  const shot=await waitFight(r=>r.contacts.some(c=>c.id===id),"actual air guard contact");
  const c=shot.last.contacts.find(c=>c.id===id);assert(["block","break"].includes(c.kind));hits.push([c.kind,c.energyBefore,c.energyAfter,c.hpLost,c.hitGap,c.holdAnimation]);
  if(c.kind==="break"){
   assert.deepEqual([c.hpLost,c.energyAfter,c.holdAnimation,c.hitGap],which==="J"?[4.5,0,42,4]:[12,0,42,10]);assert.equal(shot.last.p2.actionState,21);
   await p.keyboard.up("ArrowDown");await idle();
   const after=await p.evaluate(()=>__airBreak),draws=after.draws.slice(before.draws.length),audio=after.audio.slice(before.audio.length);
   assert(draws.some(x=>x[0]===(which==="J"?"light":"heavy")&&x[2]==="lighter")&&draws.some(x=>x[0]==="impact"));assert(audio.includes(which==="J"?14:26)&&audio.includes(6));
   console.log(JSON.stringify({which,primed:10,hits,draw:draws.length,audio}));return;
  }
  await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"guard still held after source air attack");
 }
 throw Error("original guard was not exhausted: "+JSON.stringify(hits));
}
