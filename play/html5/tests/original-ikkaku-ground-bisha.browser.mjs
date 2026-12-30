import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import(location.href),pack=await M.loadOriginalIkkakuGroundBisha(),canvas=document.createElement("canvas");
  if(!M.isOriginalIkkakuGroundBisha(pack))throw Error("signed original Ikkaku ground Bisha missing");
  canvas.width=1000;canvas.height=600;const c=canvas.getContext("2d",{willReadFrequently:true}),draws=[],hits=[],blend=[],orig=c.drawImage;
  let frame=0;
  c.drawImage=function(...args){if(this.globalCompositeOperation==="lighten")blend.push([frame,...args.slice(1,5)]);return orig.apply(this,args);};
  for(frame=571;frame<=620;frame++){
   c.clearRect(0,0,1000,600);if(pack.draw(c,frame,500,470,1)&&c.getImageData(0,0,1000,600).data.some((v,i)=>i%4===3&&v>0))draws.push(frame);
   const a=pack.attackArea(frame,500,470,1),z=pack.attackArea(frame,500,470,-1);
   if(a)hits.push([frame,a,z]);
  }
  const face=pack.face("bisha1"),audio=pack.sound(598),silence=pack.silentCue(599);
  const out={draws,hits,blend,face:[face.width,face.height],audio:[audio.length,audio.sampleRate,audio.numberOfChannels],silent:!pack.sound(599)&&silence,forged:M.isOriginalIkkakuGroundBisha({...pack})};
  pack.dispose();return out;
 });
 assert.deepEqual(r.draws,Array.from({length:50},(_,i)=>571+i));
 assert.deepEqual(r.hits.map(x=>x[0]),[599,600,601,602,603,604,605,606]);
 for(const [,a,z] of r.hits){assert(a.width>0&&a.height>0&&Math.abs(a.x+z.x+a.width-1000)<1e-6);assert([a.y-z.y,a.width-z.width,a.height-z.height].every(d=>Math.abs(d)<1e-8));}
 assert.deepEqual(r.blend.map(x=>x[0]),Array.from({length:11},(_,i)=>597+i));
 assert.equal(new Set(r.blend.map(x=>x.slice(1).join())).size,6);
 assert.deepEqual(r.face,[169,120]);assert.deepEqual(r.audio,[28158,22050,1]);assert.deepEqual(r.silent,{source:290,info:"0200990000",sourceCount:19584,hz:22050});assert.equal(r.forged,false);
 for(const part of ["manifest.json","actor.png","bsface1.png","sound-289.wav"]){
  await p.route("**/stock-ikkaku-ground-bisha/"+part,x=>x.abort());
  assert(await p.evaluate(async()=>(await(await import(location.href)).loadOriginalIkkakuGroundBisha())===null));
  await p.unroute("**/stock-ikkaku-ground-bisha/"+part);
 }
 console.log(JSON.stringify({frames:r.draws.length,hits:r.hits.map(x=>x[0]),lighten:r.blend.map(x=>x[0]),distinctLighten:6,face:r.face,audio:r.audio,silent:r.silent,missing:4}));
}finally{await b.close();}
