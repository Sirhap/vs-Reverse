import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";

async function observeMayuri(p){
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-mayuri.mjs");
  const [motion,j]=await Promise.all([M.loadOriginalMayuriMotion(),M.loadOriginalMayuriFirstJ()]);
  const expected=j.sound(147).getChannelData(0).slice();
  try{
   for(const face of [-1,1]){
    const standing=motion.bodyArea(1,640,570,face);
    for(const [pack,start,last] of [[motion,53,77],[j,145,161]]){
     for(let f=start;f<=last;f++){
      const body=pack.bodyArea(f,640,570,face);
      if(!body||!standing||Object.keys(standing).some(k=>body[k]!==standing[k])||
        !!pack.attackArea(f,640,570,face)!==(f===146||f===147))throw Error("unexpected Mayuri box F"+f);
     }
    }
   }
  }finally{motion.dispose();j.dispose();}
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const seen=window.mayuriMedia={paint:[],voice:0};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"&&(im.width===49&&im.height===988||im.width===42&&im.height===291))
    seen.paint.push([im.width,a[1],Math.sign(this.getTransform().a)]);
   return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(!this.loop&&b?.length===8064&&b.sampleRate===44100&&b.numberOfChannels===1&&
      b.getChannelData(0).every((v,i)=>v===expected[i]))seen.voice++;
   return start.apply(this,args);
  };
 });
}

export async function verifyMayuriLandingJ({p,wait,read,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const press=key=>p.keyboard.down(key),release=key=>p.keyboard.up(key);
 const frame=f=>wait(w=>w.f.p2.frame===f,"Mayuri F"+f,10);
 const media=()=>p.evaluate(()=>({...mayuriMedia,formats:rooftopObserved.formats}));
 const j="Numpad1",k="Numpad2";
 async function touch(down){
  const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
  assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",
   touchPoints:down?[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 }
 async function capture(label){
  if(!process.env.BVN_MAYURI_SHOTS)return;
  const url=await p.evaluate(()=>document.querySelector("#duel").toDataURL());
  await writeFile(process.env.BVN_MAYURI_SHOTS+"/"+label+".png",Buffer.from(url.split(",")[1],"base64"));
 }
 async function walk(direction,until){
  await press(direction);await wait(until,"position Mayuri",10);await release(direction);
  await wait(idle,"stop");
 }
 await wait(idle,"training reset");
 await observeMayuri(p);
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>155);
 for(const route of ["far","early","veto","left","right"]){
  const mirror=route==="right",near=mirror||route==="left",allowed=near||route==="far";
  if(mirror){
   await press("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60,"approach",10);
   await press("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","cross",10);
   await release("KeyD");await release("KeyK");await wait(idle,"land across");
   await press("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","face back",10);
   await release("KeyA");await wait(idle,"settle");
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p2.x-w.f.p1.x)<30);
  const pre=(await read()).f,before=await media();
  await press(k);await frame(58);await release(k);
  if(route==="early"){
   await press(j);await frame(63);await release(j);
  }else if(route==="veto"){
   await frame(75);await press("ArrowUp");await press(j);await frame(77);await release(j);await release("ArrowUp");
  }else{
   await frame(mirror?77:near?76:74);
   await capture(route+"-landing");
   if(mirror)await touch(true);else await press(j);
   await wait(w=>w.f.p2.active==="candidate-j"||idle(w),"landing decision",10);
   if(mirror)await touch(false);else await release(j);
   if((await read()).f.p2.active==="candidate-j"){await frame(146);await capture(route+"-strike");}
  }
  await wait(idle,"recovery");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),pre.tick);
  const i=rows.findIndex(z=>z.p2.active==="candidate-j"),hits=rows.flatMap(r=>r.contacts);
  const after=await media(),formats=after.formats.slice(before.formats.length),voice=after.voice-before.voice;
  const cells=[...new Set(after.paint.slice(before.paint.length).map(v=>v.join()))];
  const frames=[...new Set(rows.map(z=>z.p2.frame))];
  const boundary=rows.filter(z=>z.p2.frame>=73&&z.p2.frame<=77||z.p2.frame===145||z.p2.frame===146)
   .map(z=>[z.tick,z.p2.frame,z.p2.j,z.p2.facing]);
  console.log(JSON.stringify({route,frames,boundary,hits,voice,formats,cells}));
  assert(frames.includes(53)&&frames.includes(58)&&frames.includes(63)&&frames.includes(74)&&!frames.includes(55));
  assert(rows.some(r=>r.p2.frame===58&&r.p2.vecY===-15));
  assert.equal(rows.at(-1).p2.y,pre.p2.y);
  assert.equal(rows.at(-1).p2.frame,1);
  assert(!formats.some(v=>v.join()==="11025,2,6339"));
  assert.equal(hits.length,Number(near));
  if(allowed){
   assert(i>0&&rows[i-1].p2.frame===(mirror?77:near?76:75),"must consume the live landing grant before idle");
   assert([145,146].includes(rows[i].p2.frame)&&rows[i].p2.j&&frames.includes(161));
   if(!near)assert(rows.some(r=>r.p2.frame===74&&r.p2.j));
  }else{
   assert.equal(i,-1);
   assert(rows.some(r=>r.p2.j&&(route==="early"?r.p2.y<pre.p2.y:r.p2.frame===76)));
  }
  if(near){
   const hit=hits[0];
   assert.deepEqual([hit.attacker,hit.id,hit.sourceFrame,hit.hitType,hit.hpBefore,hit.hpAfter,hit.hurtVelocity.x],
    ["p2","k1",146,2,1000,980,mirror?3:-3]);
  }
  assert.equal(voice,Number(allowed));
  assert.equal(cells.some(v=>v.startsWith("42,175,")),allowed);
 }
}
