import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"naruto-down-j/manifest.json","naruto-down-j/move.png","naruto-down-j/sound-152.wav","naruto-down-j/sound-159.wav","naruto-down-j/sound-75.wav","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());
  await p.goto(new URL("core/original-naruto-down-j.mjs",base).href);const out=await p.evaluate(async()=>{
   const m=await import("./original-naruto-down-j.mjs"),pack=await m.loadOriginalNarutoDownJ();if(!pack)return null;
   const ctx=new OffscreenCanvas(250,220).getContext("2d",{willReadFrequently:true}),checks=[],hits=[],images=[];
   for(let n=221;n<=273;n++){ctx.clearRect(0,0,250,220);if(!pack.draw(ctx,n,125,140,1))throw Error("Missing source cel");
    const data=ctx.getImageData(0,0,250,220).data;if(!data.some((v,i)=>i%4===3&&v))throw Error("Blank source");
    images.push(data.reduce((h,v)=>(31*h+v)|0,0));const r=pack.frame(n);if(r.checker)checks.push(n);if(r.hit)hits.push([n,r.hit.vo.power,r.hit.vo.hitType,r.hit.vo.hitx,r.hit.vo.hity,r.hit.vo.hurtType,r.hit.vo.isBreakDef]);
   }
   ctx.clearRect(0,0,250,220);pack.draw(ctx,234,125,140,1,{shadow:true});let red=true,visible=false;const data=ctx.getImageData(0,0,250,220).data;
   for(let i=0;i<data.length;i+=4)if(data[i+3]===255){visible=true;if(data[i]!==255)red=false;}
   ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,250,220);pack.draw(ctx,238,125,140,1);const normal=ctx.getImageData(0,0,250,220).data;
   ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,250,220);pack.draw(ctx,238,125,140,1,{steel:true});const tinted=ctx.getImageData(0,0,250,220).data;let steelPixels=0;
   for(let i=0;i<normal.length;i+=4)if(normal[i+3]===255){steelPixels++;for(let c=0;c<3;c++)if(tinted[i+c]!==Math.min(255,normal[i+c]+150))throw Error("Original steel RGB offset mismatch");}
   const sound=[228,231,244,250].flatMap(n=>pack.sounds(n).map(a=>[n,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(v=>v!==0)]));
   const envelope=pack.sounds(244)[0];const lastSilent=envelope.getChannelData(0).subarray(8342).every(v=>v===0)&&envelope.getChannelData(1).subarray(8342).every(v=>v===0);
   pack.dispose();return {frames:images.length,unique:new Set(images).size,checks,hits,sound,lastSilent,red,visible,steelPixels,disposed:!m.isOriginalNarutoDownJ(pack)&&!pack.frame(234)};
  });
  if(bad)assert.equal(out,null);
  else{console.log(JSON.stringify(out));assert.equal(out.frames,53);assert.deepEqual(out.checks,Array.from({length:18},(_,i)=>234+i));assert.deepEqual(out.hits,Array.from({length:4},(_,i)=>[252+i,100,5,8,-1,1,true]));assert.deepEqual(out.sound,[[228,18432,22050,2,true],[231,15866,22050,1,true],[244,9792,11025,2,true],[250,8064,22050,2,true],[250,8261,22050,2,true]]);assert(out.lastSilent&&out.red&&out.visible&&out.steelPixels>100&&out.disposed);}
  await p.close();
 }
}finally{await b.close();}
