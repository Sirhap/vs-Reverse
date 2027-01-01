import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-temari.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const T=await import("./original-stock-temari.mjs"),J=await import("./original-stock-juggo.mjs");
  const [pack,j1,chain,juggo]=await Promise.all([T.loadOriginalTemariDownJ(),T.loadOriginalTemariFirstJ(),T.loadOriginalTemariChain(),J.loadOriginalJuggoFirstJ()]);
  if(!T.isOriginalTemariDownJ(pack)||![j1,chain,juggo,{...pack}].every(x=>!T.isOriginalTemariDownJ(x)))throw Error("wrong source identity");
  const m=await (await fetch("../assets/stock-temari-down-j/manifest.json")).json();
  const canvas=document.createElement("canvas");canvas.width=canvas.height=420;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage,records=[],audio={};let calls=[];
  ctx.drawImage=function(im,...args){const t=this.getTransform();calls.push([args[0],args[1],t.e,t.f]);return draw.call(this,im,...args);};
  for(let f=328;f<=362;f++)for(const face of [-1,1]){
   calls=[];ctx.clearRect(0,0,420,420);if(!pack.draw(ctx,f,210,270,face))throw Error("missing frame "+f);
   const data=ctx.getImageData(0,0,420,420).data;let pixels=0;for(let i=3;i<data.length;i+=4)pixels+=Number(data[i]>0);
   records.push({f,face,pixels,calls,body:pack.bodyArea(f,210,270,face),attack:pack.attackArea(f,210,270,face)});
   const wav=pack.sound(f);if(!wav||face!==1)continue;
   const out=new OfflineAudioContext(1,wav.length,wav.sampleRate),src=out.createBufferSource();src.buffer=wav;src.connect(out.destination);src.start();
   audio[f]=[wav.sampleRate,wav.length,wav.numberOfChannels,(await out.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.005)];
  }
  const orig=j1.sound(180).getChannelData(0),again=pack.sound(334).getChannelData(0),same=orig.length===again.length&&orig.every((v,i)=>v===again[i]);
  const blank=[178,327,363,500].every(f=>!pack.draw(ctx,f,210,270,1)&&!pack.bodyArea(f,210,270,1)&&!pack.attackArea(f,210,270,1));
  pack.dispose();j1.dispose();chain.dispose();juggo.dispose();return {records,audio,same,blank,retired:!T.isOriginalTemariDownJ(pack),cells:m.cells};
 });
 const xs=[352,843,1283,1670,2006,2291,2523,2704,2834,2911,2937,2915,2850,2742,2591,2396,2158,1877,1552],
 ys=[-377,-374,-372,-369,-367,-366,-364,-363,-363,-362,-362,-362,-363,-363,-364,-366,-367,-369,-371];
 // #164 outer translation plus the original child leaf's (-1203,675) twips.
 const ox=[97,592,1035,1426,1764,2051,2285,2468,2598,2676,2702,2683,2628,2535,2405,2238,2033,1792,1513,1197,844,454,27],
 oy=[-1135,-1134,-1134,-1133,-1133,-1133,-1132,-1132,-1132,-1132,-1132,-1132,-1132,-1133,-1133,-1134,-1135,-1136,-1138,-1139,-1141,-1143,-1145];
 const expected=(m,face)=>{const x=(-51+m[2])/20,y=(-464+m[3])/20,w=m[0]*1319/65536/20,h=m[1]*810/65536/20;return [210+(face===1?x:-x-w),270+y,w,h];};
 const check=(rect,m,face)=>assert(Object.values(rect).every((v,i)=>Math.abs(v-expected(m,face)[i])<1e-7));
 assert.equal(result.records.length,70);
 for(const {f,face,pixels,calls,body,attack} of result.records){
  assert(pixels>0);check(body,[21528,80700,-196,-517],face);
  if(f>=334&&f<=352)check(attack,[60660,44907,xs[f-334],ys[f-334]],face);else assert.equal(attack,null);
  const overlay=f>=334&&f<=356;assert.equal(calls.length,overlay?2:1);
  if(overlay){const i=f-334,leaf=[161,162,163,160][i%4],call=calls[1];assert.deepEqual(call.slice(0,2),result.cells[leaf].slice(0,2));assert(Math.abs(call[2]-(210+face*(-51+ox[i]-1203)/20))<1e-4&&Math.abs(call[3]-(270+(-464+oy[i]+675)/20))<1e-4,JSON.stringify({f,face,call,expected:[210+face*(-51+ox[i]-1203)/20,270+(-464+oy[i]+675)/20]}));}
 }
 assert.deepEqual(result.audio,{330:[11025,8932,1,true],334:[44100,8064,1,true]});
 assert(result.same&&result.blank&&result.retired);
 const missing=["stock-temari-down-j/manifest.json","stock-temari-down-j/actor.png","stock-temari-down-j/sound-152.wav","stock-temari-j1/sound-59.wav"];
 for(const path of missing){const r="**/assets/"+path;let n=0;await p.route(r,q=>{n++;return q.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-temari.mjs")).loadOriginalTemariDownJ()))&&n>0,path);await p.unroute(r);}
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({frames:35,draws:70,overlay:46,attack:[334,352],pixels:[Math.min(...result.records.map(r=>r.pixels)),Math.max(...result.records.map(r=>r.pixels))],audio:result.audio,missing:4,sharedPCM:result.same}));
}finally{await b.close();}
