import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"naruto-throw2/manifest.json","naruto-throw2/move.png","naruto-throw2/sound-387.wav","naruto-down-j/sound-75.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());await p.goto(new URL("core/original-naruto-throw2.mjs",base).href);
  const out=await p.evaluate(async()=>{
   const m=await import("./original-naruto-throw2.mjs"),i=await import("./stock-second-j.mjs"),pack=await m.loadOriginalNarutoThrow2();if(!pack)return null;
   const ctx=new OffscreenCanvas(480,230).getContext("2d",{willReadFrequently:true}),hits=[],images=[],layers=new Set(),bounds=[];
   for(const d of [1,-1])for(let n=550;n<604;n++){
    const r=pack.frame(n);ctx.clearRect(0,0,480,230);if(!pack.draw(ctx,n,240,140,d))throw Error("Missing source frame");
    const bytes=ctx.getImageData(0,0,480,230).data;let pixels=0,l=480,x=0;
    for(let k=3;k<bytes.length;k+=4)if(bytes[k]){pixels++;const px=((k-3)/4)%480;l=Math.min(l,px);x=Math.max(x,px);}
    if(!pixels)throw Error("Source actor blank");images.push(bytes.reduce((h,v)=>(h*31+v)|0,0));layers.add(r.layers);
    if([550,555,566,586,603].includes(n))bounds.push([d,n,l,x,pixels,r.layers]);
    if(r.hit){const v=r.hit.vo,a=i.stockSecondJWorldRect(r.hit.rect,{x:240,y:140,facing:d}),b=x=>({left:x,right:x+1,top:a.top+1,bottom:a.top+2});if(i.stockSecondJIntersection(a,b(a.right))||!i.stockSecondJIntersection(a,b(a.right-.001)))throw Error("Source edge");hits.push([d,n,v.id,v.power,v.hitType,v.hitx,v.hurtType,v.hurtTime,v.isBreakDef,r.hit.rect.width]);}
   }
   const sound=Array.from({length:54},(_,i)=>550+i).flatMap(n=>pack.sounds(n).map(a=>[n,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]));
   const [voice,smoke]=pack.sounds(555),left=voice.getChannelData(0),sample=left.findIndex(v=>Math.abs(v)>.05),gain=voice.getChannelData(1)[sample]/left[sample],silence=smoke.getChannelData(0).slice(8342).every(v=>v===0),disabled=![549,604].some(n=>pack.frame(n))&&!m.isOriginalNarutoThrow2({...pack});
   pack.dispose();return {imageCount:images.length,unique:new Set(images).size,layers:[...layers],hits,bounds,sound,gain,silence,disabled,disposed:!m.isOriginalNarutoThrow2(pack)&&!pack.frame(551)&&!pack.sounds(555).length};
  });
  if(bad)assert.equal(out,null);else{
   console.log(JSON.stringify(out));assert.equal(out.imageCount,108);assert(out.unique>36&&out.layers.includes(3)&&out.layers.includes(1)&&out.layers.includes(2));
   assert.deepEqual(out.hits.map(r=>r.slice(0,9)),[1,-1].flatMap(d=>[[d,551,"sh2",0,11,0,0,1000,true],[d,552,"sh2",0,11,0,0,1000,true],...Array.from({length:20},(_,i)=>[d,566+i,"sh21",20,4,0,0,1000,false]),...Array.from({length:3},(_,i)=>[d,586+i,"sh22",20,4,-10,1,1000,false])]));
   assert.deepEqual(out.sound,[[555,24192,22050,2,true],[555,9792,11025,2,true]]);assert(Math.abs(out.gain-15646/16532)<1e-5&&out.silence&&out.disabled&&out.disposed);
   for(const [d,n,l,r] of out.bounds.filter(v=>v[0]===1)){const q=out.bounds.find(v=>v[0]===-1&&v[1]===n);assert(Math.abs(l+q[3]-479)<=1&&Math.abs(r+q[2]-479)<=1);}
  }
  await p.close();
 }
}finally{await b.close();}
