import assert from "node:assert/strict";
export function recordGigaiGuardIncoming(){
 const draws={actor:0,hurt:0,guard:0,break:0,hit:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){const key={"36/95":"actor","47/142":"hurt","52/462":"guard","756/756":"break","59/184":"hit"}[im.width+"/"+im.height];if(key)draws[key]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiGuardIncoming={draws,sounds};
}
export async function verifyGigaiGuardIncoming({p,c,until,down,up,touchCombat,approach}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),
  media=()=>p.evaluate(()=>__gigaiGuardIncoming),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null,low=process.env.BVN_GIGAI_GUARD_INCOMING==="break";
 async function keys(ks,on){if(cdp){const bs=await Promise.all(ks.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(bs.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?bs.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else for(const k of on?ks:ks.slice().reverse())await (on?down(k):up(k));}
 await wait(idle,"original gigai standing");
 if(low){
  // Five physical directional dashes. The final approach needs a real remaining
  // near distance without injecting stamina or actor coordinates.
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<242,"original dash staging gap");await up("d");await wait(idle,"before drain");
  for(const dir of [1,-1,1,-1,1]){
   const ks=[dir===1?"d":"a","l"];await keys(ks,true);
   await wait(w=>w.g.r.p1Mode==="dash"&&w.g.r.p1.facing===dir,"native directional drain");await keys(ks,false);await wait(idle,"native dash returned");
  }
  const s=(await wait(idle,"depleted gigai")).g.r;console.log(JSON.stringify({lowGap:s.p2.x-s.p1.x,energy:s.p1.energy}));assert(s.p1.energy<4);
  if(s.p2.x-s.p1.x>43){await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<40,"physical residual gap");await up("d");await wait(idle,"low guard range");}
 }else{
  await approach();
  // Orient away for a real back strike; no forged facing. Remain near.
  await down("a");await wait(w=>w.g.r.p1.facing===-1,"turn away");await up("a");await wait(idle,"rear facing settled");
 }
 const stamp=(await rows()).at(-1).world,old=await media();
 await keys(["s"],true);
 const warm=(await wait(w=>w.g.r.p1Mode==="guard"&&w.g.r.p1.frame===833&&w.g.r.p1.defenseActive,"original #499 guard warm")).g.r;
 console.log(JSON.stringify({warm:{x:warm.p1.x,facing:warm.p1.facing,p2x:warm.p2.x,p2facing:warm.p2.facing,energy:warm.p1.energy}}));
 assert.equal(warm.p1.facing,low?1:-1);if(low)assert(warm.p1.energy<4);
 await p.keyboard.down("Numpad1");await wait(w=>!!w.g.r.gigaiGuardContact,"original Naruto J on #499 guard");await p.keyboard.up("Numpad1");await keys(["s"],false);
 await wait(idle,"first-form original hurt recovered",30);
 const rs=(await rows()).filter(w=>w.world>=stamp),hits=rs.flatMap(w=>w.gigaiGuardContact?[w.gigaiGuardContact]:[]),native=await media(),sounds=native.sounds.slice(old.sounds.length);
 assert.equal(hits.length,1);const h=hits[0];
 console.log(JSON.stringify({kind:h.kind,frame:h.sourceFrame,victim:h.targetFrame,hp:[h.hpBefore,h.hpAfter],energy:[h.energyBefore,h.energyAfter],freeze:rs.find(w=>w.gigaiGuardContact).freeze,draws:native.draws,sounds,age:rs.filter(w=>w.animation&&w.p1Mode==="hurt"&&!w.freeze).length}));
 assert(h.kind===(low?"break":"hit")&&h.targetActor===499&&h.hpBefore===1000&&h.hpAfter===(low?997:980));
 assert(rs.some(w=>w.p1Mode==="hurt"&&w.p1.frame===854)&&rs.some(w=>w.p1Mode==="hurt"&&w.p1.frame===861));
 assert(native.draws.actor>old.draws.actor&&native.draws.hurt>old.draws.hurt);
 if(low){assert(h.energyCost===4&&h.energyAfter===0&&h.holdAnimation===42&&h.recoilX===-5&&h.breakFx.symbolId===679&&rs.find(w=>w.gigaiGuardContact).freeze===30);assert(native.draws.guard>old.draws.guard&&native.draws.break>old.draws.break&&sounds.includes(13824)&&sounds.includes(9216));}
 else{assert(h.effect.symbolId===662&&h.hurtVelocity.x===-2&&native.draws.hit>old.draws.hit&&sounds.includes(16128));}
 await wait(w=>idle(w)&&w.g.r.p1.hp===1000,"training HP returns after physical recovery",30);
}
