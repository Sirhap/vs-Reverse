import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash:load,isOriginalArcadeCandidateDash:own}=await import("./original-arcade-candidate-dash.mjs");
  const d=await load({id:"orochimaru"});if(!own(d,"orochimaru")||own({...d})||own(d,"ichigo"))throw Error("wrong original form");
  const cv=new OffscreenCanvas(260,190),ctx=cv.getContext("2d",{willReadFrequently:true});
  async function paint(frame,facing=1,shadow=false){
   ctx.clearRect(0,0,260,190);const ok=d.draw(ctx,{frame,x:130,y:145,facing},shadow),rgba=ctx.getImageData(0,0,260,190).data;
   let pixels=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
   const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",rgba))].map(x=>x.toString(16).padStart(2,"0")).join("");
   return {frame,ok,pixels,hash};
  }
  const art=[],reverse=[],body=[];for(let f=27;f<42;f++){art.push(await paint(f));reverse.push(await paint(f,-1));body.push(d.body({frame:f,x:130,y:145,facing:1}));}
  const ac=new OfflineAudioContext(1,d.audio.length,d.audio.sampleRate),src=ac.createBufferSource();src.buffer=d.audio;src.connect(ac.destination);src.start();const out=await ac.startRendering();
  const result={keys:[d.first,d.launch,d.brake,d.idle],offset:d.offset,art,reverse,body,mirrorBody:d.body({frame:37,x:130,y:145,facing:-1}),
   before:await paint(26),after:await paint(42),shadow:await paint(27,1,true),sound:[out.sampleRate,out.numberOfChannels,out.length,out.getChannelData(0).some(v=>Math.abs(v)>.005)],dust:!!d.dust(1)?.cell};
  d.dispose();result.released=!own(d)&&d.body({frame:37,x:130,y:145,facing:1})===null;return result;
 });
 assert.deepEqual(r.keys,[27,30,37,42]);assert.equal(r.offset,null);assert(r.art.every(a=>a.ok));
 assert.deepEqual(r.art.filter(a=>!a.pixels).map(a=>a.frame),[32,33,34]);assert.deepEqual(r.body.map((b,i)=>b?27+i:null).filter(Boolean),[27,28,29,37,38,39,40,41]);
 assert(r.art.slice(0,3).every(a=>a.hash===r.art[0].hash));assert.equal(r.art[10].hash,r.art[11].hash);assert(r.art.slice(12).every(a=>a.hash===r.art[12].hash));assert.notEqual(r.art[10].hash,r.art[12].hash);
 assert.notEqual(r.art[3].hash,r.art[9].hash);assert.notEqual(r.art[4].hash,r.art[8].hash);assert.notEqual(r.art[0].hash,r.reverse[0].hash);
 assert(Math.abs(r.mirrorBody.x+r.body[10].x+r.body[10].width-260)<1e-8);
 assert(Math.abs(r.body[0].height-61.05889135412872)<1e-8);assert(Math.abs(r.body[0].width-18.389934811647983)<1e-8);
 assert.deepEqual(r.sound,[22050,1,17952,true]);assert(r.dust&&r.released&&!r.before.ok&&!r.after.ok&&!r.shadow.ok);
 for(const path of ["assets/candidate-dash/orochimaru/dash.png","assets/stock-ground-dash-fx/dash.wav"]){
  const match="**/"+path;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"orochimaru"}))));
  await p.unroute(match);
 }
 console.log(JSON.stringify({keys:r.keys,visible:r.art.filter(a=>a.pixels).map(a=>a.frame),body:r.body,mirrored:true,sound:r.sound,dust:r.dust,shadow:false,missing:true}));
}finally{await browser.close();}
