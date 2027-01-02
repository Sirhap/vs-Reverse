import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";

async function observeGaara(p){
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-gaara.mjs");
  const [motion,j,reactions]=await Promise.all([M.loadOriginalGaaraMotion(),M.loadOriginalGaaraFirstJ(),M.loadOriginalGaaraReactions()]);
  if(!motion||!j||!reactions||!M.isOriginalGaaraMotion(motion)||!M.isOriginalGaaraFirstJ(j)||!M.isOriginalGaaraReactions(reactions))throw Error("Gaara signed source unavailable");
  const expected=j.sound(58).getChannelData(0).slice();
  try{
   for(const face of [-1,1]){
    const standing=motion.bodyArea(1,640,570,face);
    for(const [pack,start,last] of [[motion,45,69],[j,126,140]])for(let f=start;f<=last;f++){
     const body=pack.bodyArea(f,640,570,face);
     if(!body||!standing||Object.keys(standing).some(k=>body[k]!==standing[k])||!!pack.attackArea(f,640,570,face)!==(f===128||f===129))throw Error("Gaara body/attack F"+f);
    }
    if(j.row(126).layers.length!==2||j.row(128).layers.length!==2||j.row(135).layers.length!==1)throw Error("Gaara original sand layers");
   }
  }finally{motion.dispose();j.dispose();reactions.dispose();}
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const seen=window.gaaraLandingMedia={paint:[],voice:0};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"&&(im.width===49&&im.height===1221||im.width===90&&im.height===663))seen.paint.push([im.width,a[0],a[1],Math.sign(this.getTransform().a)]);
   return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;
   if(!this.loop&&b?.length===8064&&b.sampleRate===44100&&b.numberOfChannels===1&&b.getChannelData(0).every((v,i)=>v===expected[i]))seen.voice++;
   return start.apply(this,args);
  };
 });
}

export async function verifyGaaraLandingJ({p,wait,read,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const press=key=>p.keyboard.down(key),release=key=>p.keyboard.up(key),frame=f=>wait(w=>w.f.p2.frame===f,"Gaara F"+f,10);
 const media=()=>p.evaluate(()=>({...gaaraLandingMedia,formats:rooftopObserved.formats}));
 const j="Numpad1",k="Numpad2";
 async function touch(down){const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});}
 async function capture(label){if(!process.env.BVN_GAARA_SHOTS)return;const data=await p.evaluate(()=>document.querySelector("#duel").toDataURL());await writeFile(process.env.BVN_GAARA_SHOTS+"/"+label+".png",Buffer.from(data.split(",")[1],"base64"));}
 async function walk(direction,until){await press(direction);await wait(until,"position Gaara",10);await release(direction);await wait(idle,"stop");}
 await wait(idle,"training reset");await observeGaara(p);
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>175);
 await press("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.pose==="walk","face target before distant attempt",10);await release("ArrowLeft");await wait(idle,"distant stop");
 for(const route of ["far","early","veto","left","right"]){
  const mirror=route==="right",near=mirror||route==="left",allowed=near||route==="far";
  if(mirror){
   await press("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60,"approach",10);
   await press("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+48&&w.f.p1.pose==="jump","cross",10);
   await release("KeyD");await release("KeyK");await wait(idle,"land across");
   await press("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","face back",10);await release("KeyA");await wait(idle,"settle");
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p2.x-w.f.p1.x)<58);
  const pre=(await read()).f,before=await media();assert.equal(pre.p2.facing,mirror?1:-1);
  await press(k);await frame(50);await release(k);
  if(route==="early"){
   // The actual touchdown can visually advance from F65 to F66 on an
   // animation callback. Catch the first cold frame with real 1ms polling.
   await wait(w=>[65,66].includes(w.f.p2.frame)&&w.f.p2.pose==="jump","cold landing",1);
   await press(j);await wait(w=>[65,66].includes(w.f.p2.frame)&&w.f.p2.j,"actual cold J sample",1);await release(j);
  }else if(route==="veto"){
   await frame(67);await press("ArrowUp");await press(j);await frame(69);await release(j);await release("ArrowUp");
  }else{
   const f=mirror?69:near?68:67;await frame(f);await capture(route+"-landing");
   if(mirror)await touch(true);else await press(j);
   await wait(w=>w.f.p2.active==="candidate-j"||idle(w),"landing decision",10);
   if(mirror)await touch(false);else await release(j);
   if((await read()).f.p2.active==="candidate-j"){await frame(128);await capture(route+"-strike");}
  }
  await wait(idle,"native recovery");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),pre.tick),i=rows.findIndex(z=>z.p2.active==="candidate-j"),hits=rows.flatMap(r=>r.contacts);
  const after=await media(),formats=after.formats.slice(before.formats.length),voice=after.voice-before.voice,cells=[...new Set(after.paint.slice(before.paint.length).map(v=>v.join()))],frames=[...new Set(rows.map(z=>z.p2.frame))];
  const boundary=rows.filter(z=>z.p2.frame>=65&&z.p2.frame<=69||z.p2.frame===126||z.p2.frame===128).map(z=>[z.tick,z.p2.frame,z.p2.j,z.p2.facing]);
  console.log(JSON.stringify({gaaraLanding:route,frames,boundary,hits,voice,formats,cells}));
  // Same-wall 30Hz animation may advance the first displayed landing cell
  // directly to F66; the source-level regression separately proves F65 cold.
  assert(frames.includes(45)&&frames.includes(50)&&frames.includes(55)&&(frames.includes(65)||frames.includes(66)));
  assert(rows.some(r=>r.p2.frame===50&&r.p2.vecY===-15));assert.equal(rows.at(-1).p2.y,pre.p2.y);assert.equal(rows.at(-1).p2.frame,1);
  assert.equal(hits.length,Number(near));
  if(allowed){assert(i>0&&rows[i-1].p2.frame===(mirror?69:near?68:67),"consume the actual F67–69 landing permission before idle");
   assert([126,127].includes(rows[i].p2.frame)&&rows[i].p2.j&&frames.includes(140));
  }else{assert.equal(i,-1);assert(rows.some(r=>r.p2.j&&(route==="early"?[65,66].includes(r.p2.frame):r.p2.frame>=67&&r.p2.frame<=69)));}
  if(near){const hit=hits[0];assert.deepEqual([hit.attacker,hit.id,hit.sourceFrame,hit.hitType,hit.hpBefore,hit.hpAfter,hit.hurtVelocity.x],["p2","k1",128,2,1000,970,mirror?1:-1]);assert(formats.some(v=>v.join()==="22050,1,16128"));}
  assert.equal(voice,Number(allowed));assert.equal(cells.some(v=>v.startsWith("90,")),allowed);
  if(allowed)assert(cells.some(v=>v.startsWith("90,")&&v.endsWith(mirror?",1":",-1")),"source sand layer actual mirror");
 }
}
