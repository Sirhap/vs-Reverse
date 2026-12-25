// Source pack proof against real browser decoding/canvas; no battle state injected.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
const missing=process.env.BVN_SOURCE_MISSING;
try{
 const p=await browser.newPage();
 if(missing)await p.route(`**/stock-ichigo-down-j/${missing}`,r=>r.abort());
 await p.goto(new URL("./",url).href,{waitUntil:"domcontentloaded"});
 const proof=await p.evaluate(async()=>{
  const {loadOriginalIchigoDownJ,isOriginalIchigoDownJ}=await import("./core/original-stock-ichigo-down-j.mjs"),pack=await loadOriginalIchigoDownJ();
  if(!pack)return null;
  const c=document.createElement("canvas");c.width=420;c.height=320;const ctx=c.getContext("2d"),draw=ctx.drawImage.bind(ctx),draws=[];
  ctx.drawImage=(img,...a)=>{draws.push([img.width,img.height,a[1],Math.sign(ctx.getTransform().a)]);return draw(img,...a);};
  const frames=[];for(const f of [185,186,195,196,197,201,221,222,226,227]){
   ctx.clearRect(0,0,420,320);const n=draws.length,ok=pack.draw(ctx,{frame:f,x:200,y:200,facing:1});
   const pixels=ctx.getImageData(0,0,420,320).data;let opaque=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])opaque++;
   frames.push([f,ok,opaque,draws.slice(n).map(x=>x[3])]);
  }
  const audio=Object.fromEntries(Object.entries(pack.audio).map(([k,b])=>[k,[b.sampleRate,b.numberOfChannels,b.length,Array.from(b.getChannelData(0)).some(x=>x!==0)]]));
  const signed=isOriginalIchigoDownJ(pack);pack.dispose();return {frames,audio,signed,revoked:!isOriginalIchigoDownJ(pack)};
 });
 if(missing){assert.equal(proof,null);console.log("stock Ichigo S+J source refused",missing);}
 else{
  assert(proof.signed&&proof.revoked);assert.deepEqual(proof.audio,{84:[22050,1,12750,true],172:[11025,2,9216,true]});
  for(const [f,ok,pixels,dir] of proof.frames){assert.equal(ok,f>=186&&f<=226);assert.equal(pixels>0,ok);assert.deepEqual(dir,ok?(f>=196&&f<=221?[1,1,-1]:[1]):[]);}
  console.log(JSON.stringify(proof));
 }
}finally{await browser.close();}
