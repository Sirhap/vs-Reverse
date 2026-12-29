import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),url=new URL(process.env.BVN_PREVIEW_URL);
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),s=await R.loadOriginalIchigoNeixuThrows(),c=new OffscreenCanvas(480,360).getContext("2d");
  if(!R.isOriginalIchigoNeixuThrows(s))throw Error("missing original #729 throws");
  const ink=[],active=[];
  for(const f of [...Array.from({length:22},(_,i)=>623+i),...Array.from({length:26},(_,i)=>649+i)]){
   const left=s.attackArea(f,240,260,-1),right=s.attackArea(f,240,260,1);
   if(left){if(Math.abs(right.x+right.width/2+left.x+left.width/2-480)>1e-9)throw Error("source mirror");active.push(f);}
   for(const facing of [-1,1]){c.clearRect(0,0,480,360);if(!s.draw(c,f,240,260,facing)||!s.bodyArea(f,240,260,facing))throw Error("source frame");const x=c.getImageData(0,0,480,360).data;let n=0;for(let i=3;i<x.length;i+=4)if(x[i])n++;ink.push(n);}
  }
  const pcm=[629,658].map(f=>{const a=s.sound(f);return[a.sampleRate,a.length,a.numberOfChannels];});s.dispose();
  return{draws:ink.length,min:Math.min(...ink),active,pcm,retired:!R.isOriginalIchigoNeixuThrows(s)};
 });console.log(JSON.stringify(r));assert(r.retired&&r.draws===96&&r.min>0);assert.deepEqual(r.pcm,[[22050,8261,1],[11025,8440,1]]);assert.deepEqual(r.active,[624,625,631,632,633,650,651,659,660,661]);
 for(const f of ["stock-ichigo-neixu-throws/manifest.json","stock-ichigo-neixu-throws/actor.png","stock-ichigo-neixu-throws/sound-311-in800.wav","stock-ichigo-neixu-motion/sound-130.wav"]){
  const q="**/assets/"+f;await p.route(q,r=>r.abort());assert(await p.evaluate(async()=>await(await import("./original-stock-ichigo-neixu.mjs")).loadOriginalIchigoNeixuThrows()===null),f);await p.unroute(q);
 }
 console.log(JSON.stringify({missing:4}));
}finally{await b.close();}
