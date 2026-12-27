import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-ground-bisha/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),pack=await a.loadOriginalRenjiGroundBisha();
  if(!a.isOriginalRenjiGroundBisha(pack))return null;
  const ctx=new OffscreenCanvas(1600,400).getContext("2d",{willReadFrequently:true}),seen=[],active=[];let total=0;
  for(const face of [1,-1])for(let f=475;f<575;f++){
   ctx.clearRect(0,0,1600,400);
   if(!pack.draw(ctx,f,800,200,face)||!pack.bodyArea(f,800,200,face))throw Error("source row");
   const data=ctx.getImageData(0,0,1600,400).data;let n=0,white=0;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){n++;if(data[i]===255&&data[i+1]===255&&data[i+2]===255)white++;}
   if(n<20)throw Error("missing pixels");
   if([475,483,484,492,514,530,545,556,557].includes(f))seen.push([face,f,n,white]);
   total+=n;const b=pack.attackArea(f,800,200,face);if(b)active.push([face,f,b]);
  }
  const pcm=pack.sound(481),offline=new OfflineAudioContext(2,pcm.length,pcm.sampleRate),src=offline.createBufferSource();src.buffer=pcm;src.connect(offline.destination);src.start();
  const out=await offline.startRendering();const n=Array.from(out.getChannelData(0)).filter(v=>Math.abs(v)>1e-6).length;
  const cues=Array.from({length:100},(_,i)=>475+i).filter(f=>pack.sound(f));pack.dispose();
  return {total,seen,active,cues,pcm:[pcm.numberOfChannels,pcm.sampleRate,pcm.length,n],stale:a.isOriginalRenjiGroundBisha(pack)};
 },root);
 assert(proof.total>200000);assert.equal(proof.stale,false);assert.deepEqual(proof.cues,[481]);assert.deepEqual(proof.pcm.slice(0,3),[2,44100,78336]);assert(proof.pcm[3]>5000);
 assert(proof.seen.find(r=>r[1]===483)[3]>proof.seen.find(r=>r[1]===492)[3]);
 const windows=[...Array.from({length:17},(_,i)=>514+i),...Array.from({length:10},(_,i)=>545+i)];
 for(const face of [1,-1])assert.deepEqual(proof.active.filter(r=>r[0]===face).map(r=>r[1]),windows);
 for(let i=0;i<windows.length;i++){const a=proof.active[i][2],b=proof.active[i+windows.length][2];assert(Math.abs(a.x+b.x+b.width-1600)<1e-8);assert(Math.abs(a.width-b.width)<1e-8);assert.equal(a.y,b.y);}
 for(const path of ["manifest.json","actor.png","sound-331.wav"]){const tab=await browser.newPage();await tab.route("**/stock-renji-ground-bisha/"+path,r=>r.fulfill({status:404,body:"missing"}));await tab.goto(new URL("core/",url).href);assert.equal(await tab.evaluate(async root=>!!await (await import(root+"original-stock-renji.mjs")).loadOriginalRenjiGroundBisha(),root),false,path);await tab.close();}
 console.log(JSON.stringify({...proof,missing:3}));
}finally{await browser.close();}
