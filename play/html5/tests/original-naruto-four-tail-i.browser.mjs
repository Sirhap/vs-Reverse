import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_I_BAD??"";
 if(bad==="tamper")await p.route("**/naruto-four-tail-i/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-i.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-i.mjs"),ctl=new AbortController();if(abort)ctl.abort();const pack=await m.loadOriginalNarutoFourTailI({signal:ctl.signal});if(!pack)return null;
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),counts={},bulletCounts={},red={},bodies=[],spawn=[];
  for(const d of [1,-1]){
   const variants=new Set(),bullets=new Set();let tint=0;
   const paint=(n,bullet)=>{ctx.clearRect(0,0,800,600);const ok=bullet?pack.drawBullet(ctx,n,400,300,d):pack.draw(ctx,n,400,300,d);if(!ok)throw Error("draw");const a=ctx.getImageData(0,0,800,600).data;let hash=0,pixels=0;
    for(let i=0;i<a.length;i+=4)if(a[i+3]){pixels++;hash=(Math.imul(hash,31)+a[i]+a[i+1]*3+a[i+2]*7+i)>>>0;if(bullet&&n>=31&&a[i]>a[i+1]*2&&a[i]>=180)tint++;}if(!pixels)throw Error("empty art");return hash;};
   for(let n=601;n<=663;n++)variants.add(paint(n,false));for(let n=1;n<=34;n++)bullets.add(paint(n,true));counts[d]=variants.size;bulletCounts[d]=bullets.size;red[d]=tint;
  }
  for(let n=601;n<664;n++){const v=pack.frame(n);if(v.body)bodies.push(n);if(v.spawn)spawn.push([n,v.spawn]);}
  const cues=[631,637,643].map(n=>pack.sounds(n).map(v=>[v.length,v.sampleRate,v.numberOfChannels])),area=[pack.bulletArea(400,300,1),pack.bulletArea(400,300,-1)],face=[pack.face.width,pack.face.height],hitVO=pack.hits,own=m.isOriginalNarutoFourTailI(pack)&&!m.isOriginalNarutoFourTailI({...pack}),deny=!pack.frame(600)&&!pack.frame(664)&&!pack.drawBullet(ctx,35,400,300,1);pack.dispose();return {counts,bulletCounts,red,spawn,bodies,cues,face,area,hitVO,own,deny,dead:!pack.frame(601)};
 },bad==="abort");
 if(bad)assert.equal(r,null);else{
  assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.face,[169,120]);assert(r.counts[1]>15&&r.counts[-1]>15&&r.bulletCounts[1]>25&&r.bulletCounts[-1]>25&&r.red[1]>500&&r.red[-1]>500);assert.deepEqual(r.bodies,[601,602,...Array.from({length:33},(_,i)=>631+i)]);
  assert.deepEqual(r.spawn.map(([n,s])=>[n,s.symbol,s.id,s.rawX,s.outerX]),[[631,1644,"bs",-30,-.75],[637,1644,"bs",-30,-.75],[643,1644,"bs1",-30,-.75]]);
  assert.deepEqual(r.cues,[[[12691,22050,1]],[[12691,22050,1]],[[12691,22050,1]]]);assert.equal(r.hitVO.bs.power,60);assert.equal(r.hitVO.bs1.power,230);
  assert(Math.abs(r.area[0].left+r.area[1].right-800)<1e-8&&Math.abs(r.area[0].right+r.area[1].left-800)<1e-8&&r.area[0].right-r.area[0].left>188);
 }console.log(JSON.stringify({bad,result:r}));
}finally{await b.close();}
