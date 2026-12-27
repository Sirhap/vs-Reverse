import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadDownU();
  if(!m.isOriginalChadDownU(a)||m.isOriginalChadDownU({...a}))throw Error("unsigned source");
  const c=document.createElement("canvas");c.width=360;c.height=260;const ctx=c.getContext("2d",{willReadFrequently:true});
  function render(f,t,d=1,shade=false){ctx.clearRect(0,0,360,260);if(!a.draw(ctx,f,180,180,d,t,shade))throw Error("no source cel");return ctx.getImageData(0,0,360,260).data;}
  const mixed=a.sound(373),raw=await fetch(new URL("../assets/stock-chad-down-u/sound-197.wav",location.href)).then(r=>r.arrayBuffer()),mono=await new OfflineAudioContext(1,1,22050).decodeAudioData(raw);
  let maxError=0;for(let i=0;i<mixed.length;i++)for(let c=0;c<2;c++)maxError=Math.max(maxError,Math.abs(mixed.getChannelData(c)[i]-mono.getChannelData(0)[i]*[15996,16306][c]/32768));
  const counts=[];for(const f of [360,369,372,385,396]){const q=render(f,0),mirror=render(f,0,-1),shadow=render(f,0,1,true);
   let pixels=0,alpha=0,tint=0;for(let j=0;j<360*260;j++){const i=j*4,k=(j+359-2*(j%360))*4;if(q[i+3])pixels++;if(q[i+3]!==mirror[k+3]||q[i+3]!==shadow[i+3])alpha++;if(q[i+3]&&(q[i]!==shadow[i]||q[i+2]!==shadow[i+2]))tint++;}counts.push([f,pixels,alpha,tint]);}
  const hit=[],audio=[];for(let f=359;f<=399;f++)if(a.attackArea(f,400,570,-1))hit.push(f);
  for(const f of [361,373]){const s=a.sound(f);audio.push([s.length,s.sampleRate,s.numberOfChannels,s.getChannelData(0).some(x=>Math.abs(x)>.05)]);}
  a.dispose();return {hit,counts,audio,maxError,revoked:!m.isOriginalChadDownU(a)};
 });
 console.log(JSON.stringify(r));assert.deepEqual(r.hit,[372,373]);assert(r.maxError<1e-7);assert.deepEqual(r.audio,[[17280,44100,1,true],[16232,22050,2,true]]);assert(r.revoked&&r.counts.every(([,n,d,t])=>n>100&&d===0&&t>50));
 for(const file of ["manifest.json","actor.png","shadow.png","sound-188.wav","sound-197.wav"]){await p.route("**/stock-chad-down-u/"+file,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadDownU())),file);await p.unroute("**/stock-chad-down-u/"+file);}
}finally{await b.close();}
