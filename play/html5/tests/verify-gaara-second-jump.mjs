import assert from "node:assert/strict";

// Real native Mode40 keyboard/touch, original signed shared jump and ordinary role art.
async function observeSource(p,fighter){
 await p.evaluate(async fighter=>{
  const g=fighter==="neji"?await import("./core/original-stock-neji.mjs"):await import("./core/original-stock-gaara.mjs"),m=await import("./core/original-stock-ground-jump-fx.mjs");
  const [j,fx]=await Promise.all([(fighter==="neji"?g.loadOriginalNejiFirstJ():g.loadOriginalGaaraFirstJ()),m.loadOriginalStockGroundJumpFx({air:true})]);if(!(fighter==="neji"?g.isOriginalNejiFirstJ(j):g.isOriginalGaaraFirstJ(j))||!m.isVerifiedOriginalStockAirJumpFx(fx))throw Error("missing exact jump/landing media");
  const sound={jump:fx.audio[7],land:fx.audio[17],...(fighter==="neji"?{j1:j.sounds(124)[0],j1b:j.sounds(124)[1]}:{j1:j.sound(58)})},keys=Object.entries(sound).map(([k,b])=>[k,b.sampleRate,b.numberOfChannels,b.getChannelData(0).slice()]);
  j.dispose();fx.dispose();
  const oldDraw=CanvasRenderingContext2D.prototype.drawImage,oldStart=AudioBufferSourceNode.prototype.start;
  const seen=window.gaaraSecondMedia={sound:[],paint:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){
   const kind=({"342x22":"launch","111x101":"air","333x17":"land",...(fighter==="neji"?{"57x1117":"actor","52x224":"j1"}:{"49x1221":"actor","90x663":"j1"})})[im.width+"x"+im.height];
   if(kind)seen.paint.push({kind,blend:this.globalCompositeOperation,tick:window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null});}
   return oldDraw.call(this,im,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b)for(const [key,rate,channels,expected] of keys){
   if(b.length===expected.length&&b.sampleRate===rate&&b.numberOfChannels===channels&&b.getChannelData(0).every((v,i)=>v===expected[i]))seen.sound.push({key,rate,channels,length:b.length,running:this.context.state==="running"});}
   return oldStart.apply(this,args);};
 },fighter);
}
export async function verifyGaaraSecondJump({p,hold,read,wait,fighter="gaara"}){
 const idle=()=>wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.y===570&&!w.f.freeze,fighter+" original floor idle",10);
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>gaaraSecondMedia);
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k),k="Numpad2",j="Numpad1";
 const frame=f=>wait(w=>w.f.p2.frame===f,fighter+" F"+f,5);
 await idle();await press("ArrowRight");await wait(w=>w.f.p2.x>=620,fighter+" center floor between original ledges",10);await release("ArrowRight");await idle();
 assert((await read()).f.p2.x<690);await observeSource(p,fighter);
 for(const route of ["early","held-key","held-touch"]){
  const before=(await idle()).f.tick,old=await media();let earlyTick=null,releaseTick=null;
  if(route==="early"){
   await press(k);const first=await frame(50);await release(k);
   const released=await wait(w=>w.f.tick>first.f.tick&&[50,55].includes(w.f.p2.frame)&&!w.f.p2.k,"actual released K after launch",1);releaseTick=released.f.tick;
   await press(k);const early=await wait(w=>w.f.tick>releaseTick&&[50,55].includes(w.f.p2.frame)&&w.f.p2.k,"actual new early K before native regrant",1);earlyTick=early.f.tick;await release(k);
  }else if(route==="held-key"){
   await press(k);await frame(55);
   await wait(w=>w.f.p2.frame===50&&w.f.p2.y<500,"second launch",5);
   await frame(55);await p.clock.runFor(200);await release(k);
   await frame(67);await press(j);await wait(w=>w.f.p2.active==="candidate-j","second jump native landing J",5);await release(j);await frame(fighter==="neji"?124:128);
  }else{await hold(k,1200);}
  await idle();const now=await media(),trace=await rows(before),launches=trace.filter(r=>["launch","air-launch"].includes(r.narutoJump?.event));
  const sounds=now.sound.slice(old.sound.length),paint=now.paint.slice(old.paint.length),events=trace.filter(r=>r.narutoJump?.event).map(r=>[r.tick,r.p2.frame,r.narutoJump.event,r.narutoJump.jumpTimes,r.p2.y,r.p2.vecY,r.p2.k]);
  console.log(JSON.stringify({[fighter+"SecondJump"]:route,earlyTick,releaseTick,events,sounds,paint:[...new Set(paint.map(q=>q.kind+":"+q.blend))],last:trace.at(-1)?.p2,contacts:trace.flatMap(r=>r.contacts)}));
  assert.equal(launches.length,route==="early"?1:2);assert.deepEqual([launches[0].p2.frame,launches[0].p2.vecY,launches[0].narutoJump.jumpTimes],[50,-15,1]);
  assert(trace.some(r=>r.narutoJump?.event==="land"));assert.equal(trace.at(-1).p2.frame,1);assert.equal(trace.at(-1).p2.y,570);assert(trace.every(r=>!r.contacts.length));
  assert.equal(sounds.filter(q=>q.key==="jump"&&q.running).length,route==="early"?1:2);assert.equal(sounds.filter(q=>q.key==="land"&&q.running).length,1);
  assert(paint.some(q=>q.kind==="launch")&&paint.some(q=>q.kind==="land")&&paint.some(q=>q.kind==="actor"));
  if(route==="early"){
   const mid=trace.find(r=>r.p2.frame===55);assert(mid&&earlyTick<mid.tick+10&&earlyTick>releaseTick&&releaseTick>launches[0].tick);
   assert(trace.some(r=>r.tick===releaseTick&&!r.p2.k)&&trace.some(r=>r.tick===earlyTick&&[50,55].includes(r.p2.frame)&&r.p2.k));assert(!paint.some(q=>q.kind==="air"));
  }else{
   const second=launches[1],mid=trace.find(r=>r.tick>launches[0].tick&&r.p2.frame===55),thirdMid=trace.find(r=>r.tick>second.tick&&r.p2.frame===55);
   assert.deepEqual([second.p2.frame,second.p2.vecY,second.narutoJump.jumpTimes],[50,-15,0]);assert(Math.abs(second.p2.y-454.65)<1e-6);
   assert(mid&&second.tick-mid.tick===12,"first F55 + five original 30Hz callbacks followed by new launch");
   assert(thirdMid&&trace.some(r=>r.tick>=thirdMid.tick+10&&r.p2.k&&r.narutoJump?.jumpTimes===0),"actual held third K after second original regrant; zero remaining jumps");
   assert(paint.some(q=>q.kind==="air"&&q.blend==="lighter"));
  }
  if(route==="held-key"){
   const j1=trace.findIndex(r=>r.p2.active==="candidate-j");assert(j1>0&&[67,68,69].includes(trace[j1-1].p2.frame));
   assert(trace.some(r=>r.p2.frame===(fighter==="neji"?124:128)));assert.equal(sounds.filter(q=>q.key==="j1"&&q.running).length,1);if(fighter==="neji")assert.equal(sounds.filter(q=>q.key==="j1b"&&q.running).length,1);assert(paint.some(q=>q.kind==="j1"));
  }else assert.equal(sounds.filter(q=>q.key==="j1"||q.key==="j1b").length,0);
 }
}
