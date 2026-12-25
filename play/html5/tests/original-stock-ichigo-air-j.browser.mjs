import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]}),missing=process.env.BVN_SOURCE_MISSING;
try{
 const p=await browser.newPage();if(missing)await p.route(`**/${missing}`,r=>r.abort());
 await p.goto(new URL("./",url).href,{waitUntil:"domcontentloaded"});const proof=await p.evaluate(async()=>{
  const {loadOriginalIchigoAirJ,isOriginalIchigoAirJ}=await import("./core/original-stock-ichigo-air-j.mjs"),pack=await loadOriginalIchigoAirJ();if(!pack)return null;
  const c=document.createElement('canvas');c.width=400;c.height=340;const ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx);const draws=[];ctx.drawImage=(img,...a)=>{draws.push([img.width,img.height,a[1],a[4],a[5]]);return draw(img,...a);};
  const frames=[];for(const f of [86,87,89,91,92,94,97,98,99])for(const face of [1,-1]){
   ctx.clearRect(0,0,400,340);const ok=pack.draw(ctx,{frame:f,x:200,y:220,facing:face}),p=ctx.getImageData(0,0,400,340).data;
   let opaque=0,sum=0;for(let i=3;i<p.length;i+=4)if(p[i]){opaque++;sum+=((i-3)/4)%400;}
   frames.push([f,face,ok,opaque,opaque?sum/opaque:0]);
  }
  const audio=[pack.audio.sampleRate,pack.audio.numberOfChannels,pack.audio.length,Array.from(pack.audio.getChannelData(0)).some(x=>x!==0)],marker=pack.marker,signed=isOriginalIchigoAirJ(pack);pack.dispose();return {frames,draws,audio,marker,signed,revoked:!isOriginalIchigoAirJ(pack)};
 });
 if(missing){assert.equal(proof,null);console.log("stock Ichigo air J source refused",missing);}
 else{assert(proof.signed&&proof.revoked);assert.deepEqual(proof.marker,[48976,0,0,80168,1,-319]);assert.deepEqual(proof.audio,[44100,1,2778,true]);
  for(const [f,face,ok,px,mean] of proof.frames){assert.equal(ok,f>=87&&f<=98);assert.equal(px>0,ok);}
  for(let i=0;i<proof.frames.length;i+=2){const [a,b]=proof.frames.slice(i,i+2);if(a[2]){assert(Math.abs(a[3]-b[3])<12);assert(Math.abs(a[4]+b[4]-399)<.2);}}
  assert(proof.draws.some(d=>d[1]===787&&d[2]===263));console.log(JSON.stringify(proof));}
}finally{await browser.close();}
