import assert from "node:assert/strict";
export async function verifyKonanGroundDash({p,cdp,wait,read}){
 const L="Numpad3",J="Numpad1",K="Numpad2";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real walking direction",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"real distance",4);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk release");};
 const full=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p2.energy>=100&&w.f.p1.pose==="idle","original energy recovery");
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash}=await import("./core/original-arcade-candidate-dash.mjs"),pack=await loadOriginalArcadeCandidateDash({id:"konan"});
  const b=pack.audio,pcm=b.getChannelData(0).slice(),hz=b.sampleRate;
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanDashMedia={atlas:0,cue:0};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===512&&image.height===204)konanDashMedia.atlas++;return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running"&&b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanDashMedia.cue++;return start.apply(this,args);};
  pack.dispose();
 });
 const verify=async(route,old,media)=>{
  await wait(w=>w.f.p2.konanDash?.frame===40||w.f.p2.pose==="idle"&&!w.f.p2.konanDash,"source F40 return",4);
  const rows=await rowsSince(old.tick),dashRows=rows.filter(r=>r.p2.konanDash),first=dashRows[0],last=dashRows.find(r=>r.p2.konanDash.frame===40),launch=dashRows.find(r=>r.p2.konanDash.frame===30),stop=dashRows.find(r=>r.p2.konanDash.frame===36);
  const events=dashRows.flatMap(r=>r.p2.konanDash.events).map(e=>[e.type,e.frame]),draw=await p.evaluate(m=>({atlas:konanDashMedia.atlas-m.atlas,cue:konanDashMedia.cue-m.cue}),media);
  const dir=launch.p2.facing,distance=last.p2.x-first.p2.x,mirror=route==="walk-touch"?1:-1;
  console.log(JSON.stringify({route,first:[first.p2.frame,first.p2.x,first.p2.facing,first.p2.energy,first.p2.energyCooldown,first.p2.konanDash.from],last:[last.p2.frame,last.p2.x,last.p2.energy,last.p2.energyCooldown],launch:[launch.p2.x,launch.p2.konanDash],stop:[stop.p2.x,stop.p2.konanDash],distance,events,draw,damage:rows.flatMap(r=>r.contacts),startGap:old.p2.x-old.p1.x,endGap:last.p2.x-last.p1.x}));
  assert.equal(dir,mirror);assert.equal(first.p2.energy,old.p2.energy-20);assert([23,24].includes(first.p2.energyCooldown));assert.equal(last.p2.energy,first.p2.energy);
  assert.deepEqual(events,[["dash-enter",26],["dash-effect",27],["dash-launch",30],["dash-stop",36],["dash-idle",40]]);assert.equal(launch.p2.konanDash.raw,30*dir);assert.equal(stop.p2.konanDash.damper,15);
  assert.equal(distance,202.5*dir);assert.equal(last.p2.konanDash.raw,0);assert(dashRows.filter(r=>r.p2.konanDash.frame<36).every(r=>!r.p2.konanDash.hittable&&!r.p2.konanDash.gravity));assert(launch.p2.konanDash.cross&&!stop.p2.konanDash.cross&&stop.p2.konanDash.hittable);
  assert(dashRows.filter(r=>r.p2.konanDash.frame>=27&&r.p2.konanDash.frame<40).every(r=>!r.p2.konanDash.body));
  assert.deepEqual(launch.p2.konanDash.bishaGrants,["normal","up","super"]);assert.deepEqual(stop.p2.konanDash.bishaGrants,[]);
  assert.equal(draw.cue,1);assert(draw.atlas>0);assert(rows.every(r=>r.p2.hp===1000));
  if(route==="stand"||route==="walk-touch")assert((old.p2.x-old.p1.x)*(last.p2.x-last.p1.x)<0);
  assert.equal(first.p2.konanDash.from,route==="j1"?"砍1":route==="walk-touch"?"walk":"idle");
 };
 const media=()=>p.evaluate(()=>({...konanDashMedia}));
 await full();
 let old=(await read()).f,m=await media();await p.keyboard.down(L);await wait(w=>[26,27].includes(w.f.p2.konanDash?.frame),"real keyboard L #561",4);
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.konanDash?.frame===30,"source cross launch",4);await p.keyboard.up("KeyJ");
 await verify("stand",old,m);await p.clock.runFor(450);await p.keyboard.up(L);assert.equal((await read()).f.p2.konanDash,null);
 await full();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"original walk before reverse touch",4);
 old=(await read()).f;m=await media();await touch(["ArrowRight",L]);await wait(w=>[26,27].includes(w.f.p2.konanDash?.frame),"reverse touch dash",4);await p.keyboard.up("ArrowRight");await touch([]);
 await verify("walk-touch",old,m);await full();
 if((await read()).f.p2.x-(await read()).f.p1.x>32)await walk("ArrowLeft",g=>g<32);
 else {await p.keyboard.down("ArrowLeft");await p.clock.runFor(35);await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","turn");}
 await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"J1 start",4);await p.keyboard.up(J);await wait(w=>w.f.p2.frame===169&&w.f.worldRan,"J1 F169 grant",4);
 old=(await read()).f;m=await media();await p.keyboard.down(L);await wait(w=>[26,27].includes(w.f.p2.konanDash?.frame),"J1 F169 cancel",4);await p.keyboard.up(L);
 await verify("j1",old,m);await full();
 await p.keyboard.down("ArrowRight");await p.keyboard.down(L);await wait(w=>w.f.p2.konanDash?.frame===30,"return dash",4);await p.keyboard.up(L);await p.keyboard.up("ArrowRight");await full();
 await walk("ArrowRight",g=>g>130);
 for(const frame of [167,175]){
  await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"real J1 for early/late",4);await p.keyboard.up(J);await wait(w=>w.f.p2.frame===frame,"real boundary F"+frame,4);
  const t=(await read()).f.tick;await p.keyboard.down(L);await wait(w=>w.f.p2.dashHeld&&w.f.p2.frame===frame,"real sampled L outside F169–174",4);await p.keyboard.up(L);await wait(w=>w.f.p2.pose==="idle","outside grant returns original idle",4);
  const rows=await rowsSince(t-1);console.log(JSON.stringify({boundary:frame,held:rows.filter(r=>r.p2.dashHeld).map(r=>r.p2.frame),dash:rows.some(r=>r.p2.konanDash),end:rows.at(-1).p2.frame}));
  assert(rows.some(r=>r.p2.dashHeld&&r.p2.frame===frame));assert(!rows.some(r=>r.p2.konanDash));
 }
 await p.keyboard.down(K);await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"base K regress",4);await p.keyboard.up(K);await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K lands");
 await walk("ArrowLeft",g=>g<32);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J starts",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"old J hits");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"old J recovered");
}
