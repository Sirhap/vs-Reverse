import assert from "node:assert/strict";
export function observeIchigoAirDash(){
 const sounds=[],draws=[],proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,start=AudioBufferSourceNode.prototype.start;
 proto.drawImage=function(im,...a){
  const out=Reflect.apply(draw,this,[im,...a]);
  if(this.canvas.id==="duel"&&a.length===8){
   const id=({"76/193":"actor","69/1028":"air","333/17":"land"})[im.width+"/"+im.height];
   if(id)draws.push([id,a[1],this.globalCompositeOperation,Math.sign(this.getTransform().a),this.globalAlpha]);
  }return out;
 };
 AudioBufferSourceNode.prototype.start=function(...a){
  const b=this.buffer;if(!this.loop&&this.context.state==="running"&&b?.sampleRate===22050&&b.numberOfChannels===1&&b.length===17952)sounds.push(18);
  return Reflect.apply(start,this,a);
 };
 Object.defineProperty(window,"__ichigoAirDash",{get:()=>({draws:draws.slice(),sounds:sounds.slice()})});
}
export async function verifyIchigoAirDash({p,cdp,waitFight}){
 const w=waitFight,m=()=>p.evaluate(()=>__ichigoAirDash),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const control=p.locator('#local-duel-controls [data-key="KeyL"]');assert.equal(await control.textContent(),"空冲");assert.equal(await control.getAttribute("aria-label"),"一号空中冲刺");
 const b=await control.boundingBox();assert(b?.width&&b.height);const t={id:16,x:b.x+b.width/2,y:b.y+b.height/2};
 const born=await w(r=>r.p1.frame===1&&r.p1.y===570,"original P1 standing");
 await p.keyboard.down("l");await p.clock.runFor(140);await p.keyboard.up("l");const ground=await w(r=>r.p1.frame===1&&!r.p1.dashHeld,"P1 ground L rejected");assert.equal(ground.last.p1.energy,100);assert.deepEqual((await m()).sounds,[]);
 await p.keyboard.down("k");await w(r=>r.p1.frame===54,"P1 original K windup");await p.keyboard.up("k");const air=await w(r=>r.p1.y<545,"P1 original airborne");
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[t]});
 const enter=await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-enter"&&e.airborne),"P1 native real air L");assert.equal(enter.last.p1.energy,70);assert(enter.last.p1.y<air.last.p1.y);
 const launch=await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-launch"&&e.airborne),"P1 source F35 dash");const origin=launch.last.p1;assert.deepEqual([launch.groundDash.fx[0].symbol,launch.groundDash.fx[0].sourceFrame,launch.groundDash.fx[0].y],[365,1,origin.y]);
 await p.keyboard.down("ArrowRight");const partner=await w(r=>r.p2.x>born.last.p2.x,"P2 native walking during P1 dash");await p.keyboard.up("ArrowRight");assert.equal(partner.last.p1.active,"dash");
 await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-stop"&&e.frame===46),"P1 source F46 brake");
 const end=await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-idle"&&e.frame===49),"P1 source F49 returns fall");
 assert.deepEqual([end.last.p1.frame,end.last.p1.y,end.last.ichigoJump.jumpTimes],[69,origin.y,0]);assert.equal(end.last.ichigoDashShadow.active,false);assert(end.last.ichigoDashShadow.oldestFirst.some(s=>s.rgbOffset.join()==="-200,-200,-200"));
 await p.clock.runFor(60);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await w(r=>r.p1.frame===74||r.p1.frame===75,"P1 actual landing");
 const landed=await w(r=>r.p1.frame===1&&r.p1.y===570,"P1 original idle");
 const trace=(await rows()).filter(r=>r.world>=enter.last.world),moving=trace.filter(r=>r.p1.active==="dash"),index=moving.findIndex(r=>r.ichigoDash.events.some(e=>e.type==="dash-launch"));assert(index>=0&&moving.every(r=>r.p1.y===origin.y));assert.equal(moving[index+1].p1.x-moving[index].p1.x,7.5);assert.equal(trace.flatMap(r=>r.ichigoDash?.events??[]).filter(e=>e.type==="dash-launch").length,1);
 const painted=await m();assert.deepEqual(painted.sounds,[18]);assert(painted.draws.some(r=>r[0]==="actor"&&r[4]<1)&&painted.draws.some(r=>r[0]==="actor")&&painted.draws.some(r=>r[0]==="air"&&r[1]===1)&&painted.draws.some(r=>r[0]==="land"));
 // Native second K consumes remaining budget; holding L cannot add a third air action.
 await p.keyboard.down("k");const double=await w(r=>r.ichigoJump?.event==="air-launch"&&r.ichigoJump.jumpTimes===0,"P1 second jump spends spare");await p.keyboard.up("k");await p.keyboard.down("l");await w(r=>r.p1.y<370&&r.p1.dashHeld,"P1 L while jump budget consumed");const doubleIdle=await w(r=>r.p1.frame===1&&r.p1.y===570,"P1 no second dash");await p.keyboard.up("l");
 assert(!(await rows()).filter(r=>r.world>double.last.world).some(r=>r.ichigoDash?.events.some(e=>e.type==="dash-enter")));assert.deepEqual((await m()).sounds,[18]);
 // Actual keyboard L in the other facing, after a fresh real K budget.
 await p.keyboard.down("a");await w(r=>r.p1.facing===-1&&r.p1.x<doubleIdle.last.p1.x-20,"P1 reverse facing");await p.keyboard.up("a");const fresh=await w(r=>r.p1.frame===1&&r.p1.energy>=100,"P1 real stamina regeneration");
 await p.keyboard.down("k");await w(r=>r.p1.frame===54,"reverse K windup");await p.keyboard.up("k");await w(r=>r.p1.y<545,"reverse airborne");await p.keyboard.down("l");
 const reverse=await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-launch"&&e.airborne),"actual keyboard reverse L");await p.keyboard.up("l");
 const reverseOrigin=reverse.last.p1;assert.equal(reverseOrigin.facing,-1);assert.equal(reverseOrigin.energy,fresh.last.p1.energy-30);
 await w(r=>r.ichigoDash?.events.some(e=>e.type==="dash-idle"),"reverse air dash returns fall");await w(r=>r.p1.frame===1&&r.p1.y===570,"reverse real landing");
 const revRows=(await rows()).filter(r=>r.world>=reverse.last.world&&r.p1.active==="dash");assert.equal(revRows[1].p1.x-revRows[0].p1.x,-7.5);assert.deepEqual((await m()).sounds,[18,18]);assert((await m()).draws.some(x=>x[0]==="actor"&&x[3]===-1));
 console.log(JSON.stringify({entry:34,launch:35,brake:46,fall:69,spare:0,stamina:70,worldSpeed:7.5,hoverY:origin.y,landY:doubleIdle.last.p1.y,shadow:[-200,-200,-200],sourceCel365:painted.draws.filter(x=>x[0]==="air").length,actorDraw:painted.draws.filter(x=>x[0]==="actor").length,shadowDraw:painted.draws.filter(x=>x[0]==="actor"&&x[4]<1).length,sound:18,keyboardReverse:true,energyRegenerated:fresh.last.p1.energy,partnerMovement:true,groundRejected:true,exhaustedJumpRejected:true}));
}
