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

export async function verifyRukiaGhostVertical({p,c,until,directShikai}){
 const wait=(fn,label,opts)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,opts).then(w=>w.g.r);
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const media=()=>p.evaluate(()=>__rukiaGhostPaint);
 const idle=()=>wait(r=>r.p1.frame===1&&r.p1.y===570&&r.p1.energy>=100&&r.p1Qi===300,"true grounded restore");
 const start=directShikai?58:53,fall=directShikai?68:63;
 const release=async (touch,dir)=>{if(touch)await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("KeyL");await p.keyboard.up(dir);}};
 async function chord(type,{touch=false}={}){
  const dir=type==="up"?"KeyW":"KeyS",before=await read(),view=await media(),cdp=touch?await c.newCDPSession(p):null;
  if(cdp){const points=await Promise.all([dir,"KeyL"].map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b?.width&&b.height);return {id:71+i,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});}
  else{await p.keyboard.down(dir);await p.keyboard.down("KeyL");}
  const entry=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostStep.type===type,"real source "+type+" ghost, not ordinary dash",{step:5,n:250});
  await release(cdp,dir);
  assert.equal(entry.p1.frame,type==="up"?start:fall);assert.equal(entry.p1Qi,before.p1Qi-60);assert(entry.p1.ghostCross&&!entry.p1.ghostCanBeHit);
  assert.equal(entry.p1.ghostVy,type==="up"?-12:15);
  if(directShikai&&type==="down")assert([2,3].includes(entry.p1.ghostJumpChild));else assert.equal(entry.p1.ghostJumpChild,0);
  const during=await wait(r=>r.p1.ghostStep?.phase==="active"&&Math.abs(r.p1.y-entry.p1.y)>10,"real source vertical displacement",{step:5});
  const black=await p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===0&&d[i+1]===0&&d[i+2]===0&&d[i+3]===255)n++;return n;});assert(black>100000);
  const end=await wait(r=>r.p1.ghostStep?.phase==="ended","real vertical release",{step:5});assert(!end.p1.ghostCross&&end.p1.ghostCanBeHit);
  const after=await media();assert.equal(after.pcm.length,view.pcm.length,"vertical ghost does not fabricate main sound or ground dust cue");
  assert(after.shadow>view.shadow,"source residual pose actually painted");
  assert.deepEqual([end.p2.frame,end.p2.x,end.p2.hp],[entry.p2.frame,entry.p2.x,entry.p2.hp]);
  return {entry,end,black,motion:during.p1.y-entry.p1.y};
 }
 async function jump(){
  await p.keyboard.down("KeyK");const j=await wait(r=>r.p1.y<550&&r.p1.jumpTimes===1,"actual source first K");await p.keyboard.up("KeyK");return j;
 }
 function print(label,{entry,end,black,motion}){console.log(JSON.stringify({role:directShikai?952:499,label,entry:[entry.p1.frame,entry.p1Qi,entry.p1.energy,entry.p1.ghostStep.dashCost,entry.p1.ghostStep.jumpTimes],end:[end.p1.frame,end.p1.ghostStep.endJumps,end.p1.ghostStep.steps,end.p1.ghostStep.endReason],black,motion}));}
 await idle();let g=await chord("up",{touch:directShikai});
 assert.deepEqual([Math.round(g.entry.p1.energy*1e9)/1e9,g.entry.p1.ghostStep.dashCost,g.entry.p1.ghostStep.jumpTimes,g.end.p1.frame,g.end.p1.ghostStep.endJumps],[0,20,1,1,2]);
 assert(g.end.p1.y<570&&g.end.p1.ghostVy<0);assert(Math.abs(g.end.p1.ghostDampingY+g.end.p1.ghostVy/10)<1e-9);
 await wait(r=>r.p1.frame===fall&&r.p1.inAir,"original own fall after remembered floor idle");print("ground-up",g);await idle();
 await jump();g=await chord("up",{touch:!directShikai});
 assert.deepEqual([Math.round(g.entry.p1.energy*1e9)/1e9,g.entry.p1.ghostStep.dashCost,g.entry.p1.ghostStep.jumpTimes,g.end.p1.frame,g.end.p1.ghostStep.endJumps],[0,30,-1,fall,-1]);
 assert(g.entry.p1.ghostOverload);await p.keyboard.down("KeyK");await p.clock.runFor(90);await p.keyboard.up("KeyK");
 assert.equal((await read()).p1.jumpTimes,-1,"negative budget cannot mint another air K");print("air-up-paid",g);await idle();
 await jump();await wait(r=>r.p1.y<495,"actual high enough K for source shadow before early bottom");g=await chord("down",{touch:directShikai});
 assert.deepEqual([Math.round(g.entry.p1.energy*1e9)/1e9,g.entry.p1.ghostStep.dashCost,g.entry.p1.ghostStep.jumpTimes,g.end.p1.frame,g.end.p1.ghostStep.endJumps],[20,0,1,fall,1]);
 assert.equal(g.end.p1.ghostStep.endReason,"bottom");assert(g.end.p1.ghostStep.steps<13);print("air-down",g);await idle();
 await jump();await p.keyboard.down("KeyK");await wait(r=>r.p1.jumpTimes===0&&r.p1.frame===start,"real second K exhausts capacity");await p.keyboard.up("KeyK");
 g=await chord("up");assert.deepEqual([Math.round(g.entry.p1.energy*1e9)/1e9,g.entry.p1.ghostStep.dashCost,g.entry.p1.ghostStep.jumpTimes,g.end.p1.ghostStep.endJumps],[20,0,-1,-1]);
 print("air-up-exhausted",g);await idle();
}

