import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";

// Observe the admitted Mode40 battle. Compare actual source rects and both
// decoded PCM channels, since #40 and #54 both contain 8064 samples.
async function observe(p){
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-kakashi.mjs");
  const [motion,j,hurt]=await Promise.all([M.loadOriginalKakashiMotion(),M.loadOriginalKakashiFirstJ(),M.loadOriginalKakashiEncounter()]);
  if(!M.isOriginalKakashiMotion(motion)||!M.isOriginalKakashiFirstJ(j)||!M.isOriginalKakashiEncounter(hurt))throw Error("Kakashi source packs");
  const windup=motion.sound(46),strike=j.sound(144);
  try{
   if(windup.numberOfChannels!==2||windup.sampleRate!==11025||strike.numberOfChannels!==1||strike.sampleRate!==44100)throw Error("Kakashi source PCM");
   for(const [pack,first,last] of [[motion,44,68],[j,140,156]])for(let f=first;f<=last;f++){
    const left=pack.bodyArea(f,640,570,-1),right=pack.bodyArea(f,640,570,1);
    if(!left||!right||left.y!==right.y||left.width!==right.width||left.height!==right.height||
       Math.abs(left.x+right.x+right.width-1280)>1e-7)throw Error("body F"+f);
    for(const face of [-1,1])if(!!pack.attackArea(f,640,570,face)!==(f===143||f===144))throw Error("attack F"+f);
   }
  }finally{motion.dispose();j.dispose();hurt.dispose();}
  const seen=window.kakashiLanding={paint:[],sounds:[],touch:0};
  document.addEventListener("touchstart",e=>{
   if(e.isTrusted&&e.target.closest?.('#local-duel-controls [data-key="Numpad1"]'))seen.touch++;
  },true);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"&&(im.width===120&&im.height===3045||im.width===67&&im.height===331))
    seen.paint.push([im.width,a[1],Math.sign(this.getTransform().a)]);
   return draw.call(this,im,...a);
  };
  const matches=(b,ref)=>b?.length===ref.length&&b.sampleRate===ref.sampleRate&&b.numberOfChannels===ref.numberOfChannels&&
   Array.from({length:b.numberOfChannels},(_,i)=>i).every(i=>{
    const data=ref.getChannelData(i);return b.getChannelData(i).every((v,n)=>v===data[n]);
   });
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(!this.loop&&b)seen.sounds.push(matches(b,windup)?"#40":matches(b,strike)?"#54":[b.sampleRate,b.numberOfChannels,b.length].join());
   return start.apply(this,args);
  };
 });
}

export async function verifyKakashiLandingJ({p,read,wait,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),frame=f=>wait(w=>w.f.p2.frame===f,"Kakashi F"+f,8);
 const media=()=>p.evaluate(()=>window.kakashiLanding);
 async function touch(on){
  const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 }
 async function walk(key,until){
  await down(key);await wait(until,"position",8);await up(key);await wait(idle,"stop");
 }
 async function capture(name){
  if(process.env.BVN_KAKASHI_SHOTS)await writeFile(process.env.BVN_KAKASHI_SHOTS+"/"+name+".png",Buffer.from(await p.evaluate(()=>document.querySelector("#duel").toDataURL().split(",")[1]),"base64"));
 }
 await wait(idle,"training reset");await observe(p);
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>190);
 await walk("ArrowLeft",w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1);
 for(const route of ["far","early","up","down","jump","left","right"]){
  const mirror=route==="right",near=mirror||route==="left",allowed=near||route==="far",face=mirror?1:-1;
  if(mirror){
   await down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60,"approach",8);
   await down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+48&&w.f.p1.pose==="jump","cross",8);
   await up("KeyD");await up("KeyK");await wait(idle,"cross landing");
   await walk("KeyA",w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk");
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p2.x-w.f.p1.x)<35&&w.f.p2.facing===face);
  const pre=(await read()).f,before=await media();assert.equal(pre.p2.facing,face);
  await down("Numpad2");await frame(49);await up("Numpad2");
  const veto={up:"ArrowUp",down:"ArrowDown",jump:"Numpad2"}[route],target=mirror?68:near?67:66;
  if(route==="early")await wait(w=>[64,65].includes(w.f.p2.frame),"cold landing",2);
  else await frame(target);
  if(near)await capture(route+"-land");
  if(route==="far")await down("ArrowLeft");
  if(veto)await down(veto);
  if(mirror)await touch(true);else await down("Numpad1");
  await wait(w=>w.f.p2.j,"sample J",2);
  if(mirror)await touch(false);else await up("Numpad1");
  if(veto)await up(veto);
  if(route==="far")await up("ArrowLeft");
  if(near&&(await read()).f.p2.active==="candidate-j"){await frame(143);await capture(route+"-hit");}
  await wait(idle,"native recovery");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),pre.tick);
  const i=rows.findIndex(r=>r.p2.active==="candidate-j"),hits=rows.flatMap(r=>r.contacts);
  const after=await media(),sounds=after.sounds.slice(before.sounds.length),cells=[...new Set(after.paint.slice(before.paint.length).map(v=>v.join()))];
  const frames=[...new Set(rows.map(z=>z.p2.frame))],boundary=rows.filter(r=>r.p2.j||r.p2.frame>=64&&r.p2.frame<=68).map(r=>[r.tick,r.p2.frame,r.p2.j,r.p2.facing]);
  const touchJ=after.touch-before.touch;
  console.log(JSON.stringify({route,frames,boundary,hits,sounds,cells,touchJ}));
  assert.equal(touchJ,Number(mirror));
  if(route==="far")assert(rows.some(r=>r.p2.j&&r.p2.left));
  if(route==="jump")assert(rows.some(r=>r.p2.j&&r.p2.k));
  assert([44,49,54].every(f=>frames.includes(f))&&!frames.includes(46)&&!sounds.includes("#40"));
  assert(rows.some(r=>r.p2.frame===49&&r.p2.vecY===-16));
  assert.equal(rows.at(-1).p2.y,570);assert.equal(rows.at(-1).p2.frame,1);
  assert.equal(hits.length,Number(near));
  if(allowed){
   assert(i>0&&rows[i-1].p2.frame===target,"J must start on F"+target+" authorization before idle");
   assert([140,141].includes(rows[i].p2.frame)&&rows[i].p2.j&&frames.includes(156));
   assert(cells.includes([67,111,face].join()));
  }else{
   assert.equal(i,-1);assert(rows.some(r=>r.p2.j&&(route==="early"?[64,65].includes(r.p2.frame):[66,67,68].includes(r.p2.frame))));
  }
  assert(cells.includes([120,736,face].join()));
  assert.equal(sounds.filter(s=>s==="#54").length,Number(allowed));
  if(near){
   const h=hits[0];
   assert.deepEqual([h.attacker,h.id,h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter,h.hurtVelocity.x],["p2","k1",143,2,1000,970,3*face]);
   assert(sounds.includes("22050,1,16128"));
  }else assert(!sounds.includes("22050,1,16128"));
 }
}
