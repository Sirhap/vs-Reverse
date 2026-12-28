import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_SI_BAD??"";
 if(bad==="tamper")await p.route("**/naruto-four-tail-si/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-si.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-si.mjs"),ctl=new AbortController();if(abort)ctl.abort();const pack=await m.loadOriginalNarutoFourTailSI({signal:ctl.signal});if(!pack)return null;
  const ctx=new OffscreenCanvas(1800,900).getContext("2d",{willReadFrequently:true}),counts={},maxInk={},bodies=[],hits=[],hidden=[];
  for(const d of [1,-1]){
   const variants=new Set();let peak=0;
   for(let n=785;n<=900;n++){ctx.clearRect(0,0,1800,900);if(!pack.draw(ctx,n,900,650,d))throw Error("draw");const a=ctx.getImageData(0,0,1800,900).data;let hash=0,pixels=0;for(let i=0;i<a.length;i+=32)if(a[i+3]){pixels++;hash=(Math.imul(hash,31)+a[i]+a[i+1]*3+a[i+2]*7+i)>>>0;}if(!pixels)throw Error("empty art");variants.add(hash);peak=Math.max(peak,pixels);}
   counts[d]=variants.size;maxInk[d]=peak;
  }
  for(let n=785;n<=900;n++){const v=pack.frame(n);if(v.body)bodies.push(n);if(v.hit)hits.push([n,v.hit.vo,v.hit.rect]);if(v.hiddenChild)hidden.push(n);}
  const cues=[857,874].map(n=>pack.sounds(n).map(i=>[i.length,i.sampleRate,i.numberOfChannels])),face=[pack.face.width,pack.face.height],own=m.isOriginalNarutoFourTailSI(pack)&&!m.isOriginalNarutoFourTailSI({...pack}),deny=!pack.frame(784)&&!pack.frame(901);pack.dispose();return {counts,maxInk,bodies,hits,hidden,cues,face,own,deny,dead:!pack.frame(785)};
 },bad==="abort");
 if(bad)assert.equal(r,null);else{
  assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.face,[170,121]);assert(r.counts[1]>40&&r.counts[-1]>40&&r.maxInk[1]>5000&&r.maxInk[-1]>5000);
  assert.deepEqual(r.bodies,[785,786,...Array.from({length:45},(_,i)=>856+i)]);assert.deepEqual(r.hidden,Array.from({length:11},(_,i)=>886+i));
  assert.deepEqual(r.hits.map(v=>v[0]),[860,862,864,866,868,870,872,878,879,880,881]);assert(r.hits.every(([,v,a])=>v.hitType===5&&a.width>0&&a.height>0&&(v.id==="cbs2"?v.power===100&&v.hurtType===0:v.power===300&&v.hurtType===1&&v.hity===-20)));
  assert.deepEqual(r.cues,[[[12691,22050,1]],[[11520,11025,1]]]);
 }console.log(JSON.stringify({bad,result:r}));
}finally{await b.close();}
