import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_NARUTO_AIR_U_BAD;
 if(bad)await p.route("**/assets/"+({manifest:"naruto-air-u/manifest.json",image:"naruto-air-u/move.png",sound:"naruto-zhao3/sound-84.wav"}[bad]),r=>r.abort());
 await p.goto(new URL("core/original-naruto-air-u.mjs",url).href);
 const result=await p.evaluate(async({bad})=>{
  const a=await import("./original-naruto-air-u.mjs"),pack=await a.loadOriginalNarutoAirU();if(bad)return {bad,accepted:a.isOriginalNarutoAirU(pack)};
  if(!a.isOriginalNarutoAirU(pack)||a.isOriginalNarutoAirU({...pack}))throw Error("source ownership");
  const canvas=new OffscreenCanvas(400,300),ctx=canvas.getContext("2d"),rows=[];
  for(let n=108;n<=126;n++){
   const c=pack.frame(n),pixels=[];for(const facing of [1,-1]){
    ctx.clearRect(0,0,400,300);if(!pack.draw(ctx,n,200,180,facing))throw Error("source actor cell");
    const d=ctx.getImageData(0,0,400,300).data;let count=0,lo=400,hi=0;
    for(let i=3;i<d.length;i+=4)if(d[i]){const x=((i-3)/4)%400;count++;lo=Math.min(lo,x);hi=Math.max(hi,x);}pixels.push([count,lo,hi]);
   }
   if(!pixels[0][0]||Math.abs(pixels[0][0]-pixels[1][0])>3||Math.abs(pixels[0][1]+pixels[1][2]-399)>1)throw Error("source mirrored geometry");
   rows.push({frame:n,shape:c.shape,hit:c.hit,pixels});
  }
  ctx.clearRect(0,0,400,300);pack.draw(ctx,111,200,180,1);const before=ctx.getImageData(0,0,400,300).data;
  ctx.clearRect(0,0,400,300);pack.draw(ctx,111,200,180,1,{shadowed:true});const after=ctx.getImageData(0,0,400,300).data;let red=0;
  for(let i=0;i<before.length;i+=4)if(before[i+3]&&after[i+3]&&after[i]>before[i])red++;
  if(!red||pack.frame(101)||pack.frame(127)||pack.draw(ctx,121,200,180,1,{shadowed:true}))throw Error("obsolete label or shadow interval");
  const source=pack.sound,pcm=[source.length,source.sampleRate,source.numberOfChannels,source.getChannelData(0).some(x=>x!==0)];
  pack.dispose();if(a.isOriginalNarutoAirU(pack)||pack.frame(108))throw Error("disposed source");return {rows,pcm,red};
 },{bad});
 console.log(JSON.stringify(result));
 if(bad)assert.deepEqual(result,{bad,accepted:false});
 else {assert.equal(result.rows.length,19);assert.deepEqual(result.pcm,[8064,22050,2,true]);assert(result.red>0);const hits=result.rows.filter(r=>r.hit);
  assert.deepEqual(hits.map(r=>r.frame),Array.from({length:11},(_,i)=>111+i));assert.deepEqual(hits[0].hit.vo,{id:"tz",power:80,hitType:3,hitx:10,hity:10,hurtTime:400,hurtType:1,isBreakDef:false});assert.deepEqual(hits[0].hit.rect,hits.at(-1).hit.rect);
 }
}finally{await b.close();}
