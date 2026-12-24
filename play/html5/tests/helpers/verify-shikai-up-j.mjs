import assert from "node:assert/strict";
export function recordShikaiUpJ(){
 const draws={actor:0,slash:0,ice:0,attached:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){
   if(im.width===139&&im.height===1596)draws.actor++;
   if(im.width===197&&im.height>700)draws.ice++;
   if(im.width===133&&im.height>1000)draws.attached++;
   if(im.width===116&&im.height===605)draws.slash++;
  }return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiUpJ={draws,sounds};
}
export async function verifyShikaiUpJ({p,c,until,down,up,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed host before W+J");const cdp=touchCombat?await c.newCDPSession(p):null;
 const from=(await rows()).at(-1).world;
 if(cdp){const controls=await Promise.all(["KeyW","KeyJ"].map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));
  assert(controls.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:controls.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2}))});}
 else{await down("w");await down("j");}
 await wait(w=>w.g.r.p1Mode==="shikai-up-j","actual W+J request");
 if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("j");await up("w");}
 await wait(w=>idle(w)&&!w.g.r.iceStatus,"source teleport skill and real target recovery");
 const r=(await rows()).filter(r=>r.world>=from),hits=r.flatMap(w=>w.shikaiUpJContact?[w.shikaiUpJContact]:[]),events=r.flatMap(w=>w.events),native=await p.evaluate(()=>__shikaiUpJ);
 const teleport=events.find(e=>e.type==="shikai-up-j-teleport"),hidden=[...new Set(r.filter(w=>w.shikaiUpJHidden).map(w=>w.p1.frame))],noBody=[...new Set(r.filter(w=>w.p1.phase==="shikai-up-j"&&!w.p1.bodyWarm).map(w=>w.p1.frame))],slow=[...new Set(r.map(w=>w.shikaiUpJSlow).filter(Boolean))];
 console.log(JSON.stringify({ready:[ready.g.r.p1.x,ready.g.r.p2.x],teleport,hidden,noBody,slow,hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),native,ice:r.filter(w=>w.iceStatus?.tinted).length}));
 assert(teleport&&teleport.frame===361&&Math.abs(teleport.x-teleport.targetX)===50&&Math.sign(teleport.targetX-teleport.x)===teleport.facing&&Math.abs(teleport.from-teleport.x)>100);
 assert.deepEqual(hidden,[358,359,360]);
 for(let f=356;f<=364;f++)assert(noBody.includes(f),"source missing body "+f);
 assert(r.some(w=>w.p1.frame===365&&w.p1.bodyWarm));
 assert.deepEqual(slow,Array.from({length:17},(_,i)=>17-i));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["kj2",366,1000,980],["kj21",373,980,920]]);
 assert(hits[1].hurtVelocity.y===-10);
 assert(r.some(w=>w.iceStatus?.tinted)&&r.some(w=>w.iceStatus?.finished));
 assert(events.some(e=>e.type==="shikai-up-j-dash"&&e.frame===356&&e.effect===386&&e.sound===18));
 assert.deepEqual(events.filter(e=>e.type==="shikai-up-j-swing").map(e=>[e.frame,e.soundId]),[[357,670],[366,142],[366,143]]);
 assert(native.draws.actor>0&&native.draws.slash>0&&native.draws.ice>0&&native.draws.attached>0);
 assert([4005,13824,8261,7423,32128].every(n=>native.sounds.includes(n)));
}
