import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-shock-impact.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-shock-impact.mjs"),pack=await S.loadOriginalStockShockImpact();
  if(!S.isOriginalStockShockImpact(pack)||S.isOriginalStockShockImpact({...pack}))throw Error("source not signed");
  const c=new OffscreenCanvas(250,225).getContext("2d",{willReadFrequently:true});
  const paint=async(id,i)=>{
   const a=pack.read(id,i);c.clearRect(0,0,250,225);if(!a)return null;
   if(a.cell){const q=a.cell;c.save();c.translate(125,120);c.drawImage(a.image,q.sx,q.sy,q.width,q.height,q.x,q.y,q.width,q.height);c.restore();}
   const pixels=c.getImageData(0,0,250,225).data;return {frame:a.frame,pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,hash:[...new Uint8Array(await crypto.subtle.digest("SHA-256",pixels))].map(x=>x.toString(16).padStart(2,"0")).join("")};
  };
  const impact=[],attached=[];for(let i=0;i<12;i++)impact.push(await paint(701,i));for(let i=0;i<21;i++)attached.push(await paint(131,i));
  const ac=new OfflineAudioContext(1,pack.voice.length,pack.voice.sampleRate),s=ac.createBufferSource();s.buffer=pack.voice;s.connect(ac.destination);s.start();const a=await ac.startRendering();
  const result={impact,attached,sound:[a.sampleRate,a.numberOfChannels,a.length,a.getChannelData(0).some(x=>Math.abs(x)>.005)]};pack.dispose();return {...result,released:!S.isOriginalStockShockImpact(pack)&&!pack.read(701,0)};
 });
 assert(r.released);assert.deepEqual(r.sound,[22050,1,17792,true]);
 assert(r.impact.slice(0,10).every(x=>x.pixels>0));assert.equal(r.impact[10].pixels,0);assert.equal(r.impact[11],null);
 for(let i=0;i<10;i+=2)assert.equal(r.impact[i].hash,r.impact[i+1].hash);
 assert.equal(new Set(r.impact.slice(0,10).map(x=>x.hash)).size,5);
 assert(r.attached.slice(0,16).every(a=>a.pixels>0));assert(r.attached.slice(16,20).every(a=>a.pixels===0));assert.equal(r.attached[20],null);
 for(const file of ["shock-701.png","shock-131.png","shock-hit.wav"]){
  const path="**/assets/stock-shock-impact/"+file;await p.route(path,x=>x.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-stock-shock-impact.mjs")).loadOriginalStockShockImpact())));await p.unroute(path);
 }
 console.log(JSON.stringify({impact:r.impact.map(x=>x&&[x.frame,x.pixels]),attached:r.attached.map(x=>x&&[x.frame,x.pixels]),sound:r.sound,missing:true}));
}finally{await b.close();}
