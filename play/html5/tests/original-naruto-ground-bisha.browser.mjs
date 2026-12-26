import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,...["manifest.json","move.png","bsface2.png","sound-152.wav","sound-159.wav","sound-436.wav","sound-296.wav","sound-457.wav"].map(n=>"naruto-ground-bisha/"+n),"naruto-down-j/sound-75.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());await p.goto(new URL("core/original-naruto-ground-bisha.mjs",base).href);
  const out=await p.evaluate(async()=>{
   const m=await import("./original-naruto-ground-bisha.mjs"),i=await import("./stock-second-j.mjs"),pack=await m.loadOriginalNarutoGroundBisha();if(!pack)return null;
   const ctx=new OffscreenCanvas(640,340).getContext("2d",{willReadFrequently:true}),images=[],hits=[],bodyMissing=[],layers=new Set();
   for(const d of [1,-1])for(let n=612;n<=704;n++){
    const r=pack.frame(n);ctx.clearRect(0,0,640,340);if(!pack.draw(ctx,n,320,240,d))throw Error("Missing source actor");const bytes=ctx.getImageData(0,0,640,340).data;
    if(!bytes.some((v,k)=>k%4===3&&v))throw Error("Blank source actor");images.push(bytes.reduce((h,v)=>(h*31+v)|0,0));layers.add(r.layers);
    if(!r.body)bodyMissing.push([d,n]);
    if(r.hit){const v=r.hit.vo,a=i.stockSecondJWorldRect(r.hit.rect,{x:320,y:240,facing:d}),rect=x=>({left:x,right:x+1,top:a.top+1,bottom:a.top+2});if(i.stockSecondJIntersection(a,rect(a.right))||!i.stockSecondJIntersection(a,rect(a.right-.001)))throw Error("Source marker edge");hits.push([d,n,v.id,v.power,v.hitType,v.hitx,v.hurtType,v.hurtTime,v.isBreakDef,r.hit.rect.width]);}
   }
   ctx.clearRect(0,0,640,340);ctx.drawImage(pack.face,0,0);const portrait=ctx.getImageData(0,0,169,120).data,facePixels=portrait.reduce((n,v,k)=>n+Number(k%4===3&&v>0),0);
   const sound=Array.from({length:93},(_,i)=>612+i).flatMap(n=>pack.sounds(n).map(a=>[n,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]));
   const [envelope]=pack.sounds(652),left=envelope.getChannelData(0),sample=left.findIndex(v=>Math.abs(v)>.04),ratio=envelope.getChannelData(1)[sample]/left[sample],silence=pack.sounds(694)[0].getChannelData(0).slice(8342).every(v=>v===0);
   const disabled=![611,705].some(n=>pack.frame(n))&&!m.isOriginalNarutoGroundBisha({...pack});pack.dispose();
   return {draws:images.length,unique:new Set(images).size,layers:[...layers],bodyMissing,hits,facePixels,sound,ratio,silence,disabled,disposed:!m.isOriginalNarutoGroundBisha(pack)&&!pack.frame(638)&&!pack.sounds(622).length};
  });
  if(bad)assert.equal(out,null);else{
   console.log(JSON.stringify(out));assert.equal(out.draws,186);assert(out.unique>70&&out.facePixels>5000);
   assert.deepEqual(out.bodyMissing,[1,-1].flatMap(d=>Array.from({length:23},(_,i)=>[d,615+i])));
   assert.deepEqual(out.hits.map(r=>r.slice(0,9)),[1,-1].flatMap(d=>[...Array.from({length:11},(_,i)=>[d,638+i,"bs1",10,4,10,0,1000,false]),...Array.from({length:25},(_,i)=>[d,655+i,"bs3",30,4,0,0,800,false]),...Array.from({length:4},(_,i)=>[d,680+i,"bs",100,5,10,1,0,true])]));
   assert(out.hits.find(r=>r[1]===638)[9]!==out.hits.find(r=>r[1]===644)[9]);
   assert.deepEqual(out.sound,[[622,18432,22050,2,true],[626,15866,22050,1,true],[652,12096,11025,2,true],[652,12691,22050,1,true],[680,9995,11025,1,true],[694,9792,11025,2,true]]);
   assert(Math.abs(out.ratio-19859/19115)<1e-5&&out.silence&&out.disabled&&out.disposed);
  }
  await p.close();
 }
}finally{await b.close();}
