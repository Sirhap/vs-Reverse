// #640 ordinary F479 air I; signed raw actor, native cut-in, detached #416.
// No training admission or damage claims from this isolated source check.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[];
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-byakuya.mjs"),[pack,air]=await Promise.all([m.loadOriginalByakuyaAirBisha(),m.loadOriginalByakuyaAir()]);
  if(!m.isOriginalByakuyaAirBisha(pack)||m.isOriginalByakuyaAirBisha(air)||m.isOriginalByakuyaAirBisha({...pack}))throw Error("signed normal form");
  const canvas=new OffscreenCanvas(800,600),ctx=canvas.getContext("2d",{willReadFrequently:true}),visible=()=>ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v),clear=()=>ctx.clearRect(0,0,800,600);
  const roots=[],body=[],mounts=[],children=[],markers=[],pcm=[];
  for(const dir of [-1,1])for(let f=479;f<=563;f++){
   clear();if(!pack.draw(ctx,f,400,300,dir)||!visible()||pack.attackArea(f,400,300,dir))throw Error("actor "+f);
   roots.push([dir,f]);const r=pack.bodyArea(f,400,300,dir);if(r)body.push([dir,f,r]);const mark=pack.mount(f);if(mark&&dir===1)mounts.push([f,mark.symbol,...mark.matrix]);
  }
  for(const dir of [-1,1])for(let f=1;f<=40;f++){
   clear();const ok=pack.drawChildLocal(ctx,416,f,400,300,dir);if(ok!==(f!==40)||visible()!==ok)throw Error("child "+f);
   if(ok)children.push([dir,f]);const label=pack.childLabel(416,f),area=pack.childArea(416,f,400,300,dir);if(!!label!==!!area)throw Error("label geometry");if(area)markers.push([dir,f,label,area]);
  }
  clear();const face=pack.face("bisha");if(!face||face.width!==169||face.height!==120)throw Error("native bsface1");
  ctx.drawImage(face,0,0);if(!visible())throw Error("face pixels");
  let faceAlpha=ctx.getImageData(0,0,169,120).data.filter((v,i)=>i%4===3&&v===255).length;
  for(const f of [480,510,521]){
   const sound=pack.sound(f),segment=pack.soundSegment(f);
   const q=new OfflineAudioContext(sound.numberOfChannels,Math.ceil((segment?.duration??sound.duration)*sound.sampleRate),sound.sampleRate),n=q.createBufferSource();n.buffer=sound;n.connect(q.destination);
   if(segment)n.start(0,segment.offset,segment.duration);else n.start();
   const raw=(await q.startRendering()).getChannelData(0);if(!raw.some(v=>Math.abs(v)>.015))throw Error("silent original");
   if(f===510){const old=air.sound(110).getChannelData(0);if(raw.length!==old.length||!raw.every((v,i)=>v===old[i]))throw Error("shared #105 mismatch");}
   pcm.push([f,sound.length,sound.sampleRate,sound.numberOfChannels,segment?.offset??0,raw.length]);
  }
  for(const f of [478,564])if(pack.draw(ctx,f,0,0,1)||pack.bodyArea(f,0,0,1)||pack.mount(f)||pack.sound(f))throw Error("outside air-I source");
  if(pack.drawChildLocal(ctx,63,1,0,0,1)||pack.drawChildLocal(ctx,416,41,0,0,1)||pack.childArea(104,9,0,0,1))throw Error("cross child");
  pack.dispose();air.dispose();if(m.isOriginalByakuyaAirBisha(pack)||pack.face("bisha")||pack.sound(521)||pack.soundSegment(521)||pack.drawChildLocal(ctx,416,9,0,0,1))throw Error("retired");
  return {roots:roots.length,body,mounts,children:children.length,markers,faceAlpha,pcm};
 });
 assert.equal(r.roots,170);assert.equal(r.children,78);
 assert.deepEqual(r.mounts,[521,522,523,524].map(f=>[f,416,65536,0,0,65536,966,-43]));
 assert.equal(r.body.length,76);for(const [dir,f,q] of r.body){assert(f===479||f>=527&&f<=563);const w=1319/20*22499/65536,h=810/20*87043/65536,x=400+dir*(-285/20+(dir<0?w:0)),y=300-1112/20;assert(Math.abs(q.x-x)<1e-6&&Math.abs(q.y-y)<1e-6&&Math.abs(q.width-w)<1e-6&&Math.abs(q.height-h)<1e-6);}
 assert.equal(r.markers.length,54);for(const [dir,f,id,q] of r.markers){assert(7<=f&&f<=33);assert.equal(id,f<=29?"bsatm":"bs1atm");
  const w=1319/20*176648/65536,h=810/20*224116/65536,x=400+dir*(-1876/20+(dir<0?w:0)),y=300-2025/20;
  assert(Math.abs(q.x-x)<1e-6&&Math.abs(q.y-y)<1e-6&&Math.abs(q.width-w)<1e-6&&Math.abs(q.height-h)<1e-6);}
 assert(r.faceAlpha>3000);assert.deepEqual(r.pcm,[[480,25837,22050,1,0,25837],[510,22148,22050,1,0,22148],[521,27703,22050,1,153/44100,27627]]);
 const cold=["air-bisha/manifest.json","air-bisha/actor.png","air-bisha/bisha-face.png","air-bisha/sound-355.wav","air-bisha/sound-417.wav","air/sound-105.wav"];
 for(const file of cold){const pat="**/stock-byakuya-"+file;let n=0;await p.route(pat,r=>{n++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaAirBisha())));assert(n>0);await p.unroute(pat);}
 assert.deepEqual(external,[]);
 console.log(JSON.stringify({actor:r.roots,body:r.body.length,children:r.children,markers:r.markers.length,mounts:r.mounts.length,faceAlpha:r.faceAlpha,pcm:r.pcm,cold:cold.length}));
}finally{await b.close();}
