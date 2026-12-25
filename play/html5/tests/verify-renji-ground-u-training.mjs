import assert from "node:assert/strict";
export async function verifyRenjiGroundUTraining({p,cdp,wait,read}){
 const touch=process.env.BVN_RENJI_U_TOUCH==="1",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 await wait(idle,"normal same source recovery");
 async function moveGap(gap){
  let {f}=await read();const dir=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",face=dir==="ArrowLeft"?-1:1;
  if(Math.abs(f.p2.x-f.p1.x)<=gap||f.p2.facing!==face){
   const back=dir==="ArrowLeft"?"ArrowRight":"ArrowLeft";await p.keyboard.down(back);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>gap+40,"away source gap");await p.keyboard.up(back);await wait(idle,"away idle");
  }
  await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=gap&&w.f.p2.pose==="walk","near original U");await p.keyboard.up(dir);return wait(idle,"approach idle");
 }
 async function keys(which,on,viaTouch){
  const keys=which==="up"?["ArrowUp","Numpad4"]:["Numpad4"];
  if(viaTouch){const points=await Promise.all(keys.map(async(key,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.height,key);return {id:i+20,x:b.x+b.width/2,y:b.y+b.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?points:[]});}
  else if(on){for(const key of keys)await p.keyboard.down(key);}else{for(const key of [...keys].reverse())await p.keyboard.up(key);}
 }
 for(const [which,gap,viaTouch] of [["neutral",55,touch],["up",45,!touch]]){
  await moveGap(gap);const base=(await read()).f.tick,before=await p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.renjiUInk??0}));
  await keys(which,true,viaTouch);await wait(w=>w.f.p2.active==="renji-ground-u","real source U start "+which);await keys(which,false,viaTouch);
  await wait(idle,"source actual U recovery");
  const rows=(await trace()).filter(r=>r.tick>=base),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),m=await p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.renjiUInk??0}));
  const audio=m.formats.slice(before.formats.length);
  console.log(JSON.stringify({which,viaTouch,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),p1Frames:[...new Set(rows.map(r=>r.p1.frame))],p2Frames:[...new Set(rows.map(r=>r.p2.frame))],ink:m.ink-before.ink,audio,fx:[...new Set(rows.flatMap(r=>r.renjiDirection.effects.map(e=>e.source)))]}));
  assert(m.ink>before.ink&&rows.some(r=>r.p2.renjiGroundUSource?.qiDelta===5));assert(rows.every(r=>r.p2.qi===300));assert(!rows.some(r=>r.p1.actionState===22));
  if(which==="neutral"){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.y]),[["zh1",301,1000,920,6,2]]);
   assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===507)));assert(rows.some(r=>r.p2.renjiGroundUSource?.upFollowGrant));
   for(const f of ["44100,2,36864","22050,2,8261","22050,1,9024"])assert(audio.some(a=>a.join()===f),f);
  }else{
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore-h.hpAfter]),Array.from({length:7},(_,i)=>["zh3",383+i*4,20]));
   assert(rows.some(r=>r.p2.renjiGroundUSource?.bishaGrant));assert(rows.some(r=>r.p2.renjiGroundUSource?.dashGrant&&r.p2.renjiGroundUSource?.jumpGrant));
   assert(audio.some(a=>a.join()==="44100,2,59904"));assert.equal(audio.filter(a=>a.join()==="44100,1,2778").length,4);assert.equal(audio.filter(a=>a.join()==="22050,1,7423").length,7);
  }
 }
 let {f}=await read();const back=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(back);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>210&&w.f.p2.pose==="walk","real far reverse U");await p.keyboard.up(back);await wait(idle,"far U idle");
 for(const [which,viaTouch,frame] of [["neutral",!touch,301],["up",touch,383]]){
  const base=(await read()).f.tick;await keys(which,true,viaTouch);await wait(w=>w.f.p2.active==="renji-ground-u","reverse U starts");await keys(which,false,viaTouch);await wait(idle,"reverse U end");
  const rows=(await trace()).filter(r=>r.tick>=base);assert(rows.some(r=>r.p2.frame===frame));assert(!rows.some(r=>r.contacts.length));console.log(JSON.stringify({reverse:which,viaTouch,frame,hit:false}));
 }
 if(process.env.BVN_RENJI_U_GRANTS==="1"){
  let base=(await read()).f.tick;await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame===307,"neutral U before up U grant");await p.keyboard.down("ArrowUp");
  await wait(w=>w.f.p2.frame===380||w.f.p2.frame===381,"true neutral to W+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await wait(idle,"U chain end");
  let rows=(await trace()).filter(r=>r.tick>=base);assert(rows.some(r=>r.p2.frame===309)&&rows.some(r=>r.p2.frame===383)&&!rows.some(r=>r.contacts.length));console.log(JSON.stringify({grant:309,source:380,hit:false}));
  for(const which of ["neutral","up"]){
   base=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===152,"J2 before U grant");await p.keyboard.up("Numpad1");await keys(which,true,false);
   await wait(w=>w.f.p2.active==="renji-ground-u","J2 source U grant");await keys(which,false,false);await wait(idle,"J2 U chain end");
   rows=(await trace()).filter(r=>r.tick>=base);assert(rows.some(r=>r.p2.frame===156)&&rows.some(r=>r.p2.frame===(which==="up"?383:301))&&!rows.some(r=>r.contacts.length));console.log(JSON.stringify({grant:156,which,hit:false}));
  }
  base=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===152,"J2 before late edge");await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===162,"J2 endAct clears U");await keys("up",true,false);await wait(w=>w.f.p2.frame===165,"late U remains J2");await keys("up",false,false);await wait(idle,"late U returns");assert(!(await trace()).filter(r=>r.tick>=base).some(r=>r.p2.active==="renji-ground-u"));console.log(JSON.stringify({lateGrant:162,refused:true}));
 }
}
