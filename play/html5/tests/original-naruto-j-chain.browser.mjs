import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const j4=process.env.BVN_NARUTO_J4==="1",b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),resources=[...(j4?["naruto-j4/manifest.json","naruto-j4/move.png"]:["naruto-j-chain/manifest.json","naruto-j-chain/move.png","effects/naruto-j-swing.wav"]),"naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav"];
try{
 for(const bad of [null,...resources]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());
  await p.goto(new URL("core/original-naruto-j-chain.mjs",base).href);const out=await p.evaluate(async(j4)=>{
   const m=await import("./original-naruto-j-chain.mjs"),pack=await (j4?m.loadOriginalNarutoJ4():m.loadOriginalNarutoJChain());if(!pack)return null;
   const ctx=new OffscreenCanvas(180,160).getContext("2d",{willReadFrequently:true}),hits=[],images=[];
   for(const n of j4?Array.from({length:23},(_,i)=>194+i):[...Array.from({length:18},(_,i)=>145+i),...Array.from({length:27},(_,i)=>165+i)]){
    ctx.clearRect(0,0,180,160);if(!pack.draw(ctx,n,90,100,1))throw Error("source missing");const bytes=ctx.getImageData(0,0,180,160).data;
    if(!bytes.some((v,i)=>i%4===3&&v>0))throw Error("blank source");images.push(bytes.reduce((h,v)=>(h*31+v)|0,0));
    const row=pack.frame(n);if(row.hit)hits.push([n,row.hit.vo.id,row.hit.vo.power,row.hit.vo.hitType,row.hit.vo.hitx,row.hit.vo.hurtTime,row.hit.rect.width,row.hit.rect.height]);
   }
   if((j4?[193,217]:[144,163,164,192]).some(f=>pack.frame(f)))throw Error("unsupported frame admitted");
   const sound=(j4?[200]:[149,167]).flatMap(n=>pack.sounds(n).map(a=>[n,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]));
   const [_,voice]=pack.sounds(j4?200:167);const i=voice.getChannelData(0).findIndex(v=>Math.abs(v)>.1),ratio=voice.getChannelData(1)[i]/voice.getChannelData(0)[i];pack.dispose();
   return {images:images.length,unique:new Set(images).size,hits,sound,ratio,disposed:!m.isOriginalNarutoJChain(pack)&&!m.isOriginalNarutoJ4(pack)&&!pack.frame(j4?202:151)};
  },j4);
  if(bad)assert.equal(out,null);else{console.log(JSON.stringify(out));assert.equal(out.images,j4?23:45);assert.equal(out.unique,j4?7:10);if(j4){assert.deepEqual(out.hits.map(r=>r.slice(0,6)),[[202,"k4",50,3,5,500],[203,"k4",50,3,5,500]]);assert.deepEqual(out.sound,[[200,6814,22050,2,true],[200,8261,22050,2,true]]);}else{assert.deepEqual(out.hits.map(r=>r.slice(0,6)),[[151,"k1",20,2,2,300],[152,"k1",20,2,2,300],[171,"k3",40,2,5,600],[172,"k3",40,2,5,600]]);assert.deepEqual(out.sound,[[149,8064,44100,1,true],[167,6814,22050,2,true],[167,8261,22050,2,true]]);}assert(Math.abs(out.ratio-20665/20369)<.00001);assert(out.disposed);}
  await p.close();
 }
}finally{await b.close();}
