import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const missing of [null,"manifest.json","bsface1.png","bsface2.png","bsface3.png"]){
 const p=await browser.newPage();if(missing)await p.route("**/stock-renji-bisha-faces/"+missing,r=>r.abort());
 await p.goto(new URL("assets/stock-renji-motion/manifest.json",url).href);
 const result=await p.evaluate(async root=>{
  const src=await import(root+"original-stock-renji-bisha-faces.mjs"),ctrl=await import(root+"original-stock-bisha-cut-in.mjs"),strip=await ctrl.loadOriginalStockBishaCutIn(),rows=[];
  if(await src.loadOriginalRenjiBishaFace({name:"other"})||ctrl.createStockBishaCutInPainter(strip,{face:new OffscreenCanvas(169,120)}))throw Error("foreign face accepted");
  for(const name of ["bsface1","bsface2","bsface3"]){
   const pack=await src.loadOriginalRenjiBishaFace({name});if(!pack){rows.push(null);continue;}
   const render=ctrl.createStockBishaCutInPainter(strip,pack),ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),faceCtx=new OffscreenCanvas(169,120).getContext("2d");
   faceCtx.drawImage(pack.face,0,0);const data=faceCtx.getImageData(0,0,169,120).data;let opaque=0;for(let i=3;i<data.length;i+=4)if(data[i]===255)opaque++;
   const shafts=[];let state;
   for(const dir of [1,-1]){state=ctrl.startStockBishaCutIn(0,dir*100,1);while(state.frame!==31)state=ctrl.advanceStockBishaCutIn(state);if(!render.draw(ctx,state))throw Error("no live strip");
    const arr=ctx.getImageData(0,0,800,600).data,hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",arr)),x=>x.toString(16).padStart(2,"0")).join("");shafts.push(hash);}
   while(state.frame<71)state=ctrl.advanceStockBishaCutIn(state);render.draw(ctx,state);let black=true;const last=ctx.getImageData(0,0,800,600).data;for(let i=0;i<last.length;i+=4)if(last[i]||last[i+1]||last[i+2]||last[i+3]!==255){black=false;break;}
   pack.dispose();rows.push({id:pack.symbol,opaque,shafts,black,stale:render.draw(ctx,state)});
  }strip.dispose();return rows;
 },new URL("core/",url).href);await p.close();
 if(missing){assert.deepEqual(result.map(Boolean),[1,2,3].map(i=>missing!=="manifest.json"&&missing!=="bsface"+i+".png"));continue;}
 assert.deepEqual(result.map(r=>r.id),[4,3,2]);assert(result.every(r=>r.black&&!r.stale&&r.opaque>3000));assert.equal(new Set(result.flatMap(r=>r.shafts)).size,6);console.log(JSON.stringify(result));
}}finally{await browser.close();}
