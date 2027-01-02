import assert from "node:assert/strict";
export async function verifyKonanAirDash({p,cdp,wait,read}){
 const K="Numpad2",L="Numpad3",J="Numpad1",U="Numpad4";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle",4);
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>pred(w.f),"actual stage movement",12);await p.keyboard.up(key);await idle();};
 const press=async(keys,t)=>{if(t)await touch(keys);else for(const key of keys)await p.keyboard.down(key);},release=async(keys,t)=>{if(t)await touch([]);else for(const key of keys)await p.keyboard.up(key);};
 await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash,isOriginalArcadeCandidateDash}=await import("./core/original-arcade-candidate-dash.mjs"),G=await import("./core/original-stock-ground-jump-fx.mjs"),R=await import("./core/original-stock-konan.mjs");
  const [a,g,u]=await Promise.all([loadOriginalArcadeCandidateDash({id:"konan"}),G.loadOriginalStockGroundJumpFx({air:true}),R.loadOriginalKonanAirU()]);if(!isOriginalArcadeCandidateDash(a,"konan")||!g||!R.isOriginalKonanAirU(u))throw Error("missing actual signed dash/air media");
  const sounds=[[46,a.audio],[7,g.audio[7]],[17,g.audio[17]],[89,u.sound(124)],[96,u.sound(127)]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanAirDashMedia={atlas:0,signs:[],groundJump:0,land:0,airJ:0,airU:0,dust:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===204){konanAirDashMedia.atlas++;konanAirDashMedia.signs.push(Math.sign(this.getTransform().a));}
   if(image.width===342&&image.height===22)konanAirDashMedia.groundJump++;
   if(image.width===333&&image.height===17)konanAirDashMedia.land++;
   if(image.width===512&&image.height===396)konanAirDashMedia.airJ++;
   if(image.width===512&&image.height===160)konanAirDashMedia.airU++;
   if(image.width===69&&image.height===1028)konanAirDashMedia.dust++;
  }return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanAirDashMedia.sounds.push(n);return start.apply(this,args);};
  a.dispose();g.dispose();u.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanAirDashMedia,signs:konanAirDashMedia.signs.length,sounds:konanAirDashMedia.sounds.length,allPCM:rooftopObserved.formats.length})),delta=m=>p.evaluate(m=>{const {signs,sounds,...r}=konanAirDashMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),signs:[...new Set(signs.slice(m.signs))],sounds:sounds.slice(m.sounds),allPCM:rooftopObserved.formats.slice(m.allPCM)};},m);
 const route=async(name,t,{roof=false,follow=null,exhausted=false}={})=>{
  const old=(await read()).f,m=await snap(),tick=old.tick,d=old.p2.facing;
  await press([K],t);await wait(w=>w.f.p2.frame===58&&w.f.narutoJump?.event==="launch","original K launches",4);await release([K],t);
  await wait(w=>w.f.p2.frame===63&&w.f.p2.y<450,"actual original F63 high air",4);
  if(exhausted){await press([K],t);await wait(w=>w.f.p2.frame===58&&w.f.narutoJump?.event==="air-launch","real second K spends last jump",4);await release([K],t);await wait(w=>w.f.p2.frame===63&&w.f.narutoJump?.jumpTimes===0,"second jump original F63",4);}
  const prior=(await read()).f,keys=exhausted?[L]:[d===1?"ArrowLeft":"ArrowRight",L];await press(keys,t);
  if(exhausted){await wait(w=>w.f.p2.dashHeld&&w.f.p2.frame===63,"actual exhausted L sampled",4);await release(keys,t);}
  else{
   await wait(w=>w.f.p2.active==="dash"&&w.f.p2.konanDash?.frame===30,"actual F30 air dash",4);await release(keys,t);
   await wait(w=>w.f.p2.konanDash?.frame===36,"actual F36 air brake",4);
   await wait(w=>w.f.p2.konanDash?.frame===40&&w.f.p2.frame===68,"actual F40 idle→fall",4);
   if(follow){await press([follow],t);await wait(w=>follow===J?!!w.f.p2.konanAirJ:!!w.f.p2.konanAirU,"real retained original air-hit permission",4);await release([follow],t);}
   else{await press([K,L],t);await wait(w=>w.f.p2.dashHeld&&w.f.p2.k&&w.f.p2.frame===68,"spent K/L sampled rejected",4);await release([K,L],t);}
  }
  await idle();const rows=await rowsSince(tick),media=await delta(m),acts=rows.filter(r=>r.p2.active==="dash"),first=acts[0],last=rows.find(r=>r.p2.konanDash?.frame===40),launch=acts.find(r=>r.p2.frame===30),stop=acts.find(r=>r.p2.frame===36),events=[...new Set(rows.flatMap(r=>(r.p2.konanDash?.events??[]).map(e=>`${e.type}:${e.frame}`)))],land=rows.find(r=>r.narutoJump?.event==="land"),hits=rows.flatMap(r=>r.contacts);
  console.log(JSON.stringify({route:name,facing:d,enter:first?.p2,launch:launch?.p2.konanDash,stop:stop?.p2.konanDash,last:last?.p2,land:land?.p2,events,energy:[prior.p2.energy,first?.p2.energy,rows.at(-1).p2.energy],media,hits,airLaunches:rows.filter(r=>r.narutoJump?.event==="air-launch").length,follow:rows.find(r=>r.p2.konanAirJ||r.p2.konanAirU)?.p2,dashY:[...new Set(acts.map(r=>r.p2.y))],input:rows.filter(r=>r.p2.dashHeld).map(r=>[r.p2.frame,r.p2.k])}));
  assert(land&&land.narutoJump.jumpTimes===2&&media.land>0&&media.groundJump>0);assert.equal(rows.at(-1).p2.qi,old.p2.qi);
  if(exhausted){assert(!acts.length&&!media.atlas&&!media.sounds.includes(46));assert(rows.some(r=>r.p2.dashHeld&&r.p2.frame===63));assert.equal(rows.filter(r=>r.narutoJump?.event==="air-launch").length,1);return;}
  assert(first&&last&&launch&&stop);assert.equal(first.p2.energy,Math.max(0,prior.p2.energy-30));assert.equal(first.p2.konanDash.jumps,0);assert.equal(first.p2.konanDash.airHits,1);assert(first.p2.konanDash.air);
  assert.deepEqual(events,["dash-enter:26","dash-effect:27","dash-launch:30","dash-stop:36","dash-idle:40"]);assert.equal(launch.p2.konanDash.raw,30*d);assert.equal(launch.p2.facing,d);assert.equal(stop.p2.konanDash.damper,15);assert.equal(Math.round((last.p2.x-first.p2.x)*10)/10,202.5*d);
  assert(acts.filter(r=>r.p2.frame<36).every(r=>!r.p2.konanDash.hittable&&!r.p2.konanDash.gravity));assert(acts.filter(r=>r.p2.frame>=36).every(r=>r.p2.konanDash.hittable&&!r.p2.konanDash.cross&&!r.p2.konanDash.gravity));assert(acts.filter(r=>r.p2.frame>=27).every(r=>!r.p2.konanDash.body));
  assert.equal(new Set(acts.map(r=>r.p2.y)).size,1);assert(last.p2.konanDash.gravity&&last.p2.konanDash.airHits===1&&last.p2.konanDash.jumps===0);assert(media.atlas>0&&media.signs.includes(d)&&!media.dust);assert.equal(media.sounds.filter(x=>x===46).length,1);assert(!rows.some(r=>r.narutoJump?.event==="air-launch"));
  if(roof){assert(land.p2.y<500&&rows.at(-1).p2.y===land.p2.y);assert.deepEqual(media.sounds,[7,46,17]);}else assert.equal(land.p2.y,570);
  if(follow)assert(rows.filter(r=>r.p2.konanAirJ||r.p2.konanAirU).every(r=>!r.p2.konanDash),"superseded dash receipt retires before air strike");
  if(follow===J){assert(media.airJ>0);assert(rows.some(r=>r.p2.konanAirJ?.airHitTimes===0));}if(follow===U){assert(media.airU>0);assert(rows.some(r=>r.p2.konanAirU?.airHitTimes===0));assert.equal(media.sounds.filter(x=>x===89).length,1);assert.equal(media.sounds.filter(x=>x===96).length,1);}
 };
 if(process.env.BVN_KONAN_AIR_DASH_LOW_ONLY){
  // Native legal ground L payments, no fabricated energy. Alternate over
  // the same central-floor path and immediately spend again on F40/idle.
  const payments=[];
  for(let n=0;n<4;n++){
   const old=(await read()).f,d=n%2===0?"ArrowRight":"ArrowLeft";
   await press([d,L],false);const entered=(await wait(w=>w.f.p2.active==="dash"&&w.f.p2.konanDash?.frame===27,"ordinary ground L payment",4)).f;await release([d,L],false);
   await wait(w=>w.f.p2.konanDash?.frame===40&&w.f.p2.frame===1,"ground L ends",4);
   assert.equal(entered.p2.energy,old.p2.energy-20);payments.push([old.p2.energy,entered.p2.energy]);
  }
  let old=(await read()).f,m=await snap(),t=old.tick;
  await press([K],false);await wait(w=>w.f.p2.frame===58,"low ground K",4);await release([K],false);await wait(w=>w.f.p2.frame===63&&w.f.p2.y<450,"low actual air",4);
  const prior=(await read()).f;assert(prior.p2.energy<30&&!prior.p2.energyOverLoad);await press([L],false);
  const pay=(await wait(w=>w.f.p2.active==="dash"&&w.f.p2.konanDash?.frame===30,"one original overdraft accepted",4)).f;await release([L],false);assert.equal(pay.p2.energy,0);assert(pay.p2.energyOverLoad);
  await idle();const paidRows=await rowsSince(t),paidMedia=await delta(m);assert.equal(paidMedia.sounds.filter(x=>x===46).length,1);assert(paidRows.some(r=>r.p2.konanDash?.frame===40)&&paidRows.some(r=>r.narutoJump?.event==="land"));
  old=(await read()).f;m=await snap();t=old.tick;await press([K],true);await wait(w=>w.f.p2.frame===58,"second real K",4);await release([K],true);await wait(w=>w.f.p2.frame===63,"second real airborne",4);
  const denied=(await read()).f;assert(denied.p2.energy<30&&denied.p2.energyOverLoad);await press([L],true);await wait(w=>w.f.p2.dashHeld&&w.f.p2.frame===63,"real overloaded L denied",4);await release([L],true);
  await idle();const refused=await rowsSince(t),refusedMedia=await delta(m);assert(!refused.some(r=>r.p2.active==="dash")&&!refusedMedia.atlas&&!refusedMedia.sounds.includes(46));
  console.log(JSON.stringify({route:"real-overdraft-and-overloaded-denial",payments,available:prior.p2.energy,paid:pay.p2.energy,overload:pay.p2.energyOverLoad,denied:denied.p2.energy,deniedOverload:denied.p2.energyOverLoad,paidMedia,refusedMedia,actualL:refused.filter(r=>r.p2.dashHeld).map(r=>r.p2.frame)}));
  const f=(await read()).f;if(f.p2.y<570){await walk("KeyA",w=>w.p1.x<125);await walk("ArrowRight",w=>w.p2.x>445&&w.p2.y===570);await walk("KeyD",w=>w.p1.x>365);}
  await walk("ArrowLeft",w=>w.p2.x-w.p1.x<31&&w.p2.y===570);
  const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();return;
 }
 // Initial default near-left facing: high dash crosses horizontally, lands on real left roof.
 await route("left-roof-keyboard",false,{roof:true});
 // Actual P1 moves under the roof, then P2 walks back off it to main floor.
 await walk("KeyA",f=>f.p1.x<125);await walk("ArrowRight",f=>f.p2.x>445&&f.p2.y===570);
 await route("right-floor-touch-J",true,{follow:J});
 await walk("ArrowLeft",f=>f.p2.pose==="walk"&&f.p2.facing===-1);await route("left-floor-key-U",false,{follow:U});
 await route("two-K-exhausted-L",false,{exhausted:true});
 // Keep the surrounding original harness J1 and opponent counter alive.
 await walk("KeyD",f=>f.p1.x>365);await walk("ArrowLeft",f=>f.p2.x-f.p1.x<31&&f.p2.y===570);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
