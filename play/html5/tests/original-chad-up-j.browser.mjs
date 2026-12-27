import assert from "node:assert/strict";import {createRequire} from "node:module";const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await browser.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const M=await import("./original-stock-chad.mjs"),a=await M.loadOriginalChadUpJ();if(!M.isOriginalChadUpJ(a)||M.isOriginalChadUpJ({...a}))throw Error("signed");
  const hit=[],poses=[],audio=[];for(let f=402;f<420;f++){if(a.attackArea(f,400,350,1))hit.push(f);}
  const buf=a.sound(4051),raw=await fetch(new URL("../assets/stock-chad-up-j/sound-230.wav",location.href)).then(r=>r.arrayBuffer()),mono=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);
  for(const f of [405,4051]){const s=a.sound(f);audio.push([f,s.length,s.sampleRate,s.numberOfChannels]);}
  let mismatches=0,audible=0,last=0;for(let i=0;i<buf.length;i++){let t=Math.max(0,1-i*4/33366);if(i>8341)last=Math.max(last,Math.abs(buf.getChannelData(0)[i]),Math.abs(buf.getChannelData(1)[i]));for(let c=0;c<2;c++){const expect=mono.getChannelData(0)[i]*(c===0?16532:15646)*t/32768;if(Math.abs(buf.getChannelData(c)[i]-expect)>1e-7)mismatches++;if(Math.abs(expect)>.003)audible++;}}
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d",{willReadFrequently:true});
  const image=(f,d,shadow)=>{ctx.clearRect(0,0,800,600);a.draw(ctx,f,400,350,d,0,shadow);return ctx.getImageData(0,0,800,600).data;};
  for(const f of [402,406,408,410,414]){const x=image(f,1,false),y=image(f,-1,false),z=image(f,1,true);let n=0,alpha=0,color=0;for(let i=0;i<800*600;i++){const k=4*i;if(x[k+3])n++;if(x[k+3]!==y[4*(i+799-2*(i%800))+3]||x[k+3]!==z[k+3])alpha++;if(x[k+3]&&(x[k]!==z[k]||x[k+2]!==z[k+2]))color++;}poses.push([f,n,alpha,color]);}
  a.dispose();return {hit,poses,audio,mismatches,audible,last,revoked:!M.isOriginalChadUpJ(a)};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.audio,[[405,8064,44100,1],[4051,9792,11025,2]]);assert.deepEqual(proof.hit,[406,407]);assert(proof.poses.every(x=>x[1]>100&&x[2]===0&&x[3]>50));assert(proof.mismatches===0&&proof.audible>100&&proof.last===0&&proof.revoked);
 for(const f of ["actor.png","shadow.png","sound-56.wav","sound-230.wav"]){const path="**/assets/stock-chad-up-j/"+f;let n=0;await p.route(path,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadUpJ())),f);assert(n);await p.unroute(path);}
}finally{await browser.close();}
