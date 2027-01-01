import assert from "node:assert/strict";

export function observeRukiaGhost(){
  const paint={dust:[],pcm:[],shadow:0};
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const result=Reflect.apply(draw,this,[image,...args]);
    if(this.canvas.id==="duel"&&args.length===8){
      if(image.width===255&&image.height===135&&this.globalCompositeOperation==="lighter")paint.dust.push(args.slice(0,4));
      if(this.globalAlpha>0&&this.globalAlpha<1)paint.shadow++;
    }
    return result;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const result=Reflect.apply(start,this,args),b=this.buffer;
    if(b&&!this.loop&&b.length===15968&&b.sampleRate===22050&&b.numberOfChannels===1)paint.pcm.push([b.length,b.sampleRate,b.numberOfChannels]);
    return result;
  };
  Object.defineProperty(window,"__rukiaGhostPaint",{get:()=>JSON.parse(JSON.stringify(paint))});
}

export async function verifyRukiaGhostGround({p,c,until,directShikai}){
 const wait=(fn,label,opts)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,opts).then(w=>w.g.r);
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const media=()=>p.evaluate(()=>__rukiaGhostPaint);
 const idle=()=>wait(r=>r.p1.frame===1&&r.p1.y===570&&r.p1.energy>=100&&r.p1Qi===300,"native idle and resources");
 const before=await idle(),observed=await media();
 // Real ordinary L must remain a dash, not the common ghost.
 await p.keyboard.down("KeyL");await wait(r=>r.p1Mode===(directShikai?"shikai-dash":"dash"),"ordinary L dash retained");await p.keyboard.up("KeyL");await idle();
 const start=await read();
 const touch=directShikai?await c.newCDPSession(p):null;
 if(touch){const points=await Promise.all(["KeyS","KeyL"].map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b?.width&&b.height);return {id:51+i,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});}
 else{await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");}
 const entry=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostStep.type==="ground","S+L original common ghost, not shunpo");
 if(touch)await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");}
 assert.deepEqual([entry.p1Qi,entry.p1.energy,entry.p1.ghostStep.dashCost,entry.p1.ghostCross,entry.p1.ghostCanBeHit],[240,20,0,true,false]);
 const moving=await wait(r=>r.p1.ghostStep?.phase==="active"&&Math.abs(r.p1.x-entry.p1.x)>10&&r.ghostShadow.captures>0,"ghost raw movement and residual image");
 const black=await p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===0&&d[i+1]===0&&d[i+2]===0&&d[i+3]===255)n++;return n;});
 assert(black>100000,"actual original black cinematic");
 const end=await wait(r=>r.p1.ghostStep?.phase==="ended","source ghost exits",{step:5});
 assert.equal(end.p1.ghostStep.steps,13);assert.equal(end.p1.frame,1);assert.equal(end.p1.ghostCross,false);assert.equal(end.p1.ghostCanBeHit,true);
 const rows=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const active=rows.filter(r=>r.world>=entry.world&&r.world<=end.world);
 assert(active.every(r=>r.p2.frame===entry.p2.frame&&r.p2.x===entry.p2.x&&r.p2.hp===entry.p2.hp&&!r.burstWorldRan));
 const expected=directShikai?[12,20]:[14,22],events=end.ghostFx.events.filter(e=>e.type==="spawn").map(e=>e.walkFrame);
 assert.deepEqual(events,expected);
 const after=await media();assert.equal(after.pcm.length-observed.pcm.length,2);assert(after.dust.length>observed.dust.length);assert(after.shadow>observed.shadow);
 console.log(JSON.stringify({role:directShikai?952:499,entry:[entry.p1.frame,entry.p1Qi,entry.p1.energy],movement:moving.p1.x-entry.p1.x,steps:end.p1.ghostStep.steps,black,fx:events,pcm:after.pcm.length-observed.pcm.length,shadow:end.ghostShadow.captures,frozen:active.length,start:start.p1.x,end:end.p1.x}));
 // First 80-point spend leaves 20. Source hasEnergy(...,true) permits
 // one more spend into overload, then absolutely rejects another.
 await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");
 const second=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1Qi===180,"source permits one stamina overload");await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");
 assert.equal(second.p1.energy,0);assert.equal(second.p1.ghostOverload,true);
 const secondEnd=await wait(r=>r.p1.ghostStep?.phase==="ended"&&r.p1Qi===180,"overloaded second ghost ends",{step:5});
 await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");await p.clock.runFor(110);await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");
 const third=await read();assert.equal(third.p1Qi,180);assert.notEqual(third.p1.ghostStep?.phase,"active");
 assert(!(await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.some(r=>r.world>t&&r.p1.ghostStep?.phase==="active"),secondEnd.world)));
 console.log(JSON.stringify({role:directShikai?952:499,overload:second.p1.ghostOverload,energy:second.p1.energy,rejectedThird:true,qi:third.p1Qi}));
 await idle();
 // A real opposing J already under way must be frozen, then continue.
 await p.keyboard.down("Numpad1");
 const attack=await wait(r=>r.p2Mode==="j1"&&r.p2.frame>=128&&r.p2.frame<132,"real P2 native first J",{step:5});
 await p.keyboard.up("Numpad1");await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");
 const live=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1Qi===240,"ghost during actual opposing J",{step:5});
 await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");
 const done=await wait(r=>r.p1.ghostStep?.phase==="ended","exclusive release",{step:5});
 assert.deepEqual([done.p2.frame,done.p2.x,done.p2.hp],[live.p2.frame,live.p2.x,live.p2.hp]);
 assert(live.p2.frame===attack.p2.frame||live.p2.frame===attack.p2.frame+1);
 const resumed=await wait(r=>r.p2.frame!==live.p2.frame,"opposing original clock resumes");
 console.log(JSON.stringify({role:directShikai?952:499,opposing:[attack.p2.frame,live.p2.frame,done.p2.frame,resumed.p2.frame]}));
 await idle();
}
