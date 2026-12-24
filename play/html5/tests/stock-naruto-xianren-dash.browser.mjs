import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash:load,isOriginalArcadeCandidateDash:own}=await import("./original-arcade-candidate-dash.mjs");
  const d=await load({id:"naruto_xianren"}),cv=document.createElement("canvas");cv.width=260;cv.height=190;document.body.append(cv);
  const ctx=cv.getContext("2d",{willReadFrequently:true});
  if(!own(d,"naruto_xianren")||own(d,"naruto")||own({...d},"naruto_xianren"))throw Error("wrong source dash brand");
  const paint=async(frame,facing=1,shadow=false)=>{
   ctx.clearRect(0,0,260,190);
   const ok=d.draw(ctx,{frame,x:130,y:145,facing},shadow),rgba=ctx.getImageData(0,0,260,190).data;
   let pixels=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
   const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",rgba))].map(x=>x.toString(16).padStart(2,"0")).join("");
   return {frame,ok,pixels,hash};
  };
  const art=[],body=[],reverse=[];for(let f=30;f<42;f++){
   art.push(await paint(f));reverse.push(await paint(f,-1));body.push(d.body({frame:f,x:130,y:145,facing:1}));
  }
  const result={keys:[d.first,d.launch,d.brake,d.idle],offset:d.offset,art,reverse,body,
   mirroredBody:d.body({frame:38,x:130,y:145,facing:-1}),shadow:await paint(30,1,true),
   before:await paint(29),after:await paint(42),audio:d.audio.length,dust:!!d.dust(1)?.cell};
  const audio=new AudioContext();await audio.resume();const node=audio.createBufferSource();
  node.buffer=d.audio;node.connect(audio.destination);node.start();result.actualSound=[d.audio.sampleRate,d.audio.numberOfChannels,d.audio.length];await audio.close();
  await paint(30);d.dispose();result.released=!own(d)&&d.body({frame:38,x:130,y:145,facing:1})===null;return result;
 });
 assert.deepEqual(r.keys,[30,31,38,42]);assert.equal(r.offset,null);
 assert(r.art.every(a=>a.ok));assert(r.art.slice(0,2).every(a=>a.pixels>0));assert(r.art.slice(2,7).every(a=>a.pixels===0));assert(r.art.slice(7).every(a=>a.pixels>0));
 assert(r.art.slice(0,2).concat(r.art.slice(7,10)).every(a=>a.hash===r.art[0].hash));
 assert.equal(r.art[10].hash,r.art[11].hash);assert.notEqual(r.art[10].hash,r.art[0].hash);
 assert.notEqual(r.art[0].hash,r.reverse[0].hash);assert(r.body.slice(0,8).every(b=>b===null));assert(r.body.slice(8).every(b=>b.width>0&&b.height>0));
 assert(Math.abs(r.mirroredBody.x+r.body[8].x+r.body[8].width-260)<1e-8);
 assert(!r.shadow.ok&&!r.shadow.pixels&&!r.before.ok&&!r.after.ok&&r.dust&&r.released&&r.audio>0);
 if(process.env.BVN_SAGE_DASH_SCREENSHOT)await p.locator("canvas").screenshot({path:process.env.BVN_SAGE_DASH_SCREENSHOT});
 const c=await browser.newPage({serviceWorkers:"block"});await c.route("**/assets/candidate-dash/naruto-xianren/dash.png",q=>q.abort());
 await c.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 assert.equal(await c.evaluate(async()=>{const m=await import("./original-arcade-candidate-dash.mjs");return await m.loadOriginalArcadeCandidateDash({id:"naruto_xianren"})===null;}),true);
 console.log(JSON.stringify({keys:r.keys,art:r.art.map(a=>[a.frame,a.pixels]),body:r.body,mirror:true,sound:r.actualSound,dust:r.dust,shadow:false,missing:true}));
}finally{await browser.close();}
