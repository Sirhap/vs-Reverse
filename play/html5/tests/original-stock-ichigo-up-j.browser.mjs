// Source-specific browser decoding and real scaled-layer canvas proof.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]}),missing=process.env.BVN_SOURCE_MISSING;
try{
 const p=await browser.newPage();if(missing)await p.route(`**/stock-ichigo-up-j/${missing}`,r=>r.abort());
 await p.goto(new URL("./",url).href,{waitUntil:"domcontentloaded"});
 const proof=await p.evaluate(async()=>{
  const {loadOriginalIchigoUpJ,isOriginalIchigoUpJ}=await import("./core/original-stock-ichigo-up-j.mjs"),pack=await loadOriginalIchigoUpJ();if(!pack)return null;
  const c=document.createElement("canvas");c.width=420;c.height=400;const ctx=c.getContext("2d"),draw=ctx.drawImage.bind(ctx),draws=[];
  ctx.drawImage=(img,...a)=>{const m=ctx.getTransform();draws.push([img.width,img.height,m.a,m.d,m.e,m.f]);return draw(img,...a);};
  const frames=[];for(const f of [237,238,243,244,248,249,250,256,257,264,265]){
   ctx.clearRect(0,0,420,400);const n=draws.length,ok=pack.draw(ctx,{frame:f,x:210,y:340,facing:1});
   const pixels=ctx.getImageData(0,0,420,400).data;let opaque=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])opaque++;
   frames.push([f,ok,opaque,draws.slice(n)]);
  }
  const audio=Object.fromEntries(Object.entries(pack.audio).map(([k,b])=>[k,[b.sampleRate,b.numberOfChannels,b.length,Array.from(b.getChannelData(0)).some(x=>x!==0)]]));
  const signed=isOriginalIchigoUpJ(pack);pack.dispose();return {frames,audio,signed,revoked:!isOriginalIchigoUpJ(pack)};
 });
 if(missing){assert.equal(proof,null);console.log("stock Ichigo W+J source refused",missing);}
 else{
  assert(proof.signed&&proof.revoked);assert.deepEqual(proof.audio,{221:[22050,1,31744,true],230:[22050,1,23040,true]});
  for(const [f,ok,pixels,layers] of proof.frames){assert.equal(ok,f>=238&&f<=264);assert.equal(pixels>0,ok);assert.equal(layers.length,ok?(f>=244&&f<=256?2:1):0);
   if(layers.length===2){const [, ,sx,sy,x,y]=layers[1];const expected=f<=248?[70864/65536,30628/65536,210+(20-1830)/20,340+(-479-1700)/20]:[1,1,210+(20-1715)/20,340+(-479-4320)/20];assert.deepEqual([sx,sy],expected.slice(0,2));assert(Math.abs(x-expected[2])<1e-4&&Math.abs(y-expected[3])<1e-4);}}
  console.log(JSON.stringify({frames:proof.frames.map(([f,ok,px,l])=>[f,ok,px,l.length]),audio:proof.audio,signed:proof.signed,revoked:proof.revoked}));
 }
}finally{await browser.close();}
