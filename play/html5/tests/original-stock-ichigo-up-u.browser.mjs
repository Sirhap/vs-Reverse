// Original W+U source, shared exact PCM and actor shape310 real clip path.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]}),missing=process.env.BVN_SOURCE_MISSING;
try{
 const p=await browser.newPage();if(missing)await p.route(`**/stock-ichigo-up-u/${missing}`,r=>r.abort());
 await p.goto(new URL("./",url).href,{waitUntil:"domcontentloaded"});const proof=await p.evaluate(async()=>{
  const {loadOriginalIchigoUpU,isOriginalIchigoUpU}=await import("./core/original-stock-ichigo-up-u.mjs"),pack=await loadOriginalIchigoUpU();if(!pack)return null;
  const c=document.createElement('canvas');c.width=400;c.height=340;const ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx),clip=ctx.clip.bind(ctx);let clips=0;
  ctx.clip=(...a)=>{clips++;return clip(...a);};const draws=[];ctx.drawImage=(img,...a)=>{draws.push([img.width,img.height,a[1]]);return draw(img,...a);};
  const frames=[];for(const f of [367,368,372,373,375,376,377,390,391]){
   ctx.clearRect(0,0,400,340);const before=clips;const ok=pack.draw(ctx,{frame:f,x:200,y:300,facing:1}),p=ctx.getImageData(0,0,400,340).data;
   let opaque=0,upper=0;for(let i=3;i<p.length;i+=4)if(p[i]){opaque++;if(Math.floor(i/(4*400))<222)upper++;}
   frames.push([f,ok,opaque,upper,clips-before]);
  }
  const audio=Object.fromEntries(Object.entries(pack.audio).map(([k,b])=>[k,[b.sampleRate,b.numberOfChannels,b.length,Array.from(b.getChannelData(0)).some(x=>x!==0)]]));const marker=pack.marker,signed=isOriginalIchigoUpU(pack);pack.dispose();return {frames,audio,marker,signed,revoked:!isOriginalIchigoUpU(pack)};
 });
 if(missing){assert.equal(proof,null);console.log('stock Ichigo W+U source refused',missing);}
 else{assert(proof.signed&&proof.revoked);assert.deepEqual(proof.marker,[36420,-53915,-53915,-36420,1105,-1302]);assert.deepEqual(proof.audio,{84:[22050,1,12750,true],87:[22050,1,11291,true]});
  for(const [f,ok,px,upper,clips] of proof.frames){assert.equal(ok,f>=368&&f<=390);assert.equal(px>0,ok);assert.equal(clips,[375,376].includes(f)?1:0);if([375,376].includes(f))assert.equal(upper,0);}
  console.log(JSON.stringify(proof));}
}finally{await browser.close();}
