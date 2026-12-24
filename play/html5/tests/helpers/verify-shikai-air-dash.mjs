import assert from "node:assert/strict";
export function recordShikaiAirDash(){
 const trace=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...r){
  if(this.canvas.id==="duel"&&r.length===8&&im instanceof ImageBitmap){
   const id=im.width===69&&im.height===1028?365:im.width===110&&im.height===538?386:im.width===68&&im.height===145?(this.globalAlpha<1?"shadow":"actor"):null;
   if(id)trace.push([id,Math.sign(this.getTransform().a),r[1],this.globalCompositeOperation]);
  }return Reflect.apply(draw,this,[im,...r]);
 };
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer?.length===17952&&this.buffer.sampleRate===22050)trace.push([18]);return Reflect.apply(start,this,a);};
 window.__shikaiAirDashNative=trace;
}
export async function verifyShikaiAirDash({p,c,until,down,up,touchCombat}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),wait=(fn,label,step=5)=>until(fn,label,{step,n:1200});
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 for(const direction of [1,-1]){
  await wait(w=>idle(w)&&w.g.r.p1.energy===100,"restored stamina before actual jump",25);
  const dir=direction===1?"d":"a",opp=direction===1?"a":"d";
  await down(dir);await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="walk"&&w.g.r.p1.facing===direction,"actual facing walk");await up(dir);
  const stamp=(await rows()).at(-1).world,index=await p.evaluate(()=>__shikaiAirDashNative.length);
  await chord([dir,"k"],true);
  await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<530&&w.g.r.p1.facing===direction,"actual jump above air dash height");await chord([dir,"k"],false);
  await chord([opp,"l"],true);
  const air=(await wait(w=>w.g.r.p1Mode==="shikai-air-dash"&&w.g.r.held.l,"actual transformed air shunpo")).g.r;
  await chord([opp,"l"],false);assert.equal(air.p1.facing,direction);assert.equal(air.p1.energy,70);assert.equal(air.p1.jumpTimes,0);
  await wait(w=>w.g.r.p1Mode==="shikai-air-dash"&&w.g.r.p1.frame>=35&&w.g.r.p1.frame<=39,"airborne grant not ordinary ground bisha");
  await chord(["s","i"],true);await wait(w=>w.g.r.p1Mode==="shikai-air-dash"&&w.g.r.held.i,"real attempted ground super while airborne");await chord(["s","i"],false);
  const fall=(await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.frame===68,"source F48 hands off F68")).g.r;
  await down("l");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y>fall.p1.y+4&&w.g.r.held.l,"no extra L airborne after jump slot consumed");await up("l");
  const link=direction===-1&&process.env.BVN_SHIKAI_AIR_DASH_LINK==="1";
  if(link){
   await down("u");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.phase==="air-u","actual source fall regrants original air U");await up("u");
  }
  await wait(w=>idle(w)&&!w.g.r.fireStatus&&!w.g.r.shikaiBullets.length,"original recovery from transformed air dash");
  const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),native=await p.evaluate(i=>__shikaiAirDashNative.slice(i),index);
  const enter=events.filter(e=>e.type==="shikai-air-dash-enter"),launch=events.filter(e=>e.type==="shikai-dash-launch"),active=r.filter(w=>w.p1Mode==="shikai-air-dash");
  assert.equal(enter.length,1);assert.equal(enter[0].energyBefore-enter[0].energyAfter,30);assert.equal(enter[0].frame,33);assert.equal(launch.length,1);assert.deepEqual([launch[0].frame,launch[0].effect,launch[0].sound,launch[0].facing],[34,365,18,direction]);
  assert(active.every(w=>w.p1.inAir&&w.p1.jumpTimes===0&&w.p1.isApplyG===false&&Math.abs(w.p1.y-launch[0].y)<1e-8));
  assert(active.some(w=>w.p1.frame===34&&w.dashCross&&w.p1.vecX===22.5*direction));
  assert(active.some(w=>w.p1.frame===45&&!w.dashCross&&w.p1.allowBeHit&&w.p1.dampingX===11.25));assert.equal(fall.p1.jumpTimes,0);
  assert(events.some(e=>e.type==="shikai-dash-fall"&&e.frame===48));assert(events.some(e=>e.type==="shikai-jump-land"&&e.frame===73));
  if(link)assert(events.some(e=>e.type==="shikai-air-u"&&!e.fromAirJ)&&events.some(e=>e.type==="shikai-u-fire"&&e.air));
  assert(!events.some(e=>e.type.includes("bisha-request")));assert(r.some(w=>w.shikaiDashFx.some(e=>e.source===365))&&!r.some(w=>w.shikaiDashFx.some(e=>e.source===386)));
  assert(r.some(w=>w.shikaiDashShadow.paintOrder.some(e=>e.facing===direction&&e.alpha<1)));
  for(const id of [365,"actor","shadow"])assert(native.some(([v,d,,op])=>v===id&&d===direction&&op==="source-over"));
  assert.equal(native.filter(([id])=>id===18).length,1);
  console.log(JSON.stringify({sourceShikaiAirDash:true,direction,link,enter:enter[0],launch:launch[0],fall:fall.p1,final:r.at(-1).p1.x,native:native.reduce((o,[id])=>(o[id]=(o[id]||0)+1,o),{})}));
 }
}
