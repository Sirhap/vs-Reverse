import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),bad=process.env.BVN_NARUTO_AIR_J_BAD;
 if(bad)await p.route("**/assets/naruto-air-j/"+({manifest:"manifest.json",image:"move.png",sound:"sound-58.wav"}[bad]),r=>r.abort());
 await p.goto(new URL("core/original-naruto-air-j.mjs",url).href);
 const result=await p.evaluate(async({bad})=>{
  const a=await import("./original-naruto-air-j.mjs"),pack=await a.loadOriginalNarutoAirJ();if(bad)return {bad,accepted:a.isOriginalNarutoAirJ(pack)};
  if(!a.isOriginalNarutoAirJ(pack)||a.isOriginalNarutoAirJ({...pack}))throw Error("source ownership");
  const canvas=new OffscreenCanvas(400,300),ctx=canvas.getContext("2d"),rows=[];
  for(let n=85;n<=96;n++){
   const c=pack.frame(n),pixels=[];for(const facing of [1,-1]){
    ctx.clearRect(0,0,400,300);if(!pack.draw(ctx,n,200,180,facing))throw Error("actor cell");
    const d=ctx.getImageData(0,0,400,300).data;let count=0,lo=400,hi=0;
    for(let i=3;i<d.length;i+=4)if(d[i]){const x=((i-3)/4)%400;count++;lo=Math.min(lo,x);hi=Math.max(hi,x);}pixels.push([count,lo,hi]);
   }
   if(!pixels[0][0]||Math.abs(pixels[0][0]-pixels[1][0])>3||Math.abs(pixels[0][1]+pixels[1][2]-399)>1)throw Error("source mirrored pixel geometry");
   rows.push({frame:n,shape:c.shape,body:c.body,hit:c.hit,pixels});
  }
  const source=pack.sound,pcm=[source.length,source.sampleRate,source.numberOfChannels,source.getChannelData(0).some(x=>x!==0)];
  if(pack.frame(84)||pack.frame(97)||pack.draw(ctx,85,0,0,0))throw Error("out-of-range marker");
  pack.dispose();if(a.isOriginalNarutoAirJ(pack)||pack.frame(85))throw Error("disposed source");
  return {rows,pcm};
 },{bad});
 console.log(JSON.stringify(result));
 if(bad){assert.deepEqual(result,{bad,accepted:false});}
 else {assert.equal(result.rows.length,12);assert.deepEqual(result.pcm,[5286,44100,1,true]);const hits=result.rows.filter(r=>r.hit);
  assert.deepEqual(hits.map(r=>r.frame),[89,90,91,92]);assert.deepEqual(hits[0].hit.vo,{id:"tk",power:30,hitType:2,hitx:3,hity:8,hurtTime:400,hurtType:0,isBreakDef:false});assert.notDeepEqual(hits[0].hit.rect,hits[2].hit.rect);
 }
}finally{await b.close();}
