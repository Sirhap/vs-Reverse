import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});let fail=null;
 await page.route("**/test-shikai-walk",r=>r.fulfill({contentType:"text/html",body:"<canvas width=240 height=160></canvas>"}));
 await page.route("**/stock-rukia-shikai/walk.*",r=>!fail||!r.request().url().endsWith(fail.file)?r.continue():fail.absent?r.abort():r.fulfill({status:200,contentType:fail.file.endsWith("png")?"image/png":"application/json",body:"invalid"}));
 await page.goto(new URL("test-shikai-walk",url).href);
 const audit=await page.evaluate(async()=>{
  const m=window.m=await import("./core/original-stock-rukia-shikai-walk.mjs"),pack=await m.loadOriginalStockRukiaShikaiWalk();
  if(!m.isOriginalStockRukiaShikaiWalk(pack)||m.isOriginalStockRukiaShikaiWalk({...pack}))throw Error("wrong owner");
  const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),frames=[new Set(),new Set()];ctx.imageSmoothingEnabled=false;
  for(const [i,face] of [1,-1].entries())for(let frame=10;frame<27;frame++){
    const c=pack.find(frame);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,240,160);
    ctx.setTransform(face,0,0,1,120,120);ctx.drawImage(pack.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
    const raw=ctx.getImageData(0,0,240,160).data;if(!raw.some((v,i)=>i%4===3&&v))throw Error("no pose");
    frames[i].add([...new Uint8Array(await crypto.subtle.digest("SHA-256",raw))].join(","));
  }
  const same=pack.find(24)===pack.find(26),outside=!pack.find(27)&&!pack.find(9)&&!pack.find(11.5);
  pack.dispose();return [frames[0].size,frames[1].size,[...frames[0]].every(f=>!frames[1].has(f)),same,outside,!pack.find(12)];
 });assert.deepEqual(audit,[8,8,true,true,true,true]);
 for(const file of ["walk.json","walk.png"])for(const absent of [false,true]){fail={file,absent};assert.equal(await page.evaluate(async()=>!!await m.loadOriginalStockRukiaShikaiWalk()),false);}
 console.log(JSON.stringify({sourceFrames:17,realPosesPerFacing:8,rejected:4}));
}finally{await browser.close();}
