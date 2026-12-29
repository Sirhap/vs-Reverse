import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),s=await m.loadOriginalUryuuBisha("super");
  if(!m.isOriginalUryuuBisha(s,"super")||m.isOriginalUryuuBisha({...s},"super")||m.isOriginalUryuuBisha(s,"ground"))throw Error("source identity");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage,rotated=[],markers=[],faces=[],cues=[],audio=new OfflineAudioContext(2,10000,22050);
  let draws=0;ctx.drawImage=function(...args){draws++;if(Math.abs(this.getTransform().b)>.1)rotated.push(draws);return draw.apply(this,args);};
  for(let f=697;f<945;f++){
   const r=s.row(f);if(!r||!s.draw(ctx,f,400,400,1,(f-697)%6)||!s.draw(ctx,f,400,400,-1,(f-697)%6))throw Error("frame "+f);
   const name=s.attackLabel(f),l=s.attackArea(f,400,400,1),rev=s.attackArea(f,400,400,-1);
   if(name){if(!l||!rev||l.width<=0||l.height<=0||Math.abs(l.x+rev.x+l.width-800)>1e-6)throw Error("mirrored marker");markers.push([f,name]);}
   else if(l||rev)throw Error("invented marker");
   const buf=s.sound(f);if(buf){cues.push([f,buf.sampleRate,buf.numberOfChannels,buf.length]);const src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start();}
  }
  for(const name of ["first","second"]){const face=s.face(name);ctx.drawImage(face,0,0);const pixels=ctx.getImageData(0,0,face.width,face.height).data;let h=0;for(const n of pixels)h=(Math.imul(h,31)+n)>>>0;faces.push([face.width,face.height,h]);}
  const pcm=(await audio.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.01);s.dispose();return {draws,rotations:rotated.length,markers,faces,cues,pcm,stale:!s.row(697)&&!m.isOriginalUryuuBisha(s,"super")};
 });
 assert(proof.draws>=496&&proof.rotations>=70&&proof.stale&&proof.pcm);
 assert.deepEqual(proof.markers,[...[770,771].map(n=>[n,"cbs1"]),...Array.from({length:21},(_,i)=>[861+i,"cbs2"]),...[885,886,887].map(n=>[n,"cbs"])]);
 assert.deepEqual(proof.cues,[[703,22050,1,40219],[729,22050,1,14576],[753,11025,1,9792],[768,22050,1,18897],[786,11025,1,9792],[818,22050,1,32810],[861,22050,1,70798]]);
 assert(proof.faces.every(([w,h])=>w===169&&h===120)&&proof.faces[0][2]!==proof.faces[1][2]);
 for(const file of ["stock-uryuu-super-bisha/actor.png","stock-uryuu-super-bisha/super-face.png","stock-uryuu-air-bisha/bisha-face.png","stock-uryuu-super-bisha/sound-314.wav"]){
  const route="**/assets/"+file;let blocked=0;await p.route(route,r=>{blocked++;return r.abort();});
  assert.equal(await p.evaluate(async()=>await (await import("./original-stock-uryuu.mjs")).loadOriginalUryuuBisha("super")===null),true);assert(blocked>0);await p.unroute(route);
 }
 console.log(JSON.stringify({...proof,refused:4}));
}finally{await browser.close();}
