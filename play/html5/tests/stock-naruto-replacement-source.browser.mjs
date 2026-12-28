import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),missing=process.env.BVN_REPLACEMENT_MISSING;
 if(missing)await p.route("**/stock-naruto-replacement/"+missing,r=>r.abort());
 await p.goto(new URL("core/original-stock-naruto-replacement.mjs",root).href);
 const out=await p.evaluate(async missing=>{
  const a=await import(location.href),pack=await a.loadOriginalStockNarutoReplacement();
  if(missing)return {rejected:pack===null};
  if(!pack||!a.isOriginalStockNarutoReplacement(pack)||a.isOriginalStockNarutoReplacement({...pack}))throw Error("source brand");
  const canvas=document.createElement("canvas");canvas.width=400;canvas.height=400;const ctx=canvas.getContext("2d"),rows=[];
  for(const symbol of [470,467]){
   const count=symbol===470?34:17,seen=[];
   for(let i=1;i<=count;i++){
    const r=pack.frame(symbol,i);if(!r||r.direct!==1||r.blendMode!=="normal")throw Error("wrong original film");
    ctx.clearRect(0,0,400,400);const c=r.cell;if(c)ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,200+c.x,300+c.y,c.width,c.height);
    const v=ctx.getImageData(0,0,400,400).data.some((x,j)=>j%4===3&&x);
    if(v!==!(symbol===470&&[29,31,33].includes(i)))throw Error("original blink contract "+symbol+"/"+i);
    seen.push(v);
   }
   if(pack.frame(symbol,count+1)||pack.sample(symbol,count)||pack.sample(symbol,0)?.frame!==1)throw Error("source cache boundary");
   rows.push({symbol,count,visible:seen.filter(Boolean).length,blank:seen.flatMap((v,i)=>v?[]:[i+1])});
  }
  const pcm=[pack.sound.length,pack.sound.sampleRate,pack.sound.numberOfChannels];pack.dispose();
  if(a.isOriginalStockNarutoReplacement(pack)||pack.frame(470,1))throw Error("release");
  return {rows,pcm};
 },missing||null);
 if(missing)assert.deepEqual(out,{rejected:true});else {assert.deepEqual(out.rows,[{symbol:470,count:34,visible:31,blank:[29,31,33]},{symbol:467,count:17,visible:17,blank:[]}]);assert.deepEqual(out.pcm,[8992,22050,1]);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
