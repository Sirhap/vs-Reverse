// Ordinary #566 directional U root and distinct detached #285 source.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL),external=[];assert(['localhost','127.0.0.1'].includes(url.hostname));
 await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));await p.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await p.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),pack=await M.loadOriginalItachiDownU();
  if(!M.isOriginalItachiDownU(pack)||M.isOriginalItachiDownJ(pack)||M.isOriginalItachiDownU({...pack}))throw Error('source');
  const cv=document.createElement('canvas');cv.width=1200;cv.height=850;document.body.replaceChildren(cv);const ctx=cv.getContext('2d',{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...args){const t=this.getTransform();calls.push([this.filter,t.a,t.b,t.c,t.d,args[1],args[2]]);return draw(...args);};
  const rootTint=[],mounts=[],empty=[],tint=[],checks=[],hits=[],flips=[],poses=[];
  for(let f=475;f<=504;f++){
   calls.length=0;const x=60+(f-475)%10*113,y=80+Math.floor((f-475)/10)*82;
   if(!pack.draw(ctx,f,x,y,1)||calls.length!==1||!pack.bodyArea(f,x,y,1)||pack.attackArea(f,x,y,1))throw Error('root '+f);
   if(calls[0][0]!=='none')rootTint.push([f,calls[0][0]]);
   const a=pack.cloneMount(f,300,570,1);if(a)mounts.push([f,a,pack.cloneMount(f,300,570,-1)]);
  }
  for(let f=1;f<=48;f++){
   calls.length=0;const face=f%2?1:-1,x=60+(f-1)%12*96,y=340+Math.floor((f-1)/12)*105;
   if(!pack.drawClone(ctx,f,x,y,face))throw Error('child '+f);
   if(!calls.length)empty.push(f);else{if(calls.length!==1)throw Error('child layers');if(calls[0][0]!=='none')tint.push([f,calls[0][0]]);if(f>=37&&f<=42)flips.push([f,face,...calls[0].slice(1,5)]);if(f<=24)poses.push([f,...calls[0].slice(5)]);}
   for(const [name,set] of [['zh30atm',checks],['zh2atm',hits],['zh21atm',hits]]){const a=pack.cloneArea(f,0,0,1,name);if(a)set.push([f,name,a,pack.cloneArea(f,0,0,-1,name)]);}
  }
  const source=await new OfflineAudioContext(1,1,11025).decodeAudioData(await (await fetch('../assets/stock-itachi-chain/sound-128.wav')).arrayBuffer());
  const clipped=pack.cloneSound(128);let error=0;for(let i=0;i<clipped.length;i++)error=Math.max(error,Math.abs(clipped.getChannelData(0)[i]-source.getChannelData(0)[i+1425]));
  const buffers=[pack.sound(480),...[128,113,276].map(i=>pack.cloneSound(i))],audio=await Promise.all(buffers.map(async src=>{const ac=new OfflineAudioContext(1,src.length,src.sampleRate),n=ac.createBufferSource();n.buffer=src;n.connect(ac.destination);n.start();const out=await ac.startRendering();return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];}));
  const cues=[27,28,29,36,37,38].map(f=>[f,pack.cloneCueIds(f)]);let visible=0;const pix=ctx.getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<pix.length;i+=4)if(pix[i])visible++;
  pack.dispose();return {rootTint,mounts,empty,tint,checks,hits,flips,poses,error,audio,cues,visible,retired:!M.isOriginalItachiDownU(pack)&&!pack.drawClone(ctx,3,0,0,1)&&!pack.cloneSound(128)&&!pack.cloneCueIds(28).length};
 });
 const near=(a,b,e=1e-8)=>assert(Math.abs(a-b)<e,`${a} vs ${b}`);const brightness=s=>Number(s.match(/brightness\(([^)]+)\)/)[1]);assert(r.retired&&r.visible>15000);
 assert.deepEqual(r.rootTint.map(x=>x[0]),Array.from({length:19},(_,i)=>475+i));for(const [f,c] of r.rootTint)near(brightness(c),153/256,1e-6);
 assert.deepEqual(r.mounts.map(x=>x[0]),[479,480,481]);for(const [f,a,b] of r.mounts){near(a.x,295.9);near(b.x,304.9);near(a.y,568.7);near(b.y,568.7);}
 assert.deepEqual(r.empty,[2,23,25,43,45,47]);assert.deepEqual(r.tint.map(x=>x[0]),[1,24,44,46,48]);for(const [f,c] of r.tint)near(brightness(c),(f===24?102:128)/256,1e-6);
 assert.deepEqual(r.checks.map(x=>x[0]),Array.from({length:20},(_,i)=>i+3));assert.deepEqual(r.hits.map(x=>x.slice(0,2)),[[28,'zh2atm'],[29,'zh2atm'],[30,'zh2atm'],[38,'zh21atm'],[39,'zh21atm']]);
 for(const [f,name,a,m] of [...r.checks,...r.hits]){const [sx,sy,tx,ty]=name==='zh30atm'?[47163,58934,-290,-773]:name==='zh2atm'?[46542,117000,-9,-1452]:[51986,125940,252,-1692];near(a.x,tx/20);near(a.y,ty/20);near(a.width,65.95*sx/65536);near(a.height,40.5*sy/65536);near(m.x,-a.x-a.width);near(m.width,a.width);near(m.y,a.y);}
 for(const [f,face,a,b,c,d] of r.flips){if(f===42){near(a,face*46341/65536);near(b,46340/65536);near(c,face*46340/65536);near(d,-46341/65536);}else{near(a,face);near(b,0);near(c,0);near(d,-1);}}
 const pose=Object.fromEntries(r.poses.map(([f,x,y])=>[f,[x,y]]));assert.deepEqual(pose[1],pose[3]);assert.deepEqual(pose[3],pose[4]);assert.notDeepEqual(pose[4],pose[5]);assert.deepEqual(pose[3],pose[15]);assert.deepEqual(pose[1],pose[24]);
 assert(r.error<1e-7);assert.deepEqual(r.audio,[[10656,11025,1,true],[5775,11025,1,true],[4130,11025,1,true],[6048,11025,1,true]]);assert.deepEqual(r.cues,[[27,[]],[28,[128,113]],[29,[]],[36,[]],[37,[276,113]],[38,[]]]);
 for(const file of ['manifest.json','actor.png','sound-286.wav','sound-128.wav','sound-113.wav','sound-276.wav']){const route=`**/assets/stock-itachi-down-u/${file}`;await p.route(route,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});assert(await p.evaluate(async()=>!(await (await import('./original-stock-itachi.mjs')).loadOriginalItachiDownU())),file);await p.unroute(route);}
 assert.deepEqual(external,[]);console.log(JSON.stringify({rootTint:r.rootTint.length,mounts:r.mounts,empty:r.empty,tint:r.tint,checks:r.checks.length,hits:r.hits.map(x=>x.slice(0,2)),flips:r.flips.length,visible:r.visible,cues:r.cues,audio:r.audio,error:r.error}));
}finally{await b.close();}
