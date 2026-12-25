import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-rukia-team-intro.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const m=await import("./original-stock-rukia-team-intro.mjs");
  const packs=await Promise.all(["rukia","rukia_shijie"].map(id=>m.loadOriginalRukiaTeamIntro({id})));
  if(!packs.every(q=>m.isOriginalRukiaTeamIntro(q,q.id)))throw Error("Missing original team opening");
  const c=new OffscreenCanvas(600,600),g=c.getContext("2d"),draw=g.drawImage;let layers=0;
  g.drawImage=function(...args){layers++;return draw.apply(this,args);};
  const rows=[];
  for(const q of packs){
   const ds=[],counts=[];
   for(let frame=q.start;frame<q.idle;frame++){
    g.clearRect(0,0,c.width,c.height);layers=0;if(!q.draw(g,{frame,x:300,y:430,facing:frame%2?1:-1}))throw Error("Missing cell");
    const d=g.getImageData(0,0,c.width,c.height).data;let count=0;for(let i=3;i<d.length;i+=4)if(d[i])count++;
    ds.push([frame,layers]);counts.push(count);
   }
   const cues=q.cues(1037).map(v=>[v.soundId,v.buffer.length,v.buffer.sampleRate,v.offset,v.duration]);
   rows.push({id:q.id,actor:q.actor,start:q.start,idle:q.idle,ds,counts,cues,clone:m.isOriginalRukiaTeamIntro({...q},q.id),out:q.draw(g,{frame:q.idle,x:300,y:430,facing:1})});
   q.dispose();if(q.draw(g,{frame:q.start,x:300,y:430,facing:1})||m.isOriginalRukiaTeamIntro(q,q.id))throw Error("Residual original opening owner");
  }
  return rows;
 });
 assert.deepEqual(result.map(r=>[r.id,r.actor,r.start,r.idle]),[["rukia",499,936,997],["rukia_shijie",952,1035,1096]]);
 assert(result.every(r=>r.counts.every(n=>n>0)&&r.ds.length===61&&!r.clone&&!r.out));
 assert(result[0].ds.every(([,layers])=>layers===1));
 assert(result[1].ds.every(([frame,layers])=>layers===(frame<1051?2:1)));
 assert.deepEqual(result[0].cues,[]);
 assert.deepEqual(result[1].cues,[[330,107893,22050,32192/44100,(129271-32192)/44100],[651,13205,11025,0,null]]);
 for(const name of ["actor.png","sound-330.wav","sound-651.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-rukia-team-intro/"+name,r=>r.abort());
  await bad.goto(new URL("core/original-stock-rukia-team-intro.mjs",url).href);
  assert(await bad.evaluate(async()=>await(await import("./original-stock-rukia-team-intro.mjs")).loadOriginalRukiaTeamIntro({id:"rukia_shijie"})===null));await bad.close();
 }
 console.log(JSON.stringify(result.map(r=>({id:r.id,actor:r.actor,first:r.start,idle:r.idle,draws:r.ds.reduce((n,[,v])=>n+v,0),minPixels:Math.min(...r.counts),cues:r.cues,missing:3,disposed:true}))));
}finally{await browser.close();}
