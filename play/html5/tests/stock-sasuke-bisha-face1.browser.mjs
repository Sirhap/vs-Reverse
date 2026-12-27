import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-bisha-face1.mjs",root).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalSasukeBishaFace1:load,isOriginalSasukeBishaFace1:is}=await import(location.href),{loadOriginalStockBishaCutIn,createStockBishaCutInPainter,startStockBishaCutIn}=await import("./original-stock-bisha-cut-in.mjs"),p=await load(),cut=await loadOriginalStockBishaCutIn(),paint=createStockBishaCutInPainter(cut,p);
  if(!is(p)||!paint||createStockBishaCutInPainter(cut,{...p}))throw Error("source admission");
  const c=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});const states=[startStockBishaCutIn(200,600,1),startStockBishaCutIn(600,200,1)],out=[];
  for(const s of states){if(!paint.draw(c,s))throw Error("source painter");out.push([s.slot,c.getImageData(0,0,800,600).data.some((v,i)=>i%4!==3&&v>0)]);}
  p.dispose();if(is(p)||p.face||paint.draw(c,states[0]))throw Error("dispose");cut.dispose();return out;
 });
 assert.deepEqual(r,[[1,true],[2,true]]);
 await p.route("**/assets/stock-sasuke-bisha-face1/face.png",r=>r.abort());
 assert.equal(await p.evaluate(async()=>(await import(location.href)).loadOriginalSasukeBishaFace1()),null);
 console.log(JSON.stringify(r));
}finally{await b.close();}
