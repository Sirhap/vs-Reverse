import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const missing of [null,"manifest.json","move.png","bsface3.png","sound-736.wav","tamper","abort"]){
  const p=await browser.newPage({serviceWorkers:"block"});
  if(missing&&missing!=="abort")await p.route("**/assets/naruto-wankai/"+(missing==="tamper"?"manifest.json":missing),async r=>{
   if(missing!=="tamper")return r.abort();const q=await r.fetch();await r.fulfill({response:q,body:(await q.text()).replace("170228","170230")});
  });
  await p.goto(new URL("core/original-naruto-wankai.mjs",base).href);
  const r=await p.evaluate(async abort=>{
   const {loadOriginalNarutoWankai,isOriginalNarutoWankai}=await import("./original-naruto-wankai.mjs");
   const pack=await loadOriginalNarutoWankai(abort?{signal:AbortSignal.abort()}:{});if(!pack)return null;
   const ctx=new OffscreenCanvas(280,280).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
   const pics=[],sounds=[];let shown=0;
   for(const facing of [1,-1])for(const [s,lo,hi] of [[737,1258,1400],[1302,902,1016]]){
    if(pack.draw(ctx,s,lo-1,140,160,facing)||pack.draw(ctx,s,hi+1,140,160,facing))throw Error("borrowed next label");
    const variants=new Set();for(let n=lo;n<=hi;n++){
     ctx.clearRect(0,0,280,280);if(!pack.draw(ctx,s,n,140,160,facing))throw Error("missing source frame");
     const rgba=ctx.getImageData(0,0,280,280).data;let pixels=0,red=0;
     for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]>127){pixels++;red+=Number(rgba[i]===255&&rgba[i+2]===0);}
     if(pixels<90||((s===737&&n>=1286||s===1302&&n<956)&&red<45))throw Error("missing real root/colored nested pixels "+[s,n,pixels,red]);
     variants.add(pixels);shown++;
     const pcm=pack.sound(s,n);if(pcm&&facing===1){
      if(!pcm.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error("silent cue");
      if(s===1302&&!pcm.getChannelData(0).every((v,i)=>v===pcm.getChannelData(1)[i]))throw Error("flat source pan changed");
      sounds.push([s,n,pcm.length,pcm.numberOfChannels,pcm.sampleRate]);
     }
    }pics.push(variants.size);
   }
   const owned=isOriginalNarutoWankai(pack)&&!isOriginalNarutoWankai({...pack}),portrait=[pack.face.width,pack.face.height];pack.dispose();
   return {owned,shown,pics,sounds,portrait,disposed:!pack.draw(ctx,737,1258,0,0,1)&&!pack.sound(1302,902)};
  },missing==="abort");
  if(missing)assert.equal(r,null);else{
   assert(r.owned&&r.disposed&&r.pics.every(n=>n>=7));assert.equal(r.shown,516);assert.deepEqual(r.portrait,[169,120]);
   assert.deepEqual(r.sounds,[[737,1286,85114,1,22050],[1302,902,185321,2,22050]]);
  }
  console.log(missing??"normal",r);await p.close();
 }
}finally{await browser.close();}
