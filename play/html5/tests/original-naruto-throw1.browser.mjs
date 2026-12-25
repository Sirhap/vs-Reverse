import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"naruto-throw1/manifest.json","naruto-throw1/move.png","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());
  await p.goto(new URL("core/original-naruto-throw1.mjs",base).href);
  const out=await p.evaluate(async()=>{
   const m=await import("./original-naruto-throw1.mjs"),i=await import("./stock-second-j.mjs"),pack=await m.loadOriginalNarutoThrow1();if(!pack)return null;
   const c=new OffscreenCanvas(200,160).getContext("2d",{willReadFrequently:true}),hits=[],images=[],edge=[];
   for(const facing of [1,-1])for(let n=520;n<540;n++){
    c.clearRect(0,0,200,160);if(!pack.draw(c,n,100,100,facing))throw Error("Missing source cel");const pixels=c.getImageData(0,0,200,160).data;
    if(!pixels.some((v,k)=>k%4===3&&v))throw Error("Blank source");images.push(pixels.reduce((h,v)=>(h*31+v)|0,0));
    const r=pack.frame(n);if(r.hit){const a=i.stockSecondJWorldRect(r.hit.rect,{x:100,y:100,facing}),b=x=>({left:x,right:x+1,top:a.top+1,bottom:a.top+2});if(i.stockSecondJIntersection(a,b(a.right))||!i.stockSecondJIntersection(a,b(a.right-.001)))throw Error("Incorrect marker edge");hits.push([facing,n,r.hit.vo.id,r.hit.vo.power,r.hit.vo.hitType,r.hit.vo.hitx,r.hit.vo.hurtTime,r.hit.vo.isBreakDef,r.hit.rect.width]);edge.push([facing,n,a.left,a.right]);}
   }
   const sound=Array.from({length:20},(_,i)=>i+520).flatMap(n=>pack.sounds(n).map(p=>[n,p.length,p.sampleRate,p.numberOfChannels,p.getChannelData(0).some(x=>x!==0)]));
   const disabled=![519,540,550].some(n=>pack.frame(n))&&!m.isOriginalNarutoThrow1({...pack});pack.dispose();
   return {images:images.length,unique:new Set(images).size,hits,edge,sound,disabled,disposed:!m.isOriginalNarutoThrow1(pack)&&!pack.frame(526)&&!pack.sounds(525).length};
  });
  if(bad)assert.equal(out,null);else{
   console.log(JSON.stringify(out));assert.equal(out.images,40);assert.equal(out.unique,8);
   assert.deepEqual(out.hits.map(r=>r.slice(0,8)),[1,-1].flatMap(f=>[[f,521,"sh1",0,11,0,1000,true],[f,522,"sh1",0,11,0,1000,true],[f,526,"sh12",50,3,5,1000,false],[f,527,"sh12",50,3,5,1000,false]]));
   assert(out.hits.every(r=>Math.abs(r[8]-1319*24236/65536/20)<1e-10));assert.deepEqual(out.sound,[[525,8064,22050,2,true],[525,8261,22050,1,true]]);assert(out.disabled&&out.disposed);
  }
  await p.close();
 }
}finally{await b.close();}
