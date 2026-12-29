import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_SI_BAD??"";
 if(bad==="tamper")await p.route("**/naruto-one-tail-si/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-one-tail-si.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-one-tail-si.mjs"),ctl=new AbortController();if(abort)ctl.abort();const pack=await m.loadOriginalNarutoOneTailSI({signal:ctl.signal});if(!pack)return null;
  const ctx=new OffscreenCanvas(1800,900).getContext("2d",{willReadFrequently:true}),counts={},maxInk={},bodies=[],hits=[],hidden=[];
  for(const d of [1,-1]){
   const variants=new Set();let peak=0;
   for(let n=656;n<=760;n++){ctx.clearRect(0,0,1800,900);if(!pack.draw(ctx,n,900,650,d))throw Error("draw");const a=ctx.getImageData(0,0,1800,900).data;let hash=0,pixels=0;for(let i=0;i<a.length;i+=32)if(a[i+3]){pixels++;hash=(Math.imul(hash,31)+a[i]+a[i+1]*3+a[i+2]*7+i)>>>0;}if(!pixels)throw Error("empty art");variants.add(hash);peak=Math.max(peak,pixels);}
   counts[d]=variants.size;maxInk[d]=peak;
  }
  for(let n=656;n<=760;n++){const v=pack.frame(n);if(v.body)bodies.push(n);if(v.hit)hits.push([n,v.hit.vo,v.hit.rect]);if(v.hiddenChild)hidden.push(n);}
  const cues=[707,708,709].map(n=>pack.sounds(n).map(i=>[i.length,i.sampleRate,i.numberOfChannels])),face=[pack.face.width,pack.face.height],own=m.isOriginalNarutoOneTailSI(pack)&&!m.isOriginalNarutoOneTailSI({...pack}),deny=!pack.frame(655)&&!pack.frame(761);pack.dispose();return {counts,maxInk,bodies,hits,hidden,cues,face,own,deny,dead:!pack.frame(656)};
 },bad==="abort");
 if(bad)assert.equal(r,null);else{
  assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.face,[169,120]);assert(r.counts[1]>35&&r.counts[-1]>35&&r.maxInk[1]>700&&r.maxInk[-1]>700);
  assert.deepEqual(r.bodies,[656,657,...Array.from({length:54},(_,i)=>707+i)]);assert.deepEqual(r.hidden,Array.from({length:31},(_,i)=>730+i));
  assert.deepEqual(r.hits.map(v=>v[0]),Array.from({length:16},(_,i)=>711+i));assert(r.hits.every(([,v,a])=>v.id==="cbs"&&v.hitType===5&&a.width>0&&a.height>0&&v.power===500&&v.hurtType===1&&v.hitx===50&&!v.isBreakDef));
  assert(r.hits[5][2].width>r.hits[0][2].width*3&&r.hits[15][2].x>r.hits[0][2].x+600);
  assert.deepEqual(r.cues,[[],[[12691,22050,1]],[]]);
 }console.log(JSON.stringify({bad,result:r}));
}finally{await b.close();}
