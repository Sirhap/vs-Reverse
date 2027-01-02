import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";

async function observe(p){
 await p.evaluate(async()=>{
  const K=await import("./core/original-stock-kakashi.mjs"),F=await import("./core/original-first-j-fx.mjs");
  const [j,slash]=await Promise.all([K.loadOriginalKakashiFirstJ(),
   F.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"})]);
  if(!K.isOriginalKakashiFirstJ(j)||!F.isVerifiedOriginalFirstJFx(slash))throw Error("original #54 and #27 required");
  const sound=[[54,j.sound(144)],[27,slash.audio.hit]].map(([id,b])=>[id,b.sampleRate,b.getChannelData(0).slice()]);
  j.dispose();slash.dispose();
  const seen=window.kakashiAirMedia={cells:[],impacts:0,sounds:[],touch:0};
  document.addEventListener("touchstart",e=>{
   if(e.isTrusted&&e.target.closest?.('#local-duel-controls [data-key="Numpad1"]'))seen.touch++;
  },true);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){
    if(im.width===67&&im.height===655)seen.cells.push([args[1],Math.sign(this.getTransform().a)]);
    if(im.width===116&&im.height===605&&this.globalCompositeOperation==="lighter")seen.impacts++;
   }
   return draw.call(this,im,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b&&!this.loop&&this.context.state==="running")for(const [id,hz,pcm] of sound){
    if(b.numberOfChannels===1&&b.length===pcm.length&&b.sampleRate===hz&&b.getChannelData(0).every((v,i)=>v===pcm[i]))
     seen.sounds.push([id,...args]);
   }
   return start.apply(this,args);
  };
 });
}

export async function verifyKakashiAirJ({p,wait,read,cdp}){
 const idle=()=>wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,"standing",12);
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),K="Numpad2",J="Numpad1";
 const frame=f=>wait(w=>w.f.p2.frame===f,"Kakashi F"+f,6);
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 async function walk(key,pred,screen=false){
  if(screen)await touch(true,key);else await down(key);
  await wait(w=>w.f[key==="KeyA"?"p1":"p2"].pose==="walk"&&pred(w.f),"position",10);
  if(screen)await touch(false,key);else await up(key);
  await idle();
 }
 async function touch(on,key=J){
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{id:9,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 }
 const media=()=>p.evaluate(()=>window.kakashiAirMedia);
 await idle();await observe(p);
 await walk("ArrowRight",f=>f.p2.x-f.p1.x>190&&f.p2.x>540);
 for(const route of ["far","left","right"]){
  const mirror=route==="right",near=route!=="far";
  if(mirror){
   await down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60,"approach",10);
   await down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+48&&w.f.p1.pose==="jump","cross",8);
   await up("KeyD");await up("KeyK");await idle();
   await walk("KeyA",f=>f.p1.facing===-1);
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",f=>Math.abs(f.p2.x-f.p1.x)<37&&f.p2.facing===(mirror?1:-1),mirror);
  const pre=(await read()).f,old=await media();
  await down(K);await frame(49);await up(K);
  if(near)await wait(w=>w.f.p2.y<570&&w.f.p2.frame===49,"airborne",3);
  if(!near)await down("ArrowRight");
  if(mirror)await touch(true);else await down(J);
  const first=await wait(w=>w.f.p2.j,"real air J",3);
  if(mirror)await touch(false);else await up(J);
  if(!near){
   await up("ArrowRight");
   assert(first.f.p2.right);assert.equal(first.f.p2.x,pre.p2.x+5);
  }
  console.log(JSON.stringify({route,input:first.f.p2}));
  assert.equal(first.f.p2.frame,near?82:81,"ordinary Kakashi must enter F81 jump strike");
  await frame(85);
  if(process.env.BVN_KAKASHI_SHOTS){
   const data=await p.evaluate(()=>document.querySelector("#duel").toDataURL());
   await writeFile(process.env.BVN_KAKASHI_SHOTS+"/"+route+".png",Buffer.from(data.split(",")[1],"base64"));
  }
  await idle();
  const trace=await rows(pre.tick);
  const frames=[...new Set(trace.map(r=>r.p2.frame))],hits=trace.flatMap(r=>r.contacts);
  const now=await media(),sounds=now.sounds.slice(old.sounds.length),cells=now.cells.slice(old.cells.length);
  const impacts=now.impacts-old.impacts,touches=now.touch-old.touch,face=route==="left"?-1:1;
  console.log(JSON.stringify({route,frames,hits,sounds,cells,impacts,touches}));
  assert.deepEqual(frames.filter(f=>f>=82),Array.from({length:11},(_,i)=>82+i));
  assert(frames.includes(59)&&frames.some(f=>f===64||f===65));
  assert.equal(trace.at(-1).p2.y,570);assert.equal(trace.at(-1).p2.frame,1);
  assert.deepEqual(sounds,near?[[54,0,0,5286/44100],[27]]:[[54,0,0,5286/44100]]);
  assert.equal(impacts>0,near);assert.equal(touches,Number(mirror));
  assert(cells.length&&cells.every(c=>c[1]===face));
  for(const y of (near?[110,219,328,437,546]:[1,110,219,328,437,546]))assert(cells.some(c=>c[0]===y));
  assert.equal(hits.length,Number(near));
  if(near){
   const h=hits[0];
   assert.deepEqual([h.id,h.attacker,h.target,h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],
    ["tk","p2","p1",85,1,1000,970,face*5,4]);
   assert(h.hitRect.width>0&&h.hitRect.height>0&&trace.some(r=>r.p1.frame===777));
  }
 }
}
