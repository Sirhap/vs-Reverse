import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),a=await m.loadOriginalKenpachiChain();
  if(!m.isOriginalKenpachiChain(a)||m.isOriginalKenpachiChain({...a}))throw Error("source");
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),hits=[],pixels=[];
  for(const f of [...Array.from({length:17},(_,i)=>153+i),...Array.from({length:27},(_,i)=>174+i)]){
   ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1)||!a.bodyArea(f,400,300,1))throw Error("frame");
   const d=ctx.getImageData(0,0,800,600).data;let n=0;for(let i=3;i<d.length;i+=4)n+=Number(d[i]>0);pixels.push(n);
   const h=a.attackArea(f,400,300,1);if(h){const z=a.attackArea(f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");hits.push([f,h]);}
  }
  const cues=[155,176,178].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels]});
  const env=a.sound(178),left=env.getChannelData(0),right=env.getChannelData(1);if(!left.some((v,i)=>Math.abs(v)>.01&&Math.abs(right[i]/v-20665/20369)<1e-5))throw Error("envelope");
  a.dispose();return {hits,pixels,cues,revoked:!m.isOriginalKenpachiChain(a)};
 });
 assert(r.pixels.every(x=>x>100));assert.deepEqual(r.hits.map(h=>h[0]),[155,156,179,180]);assert.deepEqual(r.cues,[[155,8064,44100,1],[176,6624,11025,1],[178,4130,11025,2]]);assert(r.revoked);
 for(const path of ["manifest.json","actor.png","sound-55.wav","sound-164.wav","sound-71.wav"]){const pat="**/assets/stock-kenpachi-chain/"+path;let n=0;await p.route(pat,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiChain())),path);assert(n);await p.unroute(pat);}
 console.log(JSON.stringify({hits:r.hits,pixels:[Math.min(...r.pixels),Math.max(...r.pixels)],cues:r.cues,missing:5}));
}finally{await b.close()}
