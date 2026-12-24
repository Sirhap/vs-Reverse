import assert from "node:assert/strict";
export function observeNarutoAirDash(){
 const sounds=[],draws=[],proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,start=AudioBufferSourceNode.prototype.start;
 proto.drawImage=function(im,...a){
  const out=Reflect.apply(draw,this,[im,...a]);
  if(this.canvas.id==="duel"&&a.length===8){
   const id=({"54/203":"actor","69/1028":"air","333/17":"land"})[im.width+"/"+im.height];
   if(id)draws.push([id,a[1],this.globalCompositeOperation]);
  }return out;
 };
 AudioBufferSourceNode.prototype.start=function(...a){
  const b=this.buffer;
  if(!this.loop&&this.context.state==="running"&&b?.sampleRate===22050&&b.numberOfChannels===1&&b.length===17952)sounds.push(18);
  return Reflect.apply(start,this,a);
 };
 Object.defineProperty(window,"__narutoAirDash",{get:()=>({draws:draws.slice(),sounds:sounds.slice()})});
}
export async function verifyNarutoAirDash({p,cdp,waitFight}){
 const w=async(f,why)=>waitFight(f,why),m=()=>p.evaluate(()=>__narutoAirDash);
 const control=p.locator('#local-duel-controls [data-key="Numpad3"]');
 assert.equal(await control.textContent(),"空冲");
 const b=await control.boundingBox();assert(b?.width&&b.height);
 const t={id:13,x:b.x+b.width/2,y:b.y+b.height/2};
 const start=await w(r=>r.p2.y===570&&r.p2.frame===1,"initial Naruto idle");
 assert.equal(start.groundDash.airOnly,true);
 await p.keyboard.down("Numpad3");await p.clock.runFor(140);await p.keyboard.up("Numpad3");
 const ground=await w(r=>r.p2.frame===1&&!r.p2.dashHeld,"ground dash is not admitted");
 assert.equal(ground.last.p2.energy,100);
 const media=await m();assert.deepEqual(media.sounds,[]);
 await p.keyboard.down("Numpad2");await w(r=>r.p2.frame===54,"real K windup");await p.keyboard.up("Numpad2");
 const airborne=await w(r=>r.p2.y<545,"real Naruto airborne");
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[t]});
 const enter=await w(r=>r.dash?.events.some(e=>e.type==="dash-enter"&&e.airborne),"native air dash");
 assert.equal(enter.last.p2.energy,70);
 assert(enter.last.p2.y<airborne.last.p2.y);
 const launch=await w(r=>r.dash?.events.some(e=>e.type==="dash-launch"&&e.airborne),"F35 airborne dash");
 const fx=launch.groundDash.fx[0],origin=launch.last.p2;
 assert.deepEqual([fx.symbol,fx.sourceFrame,fx.y],[365,1,origin.y]);
 await p.keyboard.down("a");const partner=await w(r=>r.p1.x<start.last.p1.x,"P1 normal walking remains available");
 await p.keyboard.up("a");
 assert(partner.last.p2.active==="dash");
 const end=await w(r=>r.dash?.events.some(e=>e.type==="dash-idle"),"F49 returns to original fall");
 assert.deepEqual([end.last.p2.frame,end.last.p2.y,end.last.narutoJump.jumpTimes],[69,origin.y,0]);
 assert(end.groundDash.shadow.active===false);
 assert(end.groundDash.shadow.oldestFirst.some(s=>s.rgbOffset.join()=== "255,0,0"));
 await p.clock.runFor(60);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await w(r=>r.p2.frame===74||r.p2.frame===75,"source landing");
 const landing=await w(r=>r.p2.frame===1&&r.p2.y===570,"main floor idle");
 const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=t),enter.last.world);
 const moving=trace.filter(r=>r.p2.active==="dash"),idx=moving.findIndex(r=>r.dash.events.some(e=>e.type==="dash-launch"));
 assert(idx>=0&&moving.every(r=>r.p2.y===origin.y));
 assert.equal(moving[idx+1].p2.x-moving[idx].p2.x,-10);
 assert(moving.some(r=>r.p2.frame===44));assert.equal(trace.flatMap(r=>r.dash.events).filter(e=>e.type==="dash-launch").length,1);
 assert.equal(landing.last.p2.hp,1000);assert.equal(landing.last.p1.hp,1000);
 const painted=await m();
 assert.deepEqual(painted.sounds.slice(media.sounds.length),[18]);
 assert(painted.draws.some(r=>r[0]==="actor")&&painted.draws.some(r=>r[0]==="air"&&r[1]===1)&&painted.draws.some(r=>r[0]==="land"));
 // The other original use of the spare jump excludes an aerial dash.
 await p.keyboard.down("Numpad2");
 const double=await w(r=>r.narutoJump?.event==="air-launch"&&r.narutoJump.jumpTimes===0,"native second jump consumes spare");
 await p.keyboard.up("Numpad2");await p.keyboard.down("Numpad3");
 await w(r=>r.p2.y<370&&r.p2.dashHeld,"real L while no air jumps remain");
 const doubleIdle=await w(r=>r.p2.frame===1&&r.p2.y===570,"land without a second dash");
 await p.keyboard.up("Numpad3");
 const blocked=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),double.last.world);
 assert(!blocked.some(r=>r.dash.events.some(e=>e.type==="dash-enter")));
 assert.deepEqual((await m()).sounds,painted.sounds);
 console.log(JSON.stringify({narutoDefaultAirDash:true,entry:34,launch:35,brake:44,fall:69,spare:0,
  stamina:enter.last.p2.energy,speed:-10,hoverY:origin.y,landY:doubleIdle.last.p2.y,effect:365,sound:18,
  shadowRGB:[255,0,0],nativeTouch:true,partnerMovement:true,groundRejected:true,exhaustedJumpRejected:true}));
}
