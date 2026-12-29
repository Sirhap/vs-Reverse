import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-didala.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-didala.mjs"),pack=await m.loadOriginalDidalaDirectionJ();if(!m.isOriginalDidalaDirectionJ(pack)||m.isOriginalDidalaChain(pack))throw Error("signed direction poses");
  let paint=0,red=0;const markers=[],q=new OffscreenCanvas(800,400).getContext("2d");
  for(const f of [...Array.from({length:31},(_,i)=>215+i),...Array.from({length:20},(_,i)=>250+i),...Array.from({length:19},(_,i)=>271+i)])for(const dir of [-1,1]){
   q.clearRect(0,0,800,400);if(!pack.draw(q,f,400,240,dir)||!pack.bodyArea(f,0,0,dir))throw Error("missing "+f);const data=q.getImageData(0,0,800,400).data;
   if(!data.some((v,i)=>i%4===3&&v))throw Error("empty "+f);paint++;
   if([271,272,273,274,275].includes(f))for(let i=0;i<data.length;i+=4)if(data[i]===255&&data[i+1]<200&&data[i+2]<80&&data[i+3]>0)red++;
   const hit=pack.attackArea(f,0,0,dir);if(hit)markers.push([f,dir,hit]);
  }
  const voices=[];for(const f of [216,219,252,253,272]){
   const src=pack.sound(f),ac=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=ac.createBufferSource();n.buffer=src;n.connect(ac.destination);n.start();const b=await ac.startRendering();voices.push([f,b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(v=>Math.abs(v)>.005)]);
   if(f===219){const l=b.getChannelData(0),r=b.getChannelData(1),i=l.findIndex(v=>Math.abs(v)>.02);if(i<0||Math.abs(r[i]/l[i]-16236/15941)>.0001)throw Error("source stereo envelope");}
  }
  pack.dispose();return {paint,red,markers,voices,disposed:!m.isOriginalDidalaDirectionJ(pack)};
 });
 assert.equal(r.paint,140);assert(r.red>0&&r.disposed);assert.deepEqual([...new Set(r.markers.map(a=>a[0]))],[219,220,221,253,254,255,271,272,273]);
 for(let i=0;i<r.markers.length;i+=2){const a=r.markers[i][2],b=r.markers[i+1][2];assert(Math.abs(a.x+b.x+b.width)<1e-8&&a.y===b.y&&a.width===b.width&&a.height===b.height);}
 assert.deepEqual(r.voices,[[216,11025,1,6234,true],[219,11025,2,9216,true],[252,11025,1,4156,true],[253,11025,1,4130,true],[272,44100,1,8064,true]]);
 for(const key of ["stock-didala-direction-j/actor.png","stock-didala-direction-j/sound-130.wav","stock-didala-chain/sound-100.wav"]){const glob="**/assets/"+key;await p.route(glob,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-didala.mjs")).loadOriginalDidalaDirectionJ())));await p.unroute(glob);}
 console.log(JSON.stringify({paint:r.paint,red:r.red,markers:r.markers.length,voices:r.voices,blocked:3}));
}finally{await browser.close();}
