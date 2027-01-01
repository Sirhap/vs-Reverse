import assert from "node:assert/strict";
export function observeIchigoAirU(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&args.length===8){const m=this.getTransform();if(img.width===202&&img.height===1611)draws.push(["air-u",args[1],Math.sign(m.a)]);if(img.width===220&&img.height===1050&&this.globalCompositeOperation==="lighter")draws.push(["guard663",args[1]]);if(img.width===56&&img.height===507&&Math.abs(m.b)>.3)draws.push(["107",args[1],m.a,m.b,m.c,m.d]);}return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/1/15868":84,"22050/1/12691":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22,"44100/1/2778":73,"22050/1/14842":26})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__airUDraw",{get:()=>draws.slice()});Object.defineProperty(window,"__airUAudio",{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoAirU({p,cdp,waitFight,born,missing=false,follow=false,extra=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 const shot=async min=>{await p.keyboard.down("k");await waitFight(r=>r.p1.y<min&&r.p1.actionState===14,"real natural jump");await p.keyboard.up("k");await p.keyboard.down("u");const e=await waitFight(r=>r.p1.admitted===103,"source air U");await p.keyboard.up("u");return e;};
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<born.p1.x-30&&r.p1.facing===-1,"reverse far move");await p.keyboard.up("a");await idle();
 if(missing){await p.keyboard.down("k");await waitFight(r=>r.p1.y<525,"real jump");await p.keyboard.up("k");await p.keyboard.down("u");await p.clock.runFor(1200);await p.keyboard.up("u");assert(!(await rows()).some(r=>r.p1.admitted===103||r.airUShots?.length));console.log("air U missing original actor refused");return;}
 const far=await shot(525);const f=await waitFight(r=>r.airUShots?.length,"source rotated shot");const a=f.last.airUShots[0];assert.deepEqual([a.vx,a.vy,a.facing],[-6,6,-1]);await waitFight(r=>r.airUShots?.some(s=>s.floorImpact),"original floor collision");await idle();
 const empty=(await rows()).filter(r=>r.tick>=far.last.tick);assert(!empty.some(r=>r.contacts.length));
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<72&&r.p1.facing===1&&r.p2.facing===-1,"near approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<510&&r.p1.actionState===14,"actual near higher launch");await p.keyboard.up("k");
 const btn=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(btn);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:31,x:Math.round(btn.x+btn.width/2),y:Math.round(btn.y+btn.height/2)}]});
 const start=await waitFight(r=>r.p1.admitted===103,"true touch air U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const h=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"real downward projectile contact");const c=h.last.contacts.find(c=>c.id==="tz");assert.deepEqual(c.hurtVelocity,{x:5,y:5});assert.equal(h.last.p2.actionState,22);
 await waitFight(r=>r.p2.frame===1070,"source live down");await idle();const proof=await p.evaluate(()=>({draw:__airUDraw,audio:__airUAudio}));assert(proof.draw.some(x=>x[0]==="107"&&x[2]>0&&x[3]>.3&&x[4]<-.3));assert(proof.draw.some(x=>x[0]==="107"&&x[2]<0&&x[3]>.3&&x[4]>.3));assert.deepEqual(proof.audio,[84,87,84,87,1,6,16,22]);console.log(JSON.stringify({far:a,hit:c,draw:proof.draw.length,audio:proof.audio,start:start.last.p1}));
 if(follow){
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<40&&r.p1.facing===1&&r.p2.facing===-1,"air J chain approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  const heldJ=process.env.BVN_HELD_AIR_J_U==="1",mediaBefore=heldJ?await p.evaluate(()=>({draw:__airUDraw.length,audio:__airUAudio.length})):null;
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<550&&r.p1.actionState===14,"actual chain jump");await p.keyboard.up("k");await p.keyboard.down("j");const j=await waitFight(r=>r.p1.admitted===87,"original air J");
  if(heldJ){
   await waitFight(r=>r.p1.frame===90&&r.p1.j,"held J before legal window");await p.keyboard.down("u");
   await waitFight(r=>r.p1.frame===93&&r.p1.j&&!r.p1.airJSkill,"early U cannot cancel held J");
  }else await p.keyboard.up("j");
  const grant=await waitFight(r=>r.p1.frame===94&&r.p1.airJSkill,"F94 source air skill grant");
  if(!heldJ)await p.keyboard.down("u");
  const entry=await waitFight(r=>r.p1.admitted===103,"actual F94 air U follow");
  if(heldJ){assert(grant.last.p1.j&&entry.last.p1.j);assert.equal(entry.last.world,grant.last.world+1);await p.keyboard.up("j");}
  await p.keyboard.up("u");await waitFight(r=>r.airUShots?.length,"source detached follow");await idle();
  const trace=(await rows()).filter(r=>r.tick>=j.last.tick),list=trace.flatMap(r=>r.contacts);assert.equal(list[0]?.id,"tk");
  if(heldJ){
   assert.deepEqual(trace.filter(r=>r.p1.admitted===103).map(r=>r.world),[entry.last.world]);
   const media=await p.evaluate(()=>({draw:__airUDraw,audio:__airUAudio})),audio=media.audio.slice(mediaBefore.audio),draw=media.draw.slice(mediaBefore.draw);
   for(const id of [73,84,87])assert.equal(audio.filter(v=>v===id).length,1);
   assert(draw.some(r=>r[0]==="air-u")&&draw.some(r=>r[0]==="107"));
   console.log(JSON.stringify({heldJ:true,jFrame:j.last.p1.frame,grantWorld:grant.last.world,entryWorld:entry.last.world,earlyRejected:true,audio,draws:draw.length}));
  }
  console.log(JSON.stringify({follow:list.map(x=>[x.id,x.hpAfter,x.hurtVelocity])}));
 }
 if(extra){
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<65&&r.p1.facing===1&&r.p2.facing===-1,"air opponent approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<505&&r.p1.actionState===14,"P1 original higher jump");await p.keyboard.up("k");await p.keyboard.down("Numpad2");await p.keyboard.down("u");await waitFight(r=>r.p1.admitted===103,"real U after P2 starts jump");await p.keyboard.up("u");await waitFight(r=>r.p2.actionState===14&&r.p2.y<550,"P2 actual jump");await p.keyboard.up("Numpad2");
  const h=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"original downward U airborne hit");const c=h.last.contacts.find(c=>c.id==="tz");assert(h.last.p2.y<570);assert.deepEqual(c.hurtVelocity,{x:5,y:5});assert.equal(h.last.p2.actionState,22);await waitFight(r=>r.p2.frame===1070,"original air fly/down sequence");await idle();console.log(JSON.stringify({air:c,targetY:h.last.p2.y}));
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<72&&r.p1.facing===1&&r.p2.facing===-1,"guard projectile approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding,"real standing guard");await shot(510);const guard=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.kind==="block"),"true original heavy guard");const g=guard.last.contacts.find(c=>c.id==="tz");assert.deepEqual([g.hpAfter,g.energyAfter,g.hitGap,g.holdAnimation],[996,84,8,10]);await p.keyboard.up("ArrowDown");await idle();
  const audio=await p.evaluate(()=>__airUAudio);assert(audio.includes(26));const guardDraw=(await p.evaluate(()=>__airUDraw)).filter(x=>x[0]==="guard663");assert(guardDraw.length>0);console.log(JSON.stringify({guard:g,audio,guardDraw:guardDraw.length}));
 }

}
