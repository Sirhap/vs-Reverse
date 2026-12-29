import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),s=await R.loadOriginalIchigoNeixuAir();
  if(!R.isOriginalIchigoNeixuAir(s))throw Error("inner hollow air pack");
  const c=new OffscreenCanvas(600,480).getContext("2d"),counts=[],check=[],attack=[];
  for(const facing of [-1,1])for(const f of [...Array.from({length:26},(_,i)=>80+i),...Array.from({length:17},(_,i)=>114+i)]){
   c.clearRect(0,0,600,480);if(!s.draw(c,f,300,300,facing)||!s.bodyArea(f,300,300,facing))throw Error("missing air frame "+f);
   const pix=c.getImageData(0,0,600,480).data;let ink=0;for(let i=3;i<pix.length;i+=4)ink+=Number(pix[i]>0);counts.push(ink);
   if(s.checkArea(f,300,300,facing))check.push(f);if(s.attackArea(f,300,300,facing))attack.push(f);
  }
  const formats=f=>s.sounds(f).map(v=>[v.sampleRate,v.numberOfChannels,v.length]);
  const v={draws:counts.length,min:Math.min(...counts),check,attack,spawn:s.airShotPlacement(),dual:formats(90),swing:formats(119)};
  s.dispose();if(R.isOriginalIchigoNeixuAir(s)||s.airShotPlacement())throw Error("stale air package");return v;
 });console.log(JSON.stringify(r));assert.equal(r.draws,86);assert(r.min>0);
 assert.deepEqual(r.check,[82,83,84,85,86,87,88,89,82,83,84,85,86,87,88,89]);assert.deepEqual(r.attack,[92,93,94,92,93,94]);
 assert.deepEqual(r.spawn,[46340,46339,-46339,46340,528,-1164]);assert.deepEqual(r.dual,[[11025,1,8515],[22050,1,8261]]);assert.deepEqual(r.swing,[[22050,1,11291]]);
 for(const f of ["stock-ichigo-neixu-air/manifest.json","stock-ichigo-neixu-air/actor.png","stock-ichigo-neixu-air/sound-311-in500.wav","stock-ichigo-neixu-motion/sound-130.wav","stock-ichigo-neixu-ground-projectiles/sound-93-in2800.wav"]){
  const path="**/assets/"+f;await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-ichigo-neixu.mjs")).loadOriginalIchigoNeixuAir())),f);await p.unroute(path);
 }
 console.log(JSON.stringify({missing:5}));
}finally{await b.close();}
