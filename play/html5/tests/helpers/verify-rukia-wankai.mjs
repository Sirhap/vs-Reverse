import assert from "node:assert/strict";
export function recordWanKai(){
 const draws=new Set(),voices=[],walkSounds=[],paint=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...rect){const out=Reflect.apply(paint,this,[im,...rect]);
 if(this.canvas.id==="duel"&&im instanceof ImageBitmap&&rect.length===8){const dir=Math.sign(this.getTransform().a);
 if(im.width===54&&im.height===124)draws.add("received/"+dir+"/"+rect[1]);if(im.width===65&&im.height===326)draws.add("walk/"+dir+"/"+rect[1]);if(im.width===253&&im.height===1509)draws.add(dir+"/"+rect[1]);if(im.width===800&&im.height===669)draws.add("cut-in");}return out;};
 AudioBufferSourceNode.prototype.start=function(...args){const out=Reflect.apply(start,this,args),b=this.buffer,id=({29952:4,107893:330,13205:651})[b?.length];if(!this.loop&&b?.numberOfChannels===2&&b.sampleRate===44100)walkSounds.push(b.length);if(!this.loop&&id)voices.push([id,...args]);return out;};
 Object.defineProperty(window,"__wanKaiNative",{get:()=>({draws:[...draws],voices:[...voices],walkSounds:[...walkSounds]})});
}
export async function verifyWanKai({p,c,until,approach,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:950});const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.pose==="idle"&&!w.g.r.freeze;
 const reverse=process.env.BVN_WANKAI_REVERSE==="1",early=process.env.BVN_WANKAI_EARLY==="1",low=process.env.BVN_WANKAI_LOW==="1";
 if(reverse){await approach();await p.keyboard.down("d");await p.keyboard.down("l");await wait(w=>w.g.r.p1Mode==="dash","old-form cross");await p.keyboard.up("d");await p.keyboard.up("l");
 await wait(w=>idle(w)&&w.g.r.p1.x>w.g.r.p2.x&&w.g.r.p1.facing===-1,"turn to original target on right slot");}
 if(low){await p.keyboard.down("i");await wait(w=>w.g.r.p1Mode==="ground-bisha","real qi expenditure");await p.keyboard.up("i");await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===200,"insufficient 200 qi");}
 const cdp=touchCombat?await c.newCDPSession(p):null;
 const pts=cdp?await Promise.all(["J","K"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="Key'+k+'"]').boundingBox();assert(r?.width&&r.height);return {x:r.x+r.width/2,y:r.y+r.height/2,id:i+1};})):null;
 async function chord(n){if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:n?"touchStart":"touchEnd",touchPoints:n?pts.slice(0,n):[]});
 else if(n===1)await p.keyboard.down("j");else if(n===2){await p.keyboard.down("j");await p.keyboard.down("k");}else{await p.keyboard.up("j");await p.keyboard.up("k");}}
 const start=(await rows()).at(-1).world;
 if(early){await chord(1);await wait(w=>w.g.r.p1Mode==="j1"&&w.g.r.p1.frame<=150,"genuine J first two counts");}
 await chord(2);if(low)await wait(w=>w.g.r.events.some(e=>e.type==="wankai-rejected"&&e.qi===200),"held J+K rejected until qi returns");
 const entered=await wait(w=>w.g.r.p1Mode==="wankai"&&w.g.r.held.j&&w.g.r.held.k,"two real controls entered transformation");
 await chord(0);assert.equal(entered.g.r.restore.seats.p1.qi,0);
 await wait(w=>w.g.r.p1.actorSymbol===952&&w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle","new root settled");
 const rr=(await rows()).filter(r=>r.world>start),ev=rr.flatMap(r=>r.events);
 const critical=ev.filter(e=>["wankai-request","wankai-start","wankai-handoff","shikai-start","shikai-voice","wankai-end","shikai-idle"].includes(e.type));
 assert.deepEqual(critical.map(e=>[e.type,e.frame]),[["wankai-request",1077],["wankai-start",1080],["wankai-handoff",1097],["shikai-start",1035],["shikai-voice",1037],["wankai-end",1085],["shikai-idle",1]]);
 assert.equal(critical[0].from,early?"j1":"stand");assert.deepEqual([critical[0].qiBefore,critical[0].qiAfter],[300,0]);assert(rr.some(r=>r.p1.actorSymbol===499&&r.p1.frame===1096));
 const cut=rr.filter(r=>r.superScreen?.face);assert(cut.length>70);assert(cut.every(r=>r.superScreen.face.slot===(reverse?2:1)));assert(cut.some(r=>r.superScreen.face.frame===71));assert(cut.some(r=>r.p1.actorSymbol===952&&r.p1.frame===1035));
 assert(cut.slice(1).every(r=>r.worldRan===false));assert(rr.some(r=>r.p1.frame===1086&&r.p1.actorSymbol===952&&r.worldRan));
 assert(!rr.some(r=>r.p1.actorSymbol===499&&r.p1.frame>=1097));assert(rr.filter(r=>r.p1.actorSymbol===952).every(r=>r.p1Mode==="shikai"));assert(rr.every(r=>r.p1.hp===1000&&r.p2.hp===1000));
 const genuine=await p.evaluate(()=>__wanKaiNative);assert(genuine.draws.includes("cut-in"));assert(genuine.draws.filter(d=>d.startsWith((reverse?-1:1)+"/")).length>=10);
 const snd=genuine.voices.slice(-3);assert.deepEqual(snd.map(a=>[a[0],a[1],Math.round(a[2]*44100),Math.round(a[3]*44100)]),[[4,0,0,59904],[330,0,32192,97079],[651,0,0,52820]]);
 const end=await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.restore.seats.p1.qi===300,"training qi replenishes only after unfreeze");
 assert.deepEqual(end.g.hud.portraits,[["p1","portrait-rukia"],["p2","portrait-naruto"]]);
 if(process.env.BVN_WANKAI_WALK==="1"){
  // Independently decode the three canonical MP3s: match real node lengths,
  // not input receipts alone. Counts must equal the F12/F20 callbacks.
  const lengths=await p.evaluate(async()=>{const ctx=new OfflineAudioContext(2,1,44100);return Promise.all([1,2,3].map(async n=>{const r=await fetch(new URL("assets/footsteps/step"+n+".mp3",location.href));return (await ctx.decodeAudioData(await r.arrayBuffer())).length;}));});
  for(const [key,dir] of [["a",-1],["d",1]]){
   const base=(await rows()).at(-1),count=await p.evaluate(()=>__wanKaiNative.walkSounds.length);await p.keyboard.down(key);
   await wait(w=>w.g.r.p1.actorSymbol===952&&w.g.r.p1.phase==="walk"&&w.g.r.p1.frame>=24,"real shikai walking range");
   await p.keyboard.up(key);await wait(w=>w.g.r.p1.actorSymbol===952&&w.g.r.p1.phase==="idle","real shikai released");
   const rr=(await rows()).filter(z=>z.world>base.world),e=rr.flatMap(z=>z.events).filter(e=>e.type==="shikai-step");
   assert(rr.some(z=>z.p1.vecX===9*dir&&z.p1.actorSymbol===952));assert.deepEqual(e.map(e=>e.frame),[12,20]);
   const native=await p.evaluate(()=>__wanKaiNative);assert(native.draws.filter(x=>x.startsWith("walk/"+dir+"/")).length>=8);
   const sounds=native.walkSounds.slice(count);assert.equal(sounds.length,e.length);assert(sounds.every(n=>lengths.includes(n)));
  }
 }
 if(process.env.BVN_WANKAI_RECEIVE==="1"){
   const hp=w=>w.g.r.p1.hp;await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2Mode==="j1","far real P2 jab");await p.keyboard.up("Numpad1");await wait(w=>w.g.r.p2Mode==="idle","far miss finished");
   const last=(await rows()).at(-1);assert.equal(last.p1.hp,1000);
   const dir=last.p1.x<last.p2.x?"d":"a";await p.keyboard.down(dir);await wait(w=>Math.abs(w.g.r.p2.x-w.g.r.p1.x)<=34,"new form approaches opponent");await p.keyboard.up(dir);
   await wait(w=>w.g.r.p1.phase==="idle","new form is standing when jabbed");await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2Mode==="j1","P2 attacks");await p.keyboard.up("Numpad1");
   const h=await wait(w=>hp(w)===980&&w.g.r.p1.phase==="hurt","authentic Naruto jab hurt new Rukia");
   assert.equal(h.g.r.p1.actorSymbol,952);await wait(w=>hp(w)===1000&&w.g.r.p1.phase==="idle","new actor and training HP restored");
   const rr=(await rows()).filter(z=>z.world>last.world),hit=rr.find(z=>z.contact?.targetActor===952);
   assert(hit&&[132,133].includes(hit.contact.sourceFrame));assert.deepEqual([hit.p1.frame,hit.freeze,hit.contact.effect.symbolId,hit.contact.effect.soundId],[950,3,662,3]);
   assert(rr.some(z=>z.p1.frame===957&&z.p1.actorSymbol===952));assert(rr.some(z=>z.events.some(e=>e.type==="shikai-hurt-resume")));const native=await p.evaluate(()=>__wanKaiNative);
   assert(native.draws.filter(x=>x.startsWith("received/"+(reverse?-1:1)+"/")).length>=2);
   console.log(JSON.stringify({reverseHit:true,source:hit.contact.sourceFrame,target:hit.p1.frame,actor:952,hp:hit.contact.hpAfter,restored:true}));
 }
 console.log(JSON.stringify({walk:process.env.BVN_WANKAI_WALK==="1",realWanKai:true,input:touchCombat?"trusted-multitouch":"keyboard",from:critical[0].from,low,slot:cut[0].superScreen.face.slot,oldLast:1096,newOpening:1035,release:1085,newIdle:1,draws:genuine.draws.length,voices:snd.map(v=>v[0])}));
}
