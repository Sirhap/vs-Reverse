import assert from "node:assert/strict";
// Actual Mode40 keyboard/touch; signed asset PCM sampled only from local test
// library and Canvas paints observed, never injecting fighter or resource state.
async function observeSource(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-arcade-candidate-dash.mjs"),fx=await import("./core/stock-ground-dash-fx.mjs");
  const [a,d]=await Promise.all([m.loadOriginalArcadeCandidateDash({id:"neji"}),fx.loadOriginalAirDashClip()]);
  if(!m.isOriginalArcadeCandidateDash(a,"neji")||!fx.isOriginalAirDashClip(d))throw Error("missing signed Neji air-dash source");
  const b=a.audio,pcm=b.getChannelData(0).slice(),rate=b.sampleRate,channels=b.numberOfChannels;
  a.dispose();d.dispose();
  const oldDraw=CanvasRenderingContext2D.prototype.drawImage,oldStart=AudioBufferSourceNode.prototype.start,seen=window.nejiAirDashMedia={sound:[],paint:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){
    const kind=({"43x248":"neji","69x1028":"air"})[im.width+"x"+im.height];
    if(kind)seen.paint.push({kind,frameY:args[1],blend:this.globalCompositeOperation,tick:window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null});
   }
   return oldDraw.call(this,im,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;
   if(b&&!this.loop&&b.length===pcm.length&&b.sampleRate===rate&&b.numberOfChannels===channels&&b.getChannelData(0).every((v,i)=>v===pcm[i]))
    seen.sound.push({rate,channels,length:b.length,running:this.context.state==="running",tick:window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null});
   return oldStart.apply(this,args);
  };
 });
}
export async function verifyNejiAirDash({p,cdp,read,wait}){
 const K="Numpad2",L="Numpad3",J="Numpad1",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async (fn,label,step=5)=>(await wait(w=>fn(w.f),label,step)).f;
 const idle=()=>at(f=>f.p1.hp===1000&&f.p2.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p2.y===570&&!f.freeze,"Neji floor idle",10);
 const frame=(n)=>at(f=>f.p2.frame===n,"Neji source F"+n);
 const hist=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>nejiAirDashMedia);
 const touch=async (begin)=>{if(!begin){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return;}const r=await p.locator('#local-duel-controls [data-key="'+L+'"]').boundingBox();assert(r?.height);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:8}]});};
 const point=async(face)=>{
  const key=face===1?"ArrowRight":"ArrowLeft",f=await idle(),target=face===1?500:650;
  const travel=f.p2.x>target?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-target)>20){await down(travel);await at(z=>travel==="ArrowLeft"?z.p2.x<=target:z.p2.x>=target,"central safe main floor");await up(travel);await idle();}
  await down(key);await at(z=>z.p2.pose==="walk"&&z.p2.facing===face,"source direction");await up(key);await idle();
 };
 await idle();await observeSource(p);
 const button=p.locator('#local-duel-controls [data-key="'+L+'"]');
 assert.equal(await button.getAttribute("aria-label"),"二号空中冲刺");
 // Ground L is not within this verified airborne slice.
 const floor=await idle(),quiet=await media();await down(L);await p.clock.runFor(100);await up(L);
 const groundRows=await hist(floor.tick);assert(groundRows.some(r=>r.p2.dashHeld));assert(groundRows.every(r=>r.p2.active!=="dash"&&r.p2.energy===100));assert.equal((await media()).sound.length,quiet.sound.length);
 async function route(name,face,{useTouch=false,exhausted=false,expect=true,reposition=true}={}){
  if(reposition)await point(face);
  const base=await idle(),old=await media();
  await down(K);await frame(50);
  if(exhausted){await frame(55);await at(f=>f.p2.frame===50&&f.p2.y<500,"genuine second K");}
  await up(K);
  // Air move grant begins on F50 itself. Source direction already chosen
  // by the actor; horizontal input does not set a new dash facing.
  const air=await at(f=>f.p2.y<565&&f.p2.frame===50,"actual flight before L");
  assert.equal(air.p2.facing,face);
  if(useTouch)await touch(true);else await down(L);
  if(expect){
   const launched=await at(f=>f.p2.active==="dash"&&f.p2.frame===29,"#539 airborne launch F29");
   if(useTouch)await touch(false);else await up(L);
   assert.equal(launched.p2.energy,Math.max(0,air.p2.energy-30));
   await at(f=>f.p2.active==="dash"&&f.p2.frame===33,"#539 F33 native brake");
   await at(f=>f.p2.active==="move"&&f.p2.frame===60&&f.p2.nejiDash?.frame===40,"F40 falls to real F60");
   // K/L sampled again before ground recovery, both exhausted; release K
   // before the restored grounded grant can naturally start a new jump.
   await down(K);await down(L);await at(f=>f.p2.dashHeld&&f.p2.k&&f.p2.frame===60,"actual K/L poll after air spend");await up(K);await up(L);
   await at(f=>[67,68,69].includes(f.p2.frame),"native Neji landing grant restoration");
  }else{
   await at(f=>f.p2.dashHeld&&f.p2.y<570,"negative actual L poll");
   if(useTouch)await touch(false);else await up(L);
  }
  const last=await idle(),rows=await hist(base.tick),now=await media(),sound=now.sound.slice(old.sound.length),paint=now.paint.slice(old.paint.length);
  const active=rows.filter(r=>r.p2.active==="dash"),launch=active.find(r=>r.p2.frame===29),brake=active.find(r=>r.p2.frame===33);
  const events=[];let prior=null;for(const r of rows){const d=r.p2.nejiDash;if(d?.events?.length){const k=JSON.stringify([d.frame,d.events]);if(k!==prior&&((r.p2.active==="dash")||d.frame===40)){for(const e of d.events)events.push([e.type,e.frame]);prior=k;}}}
  // The ending receipt may exist already before a denied route, so count its
  // events only on a real newly accepted actor clock.
  console.log(JSON.stringify({nejiAirDash:name,face,base:base.p2.energy,enter:active[0]?.p2,launch:launch?.p2,brake:brake?.p2,events,airEnergy:air.p2.energy,last:last.p2,sound,paints:[...new Set(paint.map(x=>x.kind))]}));
  assert(rows.every(r=>!r.contacts.length&&r.p2.hp===1000&&r.p1.hp===1000));
  if(expect){
   assert(active.length&&launch&&brake);assert.deepEqual(launch.p2.nejiDash.bishaGrants,["normal","up","super"]);assert(active.filter(q=>(q.p2.frame<29||q.p2.frame>=33)).every(q=>q.p2.nejiDash.bishaGrants.length===0));assert.deepEqual([launch.p2.nejiDash.raw,launch.p2.nejiDash.cross,launch.p2.nejiDash.hittable,launch.p2.nejiDash.jumps],[40*face,true,false,0]);
   assert.deepEqual([brake.p2.nejiDash.damper,brake.p2.nejiDash.cross,brake.p2.nejiDash.hittable],[20,false,true]);
   assert(active.filter(r=>r.p2.frame<33).every(r=>r.p2.nejiDash.hittable===false&&r.p2.nejiDash.gravity===false));
   assert.equal(active.filter(r=>r.p2.nejiDash.events.some(e=>e.type==="dash-enter")&&r.p2.nejiDash.frame===r.p2.frame).length>=1,true);
   for(const [type,f] of [["dash-enter",26],["dash-launch",29],["dash-stop",33],["dash-idle",40]])assert(events.some(e=>e[0]===type&&e[1]===f),type);
   assert.equal(rows.filter(r=>r.narutoJump?.event==="air-launch").length,0);
   assert.equal(sound.length,1);assert.deepEqual([sound[0].rate,sound[0].channels,sound[0].length,sound[0].running],[22050,1,17952,true]);assert(paint.some(q=>q.kind==="neji")&&paint.some(q=>q.kind==="air"));
  }else {assert.equal(active.length,0);assert.equal(sound.length,0);assert(!paint.some(q=>q.kind==="neji"||q.kind==="air"));}
  assert.equal(last.p2.frame,1);assert.equal(last.p2.y,570);
 }
 await route("left-key",-1);
 // The first genuine normal dash has paid 30; an immediately following J1
 // must not rebuild the actor with full energy on the F137 recovery callback.
 const beforeJ=await idle();await down(J);await at(f=>f.p2.active==="candidate-j","post-air-dash actual ordinary J1");await up(J);
 await frame(124);await at(f=>f.p2.frame===1&&f.p2.active==="move"&&f.p2.y===570,"post J1 original recovered F1"); const afterJ=await idle(),jr=await hist(beforeJ.tick);
 const prior=jr.find((r,i)=>r.p2.frame===1&&i>0&&jr[i-1].p2.active==="candidate-j");
 console.log(JSON.stringify({nejiPostDashBoundary:jr.map(r=>[r.tick,r.p2.frame,r.p2.active,r.p2.energy]),before:beforeJ.p2.energy,after:afterJ.p2.energy,prior:prior?.p2.energy}));
 assert(prior&&prior.p2.energy<100&&beforeJ.p2.energy<100);
 assert(jr.some(r=>r.p2.frame===124));
 for(let i=1;i<jr.length;i++)assert(jr[i].p2.energy<=jr[i-1].p2.energy+2.000001,"no J1 idle instant refill");
 console.log(JSON.stringify({nejiAirDash:"post-dash-J1-energy",start:beforeJ.p2.energy,finish:afterJ.p2.energy,recovery:prior.p2.energy,contacts:jr.flatMap(r=>r.contacts)}));
 await route("right-touch",1,{useTouch:true});
 await route("two-jumps-exhausted",-1,{exhausted:true,expect:false});
}
