import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-bisha-cut-in.mjs",process.env.BVN_PREVIEW_URL).href);
 const rows=await p.evaluate(async()=>{
  const cut=await import("./original-stock-bisha-cut-in.mjs"),chad=await import("./original-stock-chad.mjs"),pack=await cut.loadOriginalStockBishaCutIn(),ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),out=[];
  for(const [load,signed] of [[chad.loadOriginalChadNeutralBisha,chad.isOriginalChadNeutralBisha],[chad.loadOriginalChadUpperBisha,chad.isOriginalChadUpperBisha],[chad.loadOriginalChadSuperBisha,chad.isOriginalChadSuperBisha]]){
   const media=await load();if(!signed(media)||signed({...media}))throw Error("unsigned Chad pack");const face=media.face("bisha"),painter=cut.createStockBishaCutInPainter(pack,media);if(!painter)throw Error("signed Chad painter");let state=cut.startStockBishaCutIn(2,3,2),hashes=[],inks=[];
   for(let f=0;f<8;f++){if(!painter.draw(ctx,state))throw Error("Chad paint");const data=ctx.getImageData(0,0,800,600).data;let hash=0,ink=0;for(let i=0;i<data.length;i+=4){if(data[i]||data[i+1]||data[i+2])ink++;hash=(Math.imul(hash,31)+data[i]+data[i+1]*3+data[i+2]*7)>>>0;}hashes.push(hash);inks.push(ink);state=cut.advanceStockBishaCutIn(state);}
   out.push({width:face.width,height:face.height,hashes,inks});media.dispose();
  }pack.dispose();return out;
 });
 assert.equal(rows.length,3);assert(rows.every(r=>r.width>0&&r.height>0&&r.inks.every(n=>n>100)&&new Set(r.hashes).size===8));assert.equal(new Set(rows.map(r=>r.hashes[3])).size,1); // All three use the same authored face bitmap.
 console.log(JSON.stringify(rows));
}finally{await b.close();}
