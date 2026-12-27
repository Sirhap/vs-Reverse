import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),pack=await a.loadOriginalRenjiSuperBisha();
  if(!a.isOriginalRenjiSuperBisha(pack))return null;
  const ctx=new OffscreenCanvas(1200,900).getContext("2d",{willReadFrequently:true});
  let active=[],bodies=[],ink=0,n=0,glow=[];
  for(const face of [1,-1])for(let f=798;f<1000;f++){
   ctx.clearRect(0,0,1200,900);if(!pack.draw(ctx,f,600,650,face))throw Error("super source row");
   const data=ctx.getImageData(0,0,1200,900).data;let count=0,white=0;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){count++;if(data[i]===255&&data[i+1]===255&&data[i+2]===255)white++;}
   if(!count)throw Error("empty super row "+f);
   if([981,982,983].includes(f))glow.push([face,f,white]);
   n++;ink+=count;
   const b=pack.bodyArea(f,600,650,face);if(b)bodies.push([face,f,b]);
   const hit=pack.attackArea(f,600,650,face);if(hit)active.push([face,f,hit]);
  }
  const audio=[];
  for(const f of [810,953]){const pcm=pack.sound(f),ctx=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),src=ctx.createBufferSource();src.buffer=pcm;src.connect(ctx.destination);src.start();const a=await ctx.startRendering();audio.push([a.numberOfChannels,a.sampleRate,a.length,Array.from(a.getChannelData(0)).filter(v=>Math.abs(v)>1e-6).length]);}
  const cues=Array.from({length:202},(_,i)=>798+i).filter(f=>pack.sound(f));
  pack.dispose();return {active,bodies,n,ink,audio,cues,glow,stale:a.isOriginalRenjiSuperBisha(pack)};
 },root);
 assert(proof&&proof.n===404&&proof.ink>1000000&&!proof.stale);assert.deepEqual(proof.cues,[810,953]);assert.deepEqual(proof.audio.map(r=>r.slice(0,3)),[[2,44100,220032],[2,44100,110592]]);
 for(const face of [1,-1]){assert.deepEqual(proof.bodies.filter(r=>r[0]===face).map(r=>r[1]),[798,799]);assert.deepEqual(proof.active.filter(r=>r[0]===face).map(r=>r[1]),Array.from({length:37},(_,i)=>955+i));}
 for(let i=0;i<37;i++){const a=proof.active[i][2],b=proof.active[i+37][2];assert(Math.abs(a.x+b.x+b.width-1200)<1e-8);assert(Math.abs(a.width-b.width)<1e-8);assert.equal(a.y,b.y);}
 assert(proof.glow.find(r=>r[1]===982)[2]>proof.glow.find(r=>r[1]===981)[2]);
 for(const path of ["manifest.json","actor.png","sound-445.wav","sound-498.wav"]){const b=await browser.newPage();await b.route("**/assets/stock-renji-super-bisha/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(new URL("core/",url).href);assert.equal(await b.evaluate(async root=>!!await (await import(root+"original-stock-renji.mjs")).loadOriginalRenjiSuperBisha(),root),false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:4}));
}finally{await browser.close();}
