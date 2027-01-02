import assert from "node:assert/strict";
// Real Mode40 root/cue/blue-shadow evidence. snd_ghost_jump remains missing;
// this fixture never represents the unplayed original one-shot as present.
async function observe(p){
 await p.evaluate(()=>{
  const oldDraw=CanvasRenderingContext2D.prototype.drawImage,oldStart=AudioBufferSourceNode.prototype.start;
  const witness=window.nejiGhostObserved={sounds:[],draw:[],tint:null,normal:null};
  const tick=()=>window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im.width===57&&im.height===1117){
   const shadow=im instanceof OffscreenCanvas||im instanceof HTMLCanvasElement;
   if(!shadow)witness.normal=im;
   witness.draw.push({kind:shadow?"blue-shadow":"signed-Neji-motion",tick:tick(),rect:args.slice(0,4)});
   if(shadow&&!witness.tint&&witness.normal){const a=new OffscreenCanvas(57,1117),g=a.getContext("2d");g.drawImage(witness.normal,0,0);const before=g.getImageData(0,0,57,1117).data,after=im.getContext("2d").getImageData(0,0,57,1117).data;let opaque=0,blue=0,wrong=0;
    for(let i=0;i<before.length;i+=4){if(before[i+3]!==255)continue;opaque++;if(before[i+2]<255&&after[i+2]===255)blue++;if(before[i]!==after[i]||before[i+1]!==after[i+1]||after[i+2]!==255||after[i+3]!==255)wrong++;}witness.tint={opaque,blue,wrong};}
  }return oldDraw.call(this,im,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)witness.sounds.push({n:b.length,hz:b.sampleRate,c:b.numberOfChannels,tick:tick()});return oldStart.apply(this,args);};
 });
}
export async function verifyNejiAirGhost({p,wait,cdp,read}){
 const J="Numpad1",K="Numpad2",L="Numpad3",U="Numpad4",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(charged=false)=>at(f=>f.p1.hp===1000&&f.p2.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===570&&f.p2.y===570&&(!charged||f.p2.qi>=60&&f.p2.energy>=100-1e-8&&!f.p2.energyOverLoad),"real floor/energy "+charged,20);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),media=()=>p.evaluate(()=>({sounds:nejiGhostObserved.sounds,draw:nejiGhostObserved.draw,tint:nejiGhostObserved.tint}));
 async function point(seat,x,minus,plus){let b=await safe(),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,k=right?plus:minus;await down(k);await at(f=>right?f[seat].x>=x-5:f[seat].x<=x+5,"native ghost positioning "+seat,Math.abs(q.x-x)>100?10:4);await up(k);b=await safe();assert(Math.abs(b[seat].x-x)<9);}}
 async function far(){await point("p2",640,"ArrowLeft","ArrowRight");await point("p1",330,"KeyA","KeyD");let b=await safe();if(b.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"ordinary left face");await up("ArrowLeft");b=await safe();}assert(b.p2.x-b.p1.x>290);return safe(true);}
 await safe();await observe(p);
 async function route(kind,type,{touch=false,twice=false}={}){
  await far();await down(K);await at(f=>f.p2.frame===50,"ordinary #539 launch");await up(K);
  if(twice){await at(f=>f.p2.frame===55,"second jump original grant phase");await down(K);await at(f=>f.p2.nejiJump?.jumpTimes===0&&f.p2.frame===50,"actual second launch");await up(K);}
  await at(f=>f.p2.nejiJump?.inAir&&f.p2.y<=475,"real high enough for vertical ghost");
  if(kind!=="move"){
   const key=kind==="j"?J:kind==="u"?U:L,frame=kind==="j"?79:kind==="u"?95:31,active=kind==="j"?"neji-air-j":kind==="u"?"neji-air-u":"dash";
   await down(key);await at(f=>f.p2.active===active&&f.p2.frame===frame,"native source "+kind+" before ghost");await up(key);
  }
  const before=(await read()).f,original=before.p2,prior=await media(),dir=type==="up"?"ArrowUp":"ArrowDown";
  await down(dir);
  if(touch){const b=await p.locator('#local-duel-controls [data-key="'+L+'"]').boundingBox();assert(b?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:b.x+b.width/2,y:b.y+b.height/2}]});}else await down(L);
  let entry=before;for(let i=0;i<16&&entry.tick===before.tick;i++){await p.clock.runFor(4);entry=(await read()).f;}
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await up(L);await up(dir);
  const a=entry.p2,g=a.ghostStep;console.log(JSON.stringify({nejiGhostEntry:{kind,type,touch,twice,source:[before.tick,original.active,original.frame,original.y,original.energy,original.qi],entry:[entry.tick,a.active,a.frame,a.y,a.energy,a.qi],receipt:g}}));
  assert.equal(entry.tick,before.tick+1);assert(a.dashHeld&&!a.j&&!a.k);assert.equal(entry.world,before.world);assert(!entry.worldRan);assert.equal(a.active,"ghost-step");assert.equal(a.frame,type==="up"?50:60);assert.equal(g.sourceSymbol,539);assert.equal(g.type,type);assert.equal(g.sound,"missing-source");assert(a.ghostCross&&!a.ghostCanBeHit);
  const pay=kind==="move"&&type==="up"&&!twice?30:0,jumps=(kind==="move"&&!twice&&!pay?1:0)-Number(type==="up");
  assert.equal(g.dashCost,pay);assert.equal(g.jumpTimes,jumps);assert.equal(a.qi,original.qi-60);assert(Math.abs(a.energy-Math.max(0,original.energy-pay-80))<1e-8);
  const sample=await at(f=>f.p2.ghostStep?.phase==="active"&&f.p2.ghostShadow?.paintOrder?.length>0,"signed #539 blue afterimage");
  const pixels=await p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let black=0,blue=0;for(let i=0;i<d.length;i+=4){if(d[i+3]===255&&!d[i]&&!d[i+1]&&!d[i+2])black++;if(d[i+2]>100&&d[i+2]>d[i]+50&&d[i+2]>d[i+1]+50)blue++;}return {black,blue};});
  const end=await at(f=>f.p2.ghostStep?.phase==="ended"&&!f.p2.ghostCross&&f.p2.ghostCanBeHit,"real common ghost completed"),endMedia=await media(),samples=(await trace(entry.tick)).filter(r=>r.tick<=end.tick);
  assert(samples.every(r=>r.world===entry.world&&!r.worldRan&&r.p1.x===entry.p1.x&&r.p1.y===entry.p1.y&&r.p1.frame===entry.p1.frame&&!r.contacts.length));
  assert.equal(end.p2.ghostStep.endJumps,jumps);assert.equal(end.p2.frame,60);assert.equal(end.p2.nejiJump?.airHitTimes,["move","dash"].includes(kind)?1:0);assert(type==="up"?end.p2.y<a.y:end.p2.y>a.y);assert(type==="up"?end.p2.ghostStep.steps===13:end.p2.ghostStep.steps<=13);
  assert(pixels.black>100000&&pixels.blue>20);const draw=endMedia.draw.slice(prior.draw.length),sounds=endMedia.sounds.slice(prior.sounds.length);assert(draw.some(q=>q.kind==="blue-shadow")&&draw.some(q=>q.kind==="signed-Neji-motion"));assert(endMedia.tint?.blue>0&&endMedia.tint?.opaque>0&&endMedia.tint?.wrong===0);assert(sounds.every(s=>![15968,17952,3304,5286,7224,8261].includes(s.n)),"no ground ghost/ordinary L/interrupted air attack cue substituted for absent snd_ghost_jump");
  const idle=await safe(),after=await trace(entry.tick);assert(after.every(q=>!q.contacts.length&&!['dash','neji-air-j','neji-air-u'].includes(q.p2.active)));assert.equal(idle.p2.frame,1);
  console.log(JSON.stringify({nejiGhostEnd:{kind,type,twice,world:entry.world,end:[end.tick,end.p2.frame,end.p2.y,end.p2.nejiJump],steps:end.p2.ghostStep.steps,reason:end.p2.ghostStep.endReason,shadow:sample.p2.ghostShadow.captures,pixels,tint:endMedia.tint,missingSound:g.sound,excludedCueSounds:sounds,idle:idle.tick}}));
 }
 await route("move","up");await route("move","down",{touch:true});await route("j","up");await route("j","down");await route("u","up");await route("u","down",{touch:true});await route("dash","up");await route("dash","down");await route("move","up",{twice:true});
}
