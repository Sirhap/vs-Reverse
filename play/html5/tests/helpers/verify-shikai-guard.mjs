import assert from "node:assert/strict";
export function recordShikaiGuard(){
 const draws={actor:0,guard:0,break:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){if(im.width===44&&im.height===88)draws.actor++;if(im.width===52&&im.height===462)draws.guard++;if(im.width===756&&im.height===756)draws.break++;}
  return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiGuardNative={draws,sounds};
}
export async function verifyShikaiGuard({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null,low=process.env.BVN_SHIKAI_GUARD_LOW==="1";
 async function guard(on,away=false){const keys=away?["S","A"]:["S"];if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k+'"]').boundingBox()));assert(boxes.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k.toLowerCase());}else{for(const k of keys.slice().reverse())await up(k.toLowerCase());}}
 await wait(idle,"formed guard host");
 if(low){
  // Five actual alternating 20-energy dashes. Start far enough left that
  // the last right dash ends at a real near contact, without planting energy.
  const s=await wait(idle,"starting low energy route");if(s.g.r.p1.x>350){await down("a");await wait(w=>w.g.r.p1.x<350,"move to real dash geometry");await up("a");await wait(idle,"pre-dash host");}
  for(const dir of [1,-1,1,-1,1]){
   const key=dir===1?"d":"a",keys=[key,"l"];
   if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
   else{await down(key);await down("l");}
   await wait(w=>w.g.r.p1Mode==="shikai-dash"&&w.g.r.p1.facing===dir,"actual directional drain dash");
   if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   else{await up("l");await up(key);}await wait(idle,"drain dash returned");
  }
  const near=await wait(idle,"actual depleted host");console.log(JSON.stringify({lowHost:near.g.r.p1.energy,x:near.g.r.p1.x,target:near.g.r.p2.x}));
  assert(near.g.r.p1.energy<4);
 }else{await down("d");await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<43,"actual guard range");await up("d");await wait(idle,"near form");}
 const from=(await rows()).at(-1).world,nativeBefore=await p.evaluate(()=>__shikaiGuardNative);
 await guard(true);await wait(w=>w.g.r.p1Mode==="shikai-guard"&&w.g.r.p1.frame===929&&w.g.r.p1.defenseActive,"real #952 guard warm");
 await p.keyboard.down("Numpad1");const got=await wait(w=>!!w.g.r.shikaiGuardContact,"real Naruto J on transformed guard");await p.keyboard.up("Numpad1");await guard(false);
 await wait(idle,"actual guard / hurt recovery",30);
 const r=(await rows()).filter(w=>w.world>=from),hits=r.flatMap(w=>w.shikaiGuardContact?[w.shikaiGuardContact]:[]),native=await p.evaluate(()=>__shikaiGuardNative),events=r.flatMap(w=>w.events);
 console.log(JSON.stringify({low,hits:hits.map(h=>[h.kind,h.sourceFrame,h.targetFrame,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter]),fx:r.filter(w=>w.shikaiGuardFx?.source===571).length,break:r.filter(w=>w.shikaiGuardBreak).length,events:events.filter(e=>e.type.startsWith("shikai-guard")),sounds:native.sounds.slice(nativeBefore.sounds.length),draws:native.draws}));
 assert.equal(hits.length,1);const h=hits[0];
 assert(h.kind===(low?"break":"block")&&h.hitType===2&&h.hpBefore===1000&&h.hpAfter===(low?997:999));
 assert(h.energyCost===4&&h.energyAfter===Math.max(0,h.energyBefore-4)&&h.guardFx.symbolId===571);
 assert(r.some(w=>w.shikaiGuardFx?.source===571)&&native.draws.actor>nativeBefore.draws.actor&&native.draws.guard>nativeBefore.draws.guard&&native.sounds.slice(nativeBefore.sounds.length).includes(13824));
 if(low){assert(r.some(w=>w.p1Mode==="shikai"&&w.p1.phase==="hurt"&&w.p1.frame===950)&&r.some(w=>w.shikaiGuardBreak?.source===679)&&native.sounds.slice(nativeBefore.sounds.length).includes(9216)&&native.draws.break>nativeBefore.draws.break);}
 else{
  assert(events.some(e=>e.type==="shikai-guard-recovery"&&e.frame===932)&&events.some(e=>e.type==="shikai-guard-idle"));assert(r.some(w=>w.p1.defenseHiting));
  await wait(w=>idle(w)&&w.g.r.p1.hp===1000,"normal training hp restored",30);
  const start=(await rows()).at(-1).world;
  await guard(true,true);await wait(w=>w.g.r.p1Mode==="shikai-guard"&&w.g.r.p1.frame===929&&w.g.r.p1.defenseActive&&w.g.r.p1.facing===-1&&w.g.r.p2.facing===-1,"real rear-facing warmed guard");
  await p.keyboard.down("Numpad1");await wait(w=>!!w.g.r.shikaiGuardContact,"real rear contact");await p.keyboard.up("Numpad1");await guard(false,true);
  await wait(idle,"actual transformed ordinary hurt recovery");
  const rr=(await rows()).filter(w=>w.world>=start),rear=rr.find(w=>w.shikaiGuardContact)?.shikaiGuardContact;
  assert(rear?.kind==="hit"&&rear.hpBefore===1000&&rear.hpAfter===980&&rear.effect.symbolId===662);
  assert(rr.some(w=>w.p1Mode==="shikai"&&w.p1.phase==="hurt"&&w.p1.frame===950));
  console.log(JSON.stringify({rear:[rear.kind,rear.sourceFrame,rear.hpBefore,rear.hpAfter],recovered:true}));
  await wait(w=>idle(w)&&w.g.r.p1.hp===1000&&w.g.r.restore.seats.p1.qi===300,"guard cancel ready",30);
  const stamp=(await rows()).at(-1).world;
  await guard(true);await wait(w=>w.g.r.p1Mode==="shikai-guard"&&w.g.r.p1.frame===929&&w.g.r.p1.defenseActive,"warm source super grant");
  if(cdp){const boxes=await Promise.all(["S","I"].map(k=>p.locator('#local-duel-controls [data-key="Key'+k+'"]').boundingBox()));assert(boxes.every(Boolean));
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
  else await down("i");
  await wait(w=>w.g.r.p1Mode==="shikai-super-bisha","actual guarded S+I cancel");
  if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("i");await guard(false);}
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"actual guard cancel full recovery",35);
  const rr2=(await rows()).filter(w=>w.world>=stamp),events2=rr2.flatMap(w=>w.events),cancel=events2.find(e=>e.type==="shikai-guard-cancel"),req=events2.find(e=>e.type==="shikai-super-bisha-request");
  assert(cancel?.frame===929&&req?.from==="shikai-guard"&&req.grantFrame===929&&req.qiAfter===0&&rr2.some(w=>w.superScreen?.face));
  console.log(JSON.stringify({guardCancel:cancel.frame,qi:[req.qiBefore,req.qiAfter],recovered:true}));
 }
}
