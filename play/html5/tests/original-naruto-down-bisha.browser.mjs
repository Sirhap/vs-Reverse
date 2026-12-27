import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const missing of [null,"naruto-down-bisha/contact.json","naruto-down-bisha/media.json","naruto-down-bisha/move.png","naruto-ground-bisha/bsface2.png","naruto-down-j/sound-152.wav","naruto-down-j/sound-75.wav","naruto-throw2/sound-387.wav","naruto-ground-bisha/sound-457.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(missing)await p.route("**/assets/"+missing,r=>r.abort());
  await p.goto(new URL("core/original-naruto-down-bisha.mjs",base).href);
  const result=await p.evaluate(async()=>{
   const {loadOriginalNarutoDownBisha,isOriginalNarutoDownBisha}=await import("./original-naruto-down-bisha.mjs"),pack=await loadOriginalNarutoDownBisha();if(!pack)return null;
   const ctx=new OffscreenCanvas(520,500).getContext("2d",{willReadFrequently:true}),draws=[],blank=[],unique={737:new Set(),581:new Set()},pcm=[];
   function raster(sym,f,d,t){ctx.clearRect(0,0,520,500);if(!pack.draw(ctx,sym,f,250,260,d,t))throw Error("Missing #737/#581 frame");
    const a=ctx.getImageData(0,0,520,500).data;let hash=0,c=0;for(let k=3;k<a.length;k+=4)if(a[k]){hash=(Math.imul(hash,31)+k+a[k]+a[k-2])|0;c++;}return [hash,c];}
   for(const d of [1,-1])for(const [s,lo,hi] of [[737,841,1008],[581,1,39]])for(let n=lo;n<=hi;n++){
    const [hash,c]=raster(s,n,d);draws.push(c);if(!c)blank.push([s,n]);unique[s].add(hash);
    const snd=pack.sound(s,n);if(d===1&&snd){const l=snd.getChannelData(0),r=snd.getChannelData(snd.numberOfChannels-1),i=l.findIndex(v=>Math.abs(v)>.02);pcm.push([s,n,snd.length,snd.sampleRate,snd.numberOfChannels,i>=0,r[i]/l[i]]);}
   }
   const dynamic=[new Set([0,1,2,3].map(t=>raster(737,963,1,t)[0])).size,new Set(Array.from({length:10},(_,t)=>raster(737,993,1,t)[0])).size];
   const owned=isOriginalNarutoDownBisha(pack)&&!isOriginalNarutoDownBisha({...pack}),refuses=!pack.draw(ctx,737,840,250,260,1)&&!pack.draw(ctx,581,40,250,260,1);
   ctx.clearRect(0,0,520,500);ctx.drawImage(pack.face,0,0);const count=ctx.getImageData(0,0,169,120).data.reduce((n,v,k)=>n+Number(k%4===3&&v>0),0);
   pack.dispose();return {draws:draws.length,blank,owned,refuses,disposed:!pack.sound(737,867)&&!pack.contact.hit(581,1),dynamic,unique:[unique[737].size,unique[581].size],pcm,count};
  });
  if(missing)assert.equal(result,null);else{console.log(JSON.stringify(result));assert.equal(result.draws,414);assert.deepEqual(result.blank,[[737,917],[737,917]]);
   assert.deepEqual(result.dynamic,[2,5]);assert(result.unique[0]>90&&result.unique[1]>15&&result.owned&&result.refuses&&result.disposed&&result.count>5000);
   assert.deepEqual(result.pcm.map(s=>s.slice(0,6)),[[737,867,18432,22050,2,true],[737,907,9792,11025,2,true],[737,963,24192,22050,2,true],[737,991,10445,11025,1,true]]);
   assert(Math.abs(result.pcm[1][6]-15646/16532)<1e-5&&Math.abs(result.pcm[2][6]-19859/19115)<1e-5);
  }await p.close();
 }
}finally{await b.close();}
