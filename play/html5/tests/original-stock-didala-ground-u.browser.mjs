import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-didala.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-didala.mjs"),pack=await m.loadOriginalDidalaGroundU();if(!m.isOriginalDidalaGroundU(pack)||m.isOriginalDidalaDirectionJ(pack))throw Error("source ownership");
  const q=new OffscreenCanvas(800,400).getContext("2d"),markers=[],seeds=[],voices=[];let actors=0,shots=0;
  for(const f of [...Array.from({length:25},(_,i)=>301+i),...Array.from({length:45},(_,i)=>334+i),...Array.from({length:24},(_,i)=>380+i)])for(const dir of [-1,1]){
   q.clearRect(0,0,800,400);if(!pack.draw(q,f,400,240,dir)||!pack.bodyArea(f,0,0,dir))throw Error("missing "+f);
   const alpha=q.getImageData(0,0,800,400).data;if(!alpha.some((v,i)=>i%4===3&&v))throw Error("empty "+f);actors++;
   const hit=pack.attackArea(f,0,0,dir);if(hit)markers.push([f,dir,hit]);
  }
  for(const symbol of [198,268])for(const dir of [-1,1]){
   const seed=pack.shotSeed(symbol,500,570,dir);if(!seed||!Object.isFrozen(seed.bounds))throw Error("shot source");seeds.push([symbol,dir,seed]);
   for(let f=1;f<16;f++){q.clearRect(0,0,800,400);if(!pack.drawShot(q,symbol,f,400,240,dir))throw Error("shot frame "+symbol+"/"+f);
    const alpha=q.getImageData(0,0,800,400).data;if(!alpha.some((v,i)=>i%4===3&&v))throw Error("empty shot "+symbol+"/"+f);shots++;}
  }
  for(const f of [302,304,339,343,355,381,382,1005]){
   const src=pack.sound(f),ac=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=ac.createBufferSource();n.buffer=src;n.connect(ac.destination);n.start();const b=await ac.startRendering();voices.push([f,b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(v=>Math.abs(v)>.005)]);
  }
  const full=pack.sound(1005).getChannelData(0).slice(1550),tail=pack.sound(355).getChannelData(0);if(full.length!==tail.length||!full.every((v,i)=>v===tail[i]))throw Error("original F355 InPoint");
  pack.dispose();return {actors,shots,markers,seeds,voices,disposed:!m.isOriginalDidalaGroundU(pack)&&!pack.shotSeed(198,500,570,1)};
 });
 assert.equal(r.actors,188);assert.equal(r.shots,60);assert(r.disposed);
 assert.deepEqual([...new Set(r.markers.map(a=>a[0]))],Array.from({length:17},(_,i)=>343+i));
 for(let i=0;i<r.markers.length;i+=2){const a=r.markers[i][2],b=r.markers[i+1][2];assert(Math.abs(a.x+b.x+b.width)<1e-8&&a.y===b.y&&a.width===b.width&&a.height===b.height);}
 assert.deepEqual(r.seeds.map(a=>[a[0],a[1],+a[2].x.toFixed(2),+a[2].y.toFixed(2)]),[[198,-1,453.9,535.9],[198,1,544.8,535.9],[268,-1,468.6,470.4],[268,1,530.1,470.4]]);
 assert.deepEqual(r.voices,[[302,11025,1,4156,true],[304,11025,1,6345,true],[339,11025,1,5620,true],[343,11025,1,4130,true],[355,11025,1,9970,true],[381,11025,1,4156,true],[382,11025,1,7933,true],[1005,11025,1,11520,true]]);
 for(const key of ["stock-didala-ground-u/actor.png","stock-didala-ground-u/sound-62.wav","stock-didala-chain/sound-100.wav"]){const glob="**/assets/"+key;await p.route(glob,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-didala.mjs")).loadOriginalDidalaGroundU())));await p.unroute(glob);}
 console.log(JSON.stringify({actors:r.actors,shots:r.shots,markers:r.markers.length,seeds:r.seeds,voices:r.voices,blocked:3}));
}finally{await browser.close();}
