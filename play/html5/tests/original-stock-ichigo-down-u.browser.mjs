// Raw bitmap and JPEG3 binary-alpha source fields exercised through Canvas and native WebAudio decode.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]}),missing=process.env.BVN_SOURCE_MISSING;
try{
 const p=await browser.newPage();if(missing)await p.route(`**/stock-ichigo-down-u/${missing}`,r=>r.abort());
 await p.goto(new URL("./",url).href,{waitUntil:"domcontentloaded"});
 const proof=await p.evaluate(async()=>{
  const {loadOriginalIchigoDownU,isOriginalIchigoDownU}=await import("./core/original-stock-ichigo-down-u.mjs"),pack=await loadOriginalIchigoDownU();if(!pack)return null;
  const c=document.createElement("canvas");c.width=500;c.height=400;const ctx=c.getContext("2d"),draw=ctx.drawImage.bind(ctx),draws=[];
  ctx.drawImage=(img,...a)=>{const m=ctx.getTransform();draws.push([img.width,img.height,m.a,m.d,m.e,m.f]);return draw(img,...a);};
  const frames=[];for(const f of [305,306,308,318,319,320,321,323,326,327,340,341]){
   ctx.clearRect(0,0,500,400);const n=draws.length,ok=pack.draw(ctx,{frame:f,x:250,y:320,facing:1});
   const image=ctx.getImageData(0,0,500,400).data;let opaque=0;for(let i=3;i<image.length;i+=4)if(image[i])opaque++;frames.push([f,ok,opaque,draws.slice(n)]);
  }
  const b=pack.audio,audio=[b.sampleRate,b.numberOfChannels,b.length,Array.from(b.getChannelData(0)).some(x=>x!==0)];const signed=isOriginalIchigoDownU(pack);pack.dispose();return {frames,audio,signed,revoked:!isOriginalIchigoDownU(pack)};
 });
 if(missing){assert.equal(proof,null);console.log("stock Ichigo S+U source refused",missing);}
 else{
  assert(proof.signed&&proof.revoked);assert.deepEqual(proof.audio,[22050,1,8261,true]);
  for(const [f,ok,pixels,layers] of proof.frames){assert.equal(ok,f>=306&&f<=340);assert.equal(pixels>0,ok);assert.equal(layers.length,ok?(f>=308&&f<=326?2:1):0);
   if(layers.length===2){const [,,sx,sy]=layers[1];assert.deepEqual([sx,sy],f<=320?[45119/65536,45119/65536]:[32007/65536,45119/65536]);}}
  console.log(JSON.stringify({frames:proof.frames.map(([f,ok,px,l])=>[f,ok,px,l.length]),audio:proof.audio,signed:proof.signed,revoked:proof.revoked}));
 }
}finally{await browser.close();}
