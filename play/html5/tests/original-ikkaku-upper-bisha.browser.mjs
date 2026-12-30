import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import(location.href),pack=await M.loadOriginalIkkakuUpperBisha(),canvas=document.createElement("canvas");
  if(!M.isOriginalIkkakuUpperBisha(pack))throw Error("signed original Ikkaku upper Bisha missing");
  canvas.width=1000;canvas.height=600;const c=canvas.getContext("2d",{willReadFrequently:true}),draws=[],empty=[],hits=[],variants=new Set(),orig=c.drawImage;
  let frame=0;
  c.drawImage=function(...args){if(frame>=661&&frame<=668)variants.add(args.slice(1,5).join());return orig.apply(this,args);};
  for(frame=631;frame<=694;frame++){
   c.clearRect(0,0,1000,600);if(!pack.draw(c,frame,500,470,1))throw Error("source frame "+frame);
   (c.getImageData(0,0,1000,600).data.some((v,i)=>i%4===3&&v>0)?draws:empty).push(frame);
   const a=pack.attackArea(frame,500,470,1),z=pack.attackArea(frame,500,470,-1);
   if(a)hits.push([frame,a,z]);
  }
  const face=pack.face("bisha1"),audio=[660,662].map(f=>pack.sound(f));
  const out={draws,empty,hits,variants:variants.size,face:[face.width,face.height],audio:audio.map(a=>[a.length,a.sampleRate,a.numberOfChannels]),forged:M.isOriginalIkkakuUpperBisha({...pack})};
  pack.dispose();return out;
 });
 assert.deepEqual(r.draws,Array.from({length:64},(_,i)=>631+i).filter(f=>![691,692].includes(f)));
 assert.deepEqual(r.hits.map(x=>x[0]),[661,662,663,664,665,666,667,668]);
 for(const [,a,z] of r.hits){assert(a.width>0&&a.height>0&&Math.abs(a.x+z.x+a.width-1000)<1e-6);assert([a.y-z.y,a.width-z.width,a.height-z.height].every(d=>Math.abs(d)<1e-8));}
 assert.deepEqual(r.empty,[691,692]);assert(r.variants>=8);
 assert.deepEqual(r.face,[169,120]);assert.deepEqual(r.audio,[[23545,22050,1],[28047,22050,1]]);assert.equal(r.forged,false);
 for(const part of ["manifest.json","actor.png","bsface1.png","sound-296.wav","sound-307.wav"]){
  await p.route("**/stock-ikkaku-upper-bisha/"+part,x=>x.abort());
  assert(await p.evaluate(async()=>(await(await import(location.href)).loadOriginalIkkakuUpperBisha())===null));
  await p.unroute("**/stock-ikkaku-upper-bisha/"+part);
 }
 console.log(JSON.stringify({frames:r.draws.length,hits:r.hits.map(x=>x[0]),empty:r.empty,variants:r.variants,face:r.face,audio:r.audio,missing:5}));
}finally{await b.close();}
