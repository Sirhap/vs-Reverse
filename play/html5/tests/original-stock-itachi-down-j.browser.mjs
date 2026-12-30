// Original ordinary #566 down-J root and independent fenshen #169 source.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL),external=[];
 assert(['localhost','127.0.0.1'].includes(url.hostname));
 await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await p.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),pack=await M.loadOriginalItachiDownJ();
  if(!M.isOriginalItachiDownJ(pack)||M.isOriginalItachiNeutralU(pack)||M.isOriginalItachiDownJ({...pack}))throw Error('source ownership');
  const cv=document.createElement('canvas');cv.width=1200;cv.height=800;document.body.replaceChildren(cv);
  const ctx=cv.getContext('2d',{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const t=this.getTransform();calls.push([this.filter,t.a,t.b,t.c,t.d,t.e,t.f,v[1],v[2]]);return draw(...v);};
  const roots=[],mounts=[],empty=[],tinted=[],checks=[],hits=[],rotating=[],poses=[];
  for(let f=247;f<=267;f++){
   calls.length=0;const x=70+(f-247)%9*125,y=80+Math.floor((f-247)/9)*100;
   if(!pack.draw(ctx,f,x,y,1)||!pack.bodyArea(f,x,y,1)||pack.attackArea(f,x,y,1)||calls.length!==1)throw Error('root '+f);
   if(pack.cloneMount(f,300,570,1))mounts.push([f,pack.cloneMount(f,300,570,1),pack.cloneMount(f,300,570,-1)]);
   roots.push(f);
  }
  for(let f=1;f<=67;f++){
   calls.length=0;const face=f%2?1:-1,x=75+(f-1)%12*96,y=350+Math.floor((f-1)/12)*72;
   if(!pack.drawClone(ctx,f,x,y,face))throw Error('clone '+f);
   if(!calls.length)empty.push(f);else {if(calls.length!==1)throw Error('unexpected clone layers');if(calls[0][0]!=='none')tinted.push([f,calls[0][0]]);if(f>=52)rotating.push([f,face,...calls[0].slice(1,5)]);else poses.push([f,...calls[0].slice(7)]);}
   for(const [n,dest] of [['zh30atm',checks],['kj1atm',hits]]){const l=pack.cloneArea(f,0,0,1,n),m=pack.cloneArea(f,0,0,-1,n);if(l)dest.push([f,l,m]);}
  }
  const [a,z]=[248,251].map(f=>pack.sound(f)),raw=await new OfflineAudioContext(1,1,11025).decodeAudioData(await (await fetch('../assets/stock-itachi-down-j/sound-142.wav')).arrayBuffer());
  const original=raw.getChannelData(0),channel=z.getChannelData(0),other=z.getChannelData(1);let error=0,peak=0;
  for(let i=0;i<z.length;i++){error=Math.max(error,Math.abs(channel[i]-original[i]*Math.min(1,i/4158)),Math.abs(other[i]-channel[i]));peak=Math.max(peak,Math.abs(channel[i]));}
  const audio=await Promise.all([a,z].map(async src=>{const out=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=out.createBufferSource();node.buffer=src;node.connect(out.destination);node.start();const pcm=await out.startRendering();return [pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(x=>Math.abs(x)>.005)];}));
  let visible=0;const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const outside=[246,268].every(f=>!pack.draw(ctx,f,0,0,1)&&!pack.cloneMount(f,0,0,1));pack.dispose();
  return {roots,mounts,empty,tinted,checks,hits,poses,rotating,error,peak,audio,visible,outside,retired:!M.isOriginalItachiDownJ(pack)&&!pack.drawClone(ctx,3,0,0,1)&&!pack.cloneArea(52,0,0,1,'kj1atm')};
 });
 assert(r.retired&&r.outside&&r.visible>10000);assert.equal(r.roots.length,21);
 for(const [f,l,m] of r.mounts){assert([252,253,254].includes(f));assert(Math.abs(l.x-301.95)<1e-8&&Math.abs(m.x-298.85)<1e-8);assert.equal(l.y,569.25);assert.equal(m.y,569.25);}assert.equal(r.mounts.length,3);
 assert.deepEqual(r.empty,[2,49,51,62,63,64,65,66,67]);assert.deepEqual(r.tinted,[[1,'brightness(0.5)'],[50,'brightness(0.5)']]);
 assert.deepEqual(r.checks.map(x=>x[0]),Array.from({length:46},(_,i)=>i+3));assert.deepEqual(r.hits.map(x=>x[0]),[52,53,54]);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
 for(const [f,a,m] of [...r.checks,...r.hits]){const [sx,sy,tx,ty]=f<52?[31031,88038,-313,-1106]:[129596,230152,-1192,-2125];near(a.x,tx/20);near(a.y,ty/20);near(a.width,(1319/20)*sx/65536);near(a.height,(810/20)*sy/65536);near(m.x,-a.x-a.width);near(m.width,a.width);near(m.y,a.y);}
 assert.equal(r.rotating.length,10);for(const [f,face,a,b,c,d] of r.rotating){near(a,0);near(b,-1);near(c,face);near(d,0);}
 const pose=Object.fromEntries(r.poses.map(([f,x,y])=>[f,[x,y]]));assert.deepEqual(pose[1],pose[3]);assert.deepEqual(pose[3],pose[8]);assert.notDeepEqual(pose[8],pose[9]);assert.deepEqual(pose[3],pose[39]);assert.deepEqual(pose[1],pose[50]);
 assert(r.error<1e-7&&r.peak>.05);assert.deepEqual(r.audio,[[12701,11025,1,true],[16632,11025,2,true]]);
 for(const file of ['manifest.json','actor.png','sound-141.wav','sound-142.wav']){const route=`**/assets/stock-itachi-down-j/${file}`;await p.route(route,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});assert(await p.evaluate(async()=>!(await (await import('./original-stock-itachi.mjs')).loadOriginalItachiDownJ())),file);await p.unroute(route);}
 assert.deepEqual(external,[]);console.log(JSON.stringify({roots:r.roots.length,empty:r.empty,tinted:r.tinted,checks:r.checks.length,hits:r.hits.map(x=>x[0]),mounts:r.mounts,rotating:r.rotating.length,visible:r.visible,audio:r.audio,error:r.error,peak:r.peak}));
}finally{await b.close();}
