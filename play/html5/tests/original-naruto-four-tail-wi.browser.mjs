import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_WI_BAD??"";
 if(bad==="tamper")await p.route("**/naruto-four-tail-wi/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-wi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-wi.mjs"),ctl=new AbortController();if(abort)ctl.abort();const pack=await m.loadOriginalNarutoFourTailWI({signal:ctl.signal});if(!pack)return null;
  const canvas=new OffscreenCanvas(1000,700),ctx=canvas.getContext("2d",{willReadFrequently:true}),counts={},hits=[],bodies=[];
  for(const d of [1,-1]){
   const colors=new Set();for(let n=719;n<772;n++){ctx.clearRect(0,0,1000,700);if(!pack.draw(ctx,n,500,430,d))throw Error("draw");const data=ctx.getImageData(0,0,1000,700).data;let pixels=0,hash=0;
    for(let i=0;i<data.length;i+=4)if(data[i+3]){pixels++;hash=(Math.imul(hash,31)+data[i]+data[i+1]*3+data[i+2]*7+i)>>>0;}if(!pixels)throw Error("empty artwork");colors.add(hash);}
   counts[d]=colors.size;
  }
  for(let n=719;n<772;n++){const data=pack.frame(n);if(data.body)bodies.push(n);if(data.hit)hits.push([n,data.hit.vo,data.hit.rect]);}
  const cues=[719,742].map(n=>pack.sounds(n).map(i=>[i.length,i.sampleRate,i.numberOfChannels]));
  const face=[pack.face.width,pack.face.height],own=m.isOriginalNarutoFourTailWI(pack)&&!m.isOriginalNarutoFourTailWI({...pack}),deny=!pack.frame(718)&&!pack.frame(772);pack.dispose();return {counts,hits,bodies,cues,face,own,deny,dead:!pack.frame(719)};
 },bad==="abort");
 if(bad)assert.equal(r,null);
 else{
  assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.face,[170,121]);assert(r.counts[1]>19&&r.counts[-1]>19);assert.deepEqual(r.bodies,[719,...Array.from({length:29},(_,i)=>743+i)]);
  assert.deepEqual(r.hits.map(v=>v[0]),[747,748,749,750,751,752,753,758,759]);assert(r.hits.every(([,v,a])=>v.power===350&&v.hitType===3&&v.hity===-15&&a.width>0&&a.height>0));assert.deepEqual(r.cues,[[[12691,22050,1]],[[9216,11025,2]]]);
 }
 console.log(JSON.stringify({bad,result:r}));
}finally{await b.close();}