export async function verifyRukiaGhostCoexist({p,until}){
 const wait=(fn,label,opts)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,opts).then(w=>w.g.r);
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const media=()=>p.evaluate(()=>({ghost:__rukiaGhostPaint,assists:__rukiaGarra}));
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const full=()=>wait(r=>r.p1.frame===1&&r.p1.y===570&&r.p1.energy>=100&&r.p1Qi===300&&r.p1.fzqi===100&&r.p2.fzqi===100,"original two full assist gauges");
 async function ghost(){
  await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");
  const e=await wait(r=>r.p1.ghostStep?.phase==="active","original source ghost with live assists",{step:5});await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");return e;
 }
 await full();await p.keyboard.down("KeyO");await p.keyboard.down("Numpad6");
 const both=await wait(r=>r.kon.visible&&r.garra.visible&&!r.kon.cinematic&&!r.garra.cinematic&&r.kon.frame<15&&r.garra.frame<22,"both native assists independently summon before exclusive animation",{step:5});
 await p.keyboard.up("KeyO");await p.keyboard.up("Numpad6");
 const entry=await ghost();assert(entry.kon.visible&&entry.garra.visible);
 const half=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostStep.steps>=7,"ghost caster alone advances",{step:5});
 const end=await wait(r=>r.p1.ghostStep?.phase==="ended","ghost finishes and unfreezes dual actors",{step:5});
 const held=(await rows()).filter(r=>r.world>=entry.world&&r.world<=end.world);
 assert(held.every(r=>!r.burstWorldRan&&r.kon.frame===entry.kon.frame&&r.garra.frame===entry.garra.frame&&r.p2.frame===entry.p2.frame&&r.p2.fzqi===entry.p2.fzqi));
 assert(half.p1.fzqi>entry.p1.fzqi&&end.p1.fzqi>half.p1.fzqi);
 const portal=entry.kon.visualEffects.find(e=>e.kind==="portal"),later=half.kon.visualEffects.find(e=>e.kind==="portal");
 assert(portal&&(!later||later.age>portal.age),"independent source portal effect clock keeps running");
 const thaw=await wait(r=>r.kon.frame>entry.kon.frame&&r.garra.frame>entry.garra.frame,"both actual source assist frames resume");
 // While the genuinely granted owner buff remains, test exclusive render
 // of that same owner rather than ordinary world or another actor.
 const poised=await wait(r=>r.kon.buff?.remaining>30&&!r.kon.buff.finished&&r.p1.frame===1&&r.p1.y===570&&r.p1Qi>=60,"real Kon F69 power and normal owner ready");
 const buffed=await ghost();assert(buffed.kon.buff?.remaining>0);
 const more=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostStep.steps>=7,"buffed caster exclusive render",{step:5});
 assert.equal(more.kon.buff.remaining,buffed.kon.buff.remaining-(more.world-buffed.world));
 const sustain=more.kon.powerEffects.find(e=>e.kind==="sustain");assert(sustain&&sustain.x===more.p1.x&&sustain.y===more.p1.y);
 const heard=await media();assert(heard.assists.kon>0&&heard.assists.actor>0&&heard.assists.konStarts>0&&heard.assists.voice.length>0);
 console.log(JSON.stringify({role:952,dual:{summoned:[both.kon.frame,both.garra.frame],frozen:[entry.kon.frame,entry.garra.frame],thawed:[thaw.kon.frame,thaw.garra.frame],casterFz:[entry.p1.fzqi,half.p1.fzqi,end.p1.fzqi],opponentFz:entry.p2.fzqi,portalAge:[portal.age,later?.age??"removed"],wallCount:held.length},buff:{ownerPower:poised.p1.hitPowerRate,remaining:[buffed.kon.buff.remaining,more.kon.buff.remaining],walls:more.world-buffed.world},sourceAssistMedia:heard.assists,ghostCurrentlyActive:true}));
 return heard.ghost;
}
