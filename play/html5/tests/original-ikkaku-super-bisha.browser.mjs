import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import(location.href),pack=await M.loadOriginalIkkakuSuperBisha(),canvas=document.createElement("canvas");
  if(!M.isOriginalIkkakuSuperBisha(pack))throw Error("signed original Ikkaku super Bisha missing");
  canvas.width=1200;canvas.height=800;const c=canvas.getContext("2d",{willReadFrequently:true}),draws=[],hits=[],screen=[],orig=c.drawImage;
  let frame=0;
  c.drawImage=function(...args){if(this.globalCompositeOperation==="screen")screen.push([frame,this.globalAlpha,...args.slice(1,5)]);return orig.apply(this,args);};
  for(frame=727;frame<=821;frame++){
   c.clearRect(0,0,1200,800);if(pack.draw(c,frame,600,560,1)&&c.getImageData(0,0,1200,800).data.some((v,i)=>i%4===3&&v>0))draws.push(frame);
   const a=pack.attackArea(frame,600,560,1),z=pack.attackArea(frame,600,560,-1);
   if(a)hits.push([frame,a,z]);
  }
  const face=pack.face("bisha2"),audios=[pack.sound(738),pack.sound(741),pack.sound(775),pack.sound(775,1)];
  const [a,z]=audios.slice(2),mix=new OfflineAudioContext(1,z.length,22050);
  for(const buf of [a,z]){const n=mix.createBufferSource();n.buffer=buf;n.connect(mix.destination);n.start(0);}
  const data=(await mix.startRendering()).getChannelData(0),l=a.getChannelData(0),r=z.getChannelData(0);
  let overlap=0,maxError=0;
  for(let i=0;i<l.length;i++){if(l[i]&&r[i])overlap++;maxError=Math.max(maxError,Math.abs(data[i]-l[i]-r[i]));}
  const out={draws,hits,screen,face:[face.width,face.height],audio:audios.map(a=>[a.length,a.sampleRate,a.numberOfChannels]),overlap,maxError,extra:!!pack.sound(775,2),forged:M.isOriginalIkkakuSuperBisha({...pack})};
  pack.dispose();return out;
 });
 assert.deepEqual(r.draws,Array.from({length:95},(_,i)=>727+i));
 assert.deepEqual(r.hits.map(x=>x[0]),Array.from({length:19},(_,i)=>775+i));
 for(const [,a,z] of r.hits){assert(a.width>0&&a.height>0&&Math.abs(a.x+z.x+a.width-1200)<1e-6);assert([a.y-z.y,a.width-z.width,a.height-z.height].every(d=>Math.abs(d)<1e-8));}
 assert.deepEqual(r.screen.map(x=>x.slice(0,2)),Array.from({length:42},(_,i)=>[[729+i,1],[729+i,.5]]).flat());
 assert.equal(new Set(r.screen.map(x=>x.slice(2).join())).size,10);
 assert.deepEqual(r.face,[169,120]);assert.deepEqual(r.audio,[[22364,22050,1],[17086,22050,1],[28158,22050,1],[48196,22050,1]]);
 assert(r.overlap>25000&&r.maxError<1e-6);assert(!r.extra&&!r.forged);
 for(const part of ["manifest.json","actor.png","bsface2.png","sound-359.wav","sound-360.wav","sound-289.wav","sound-365.wav"]){
  await p.route("**/stock-ikkaku-super-bisha/"+part,x=>x.abort());
  assert(await p.evaluate(async()=>(await(await import(location.href)).loadOriginalIkkakuSuperBisha())===null));
  await p.unroute("**/stock-ikkaku-super-bisha/"+part);
 }
 console.log(JSON.stringify({frames:r.draws.length,hits:r.hits.map(x=>x[0]),screenDraws:r.screen.length,distinctScreen:10,face:r.face,audio:r.audio,overlap:r.overlap,maxError:r.maxError,missing:7}));
}finally{await b.close();}
