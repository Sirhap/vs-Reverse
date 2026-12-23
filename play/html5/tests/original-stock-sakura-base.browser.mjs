import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.goto(new URL("core/original-stock-sakura-base.mjs",base).href);
  const result=await page.evaluate(async()=>{
    const {loadOriginalStockSakuraBase}=await import("./original-stock-sakura-base.mjs");
    const pack=await loadOriginalStockSakuraBase();if(!pack)return null;
    const m=await (await fetch("../assets/stock-sakura-base/manifest.json")).json();
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    ctx.canvas.width=240;ctx.canvas.height=240;ctx.imageSmoothingEnabled=false;
    const probe=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    let image=null,rect=null,frameCount=0;
    const draw=ctx.drawImage.bind(ctx);
    ctx.drawImage=(b,...args)=>{image=b;rect=args;draw(b,...args);};
    const digest=async data=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(v=>v.toString(16).padStart(2,"0")).join("");
    const verified=new Set();
    for(const row of m.cells){
      const args={frame:row.frame,child:row.child,x:120,y:120};
      ctx.clearRect(0,0,240,240);if(!pack.draw(ctx,args))throw Error("Missing real pose");
      if(JSON.stringify(rect)!==JSON.stringify([...row.src,...row.dest]))throw Error("registration");
      if(!verified.has(row.shape)){
        probe.canvas.width=row.src[2];probe.canvas.height=row.src[3];
        probe.drawImage(image,...row.src,0,0,row.src[2],row.src[3]);
        if(await digest(probe.getImageData(0,0,row.src[2],row.src[3]).data)!==row.rgba)throw Error("source RGBA mismatch");
        verified.add(row.shape);
      }
      const a=ctx.getImageData(0,0,240,240).data;ctx.clearRect(0,0,240,240);pack.draw(ctx,{...args,facing:-1});
      const b=ctx.getImageData(0,0,240,240).data;
      let ink=0;for(let y=0;y<240;y++)for(let x=0;x<240;x++){
        const left=(y*240+x)*4,right=(y*240+239-x)*4;
        if(a[left+3])ink++;for(let k=0;k<4;k++)if(a[left+k]!==b[right+k])throw Error("different mirrored bitmap");
      }
      if(!ink)throw Error("empty actor");frameCount++;
    }
    const ref={frame:53,child:0,x:120,y:120},right=pack.body(ref),left=pack.body({...ref,facing:-1});
    const bad=pack.draw(ctx,{...ref,frame:158}),wrongBody=pack.body({...ref,frame:158});
    pack.dispose();return {frameCount,shapes:verified.size,right,left,bad,wrongBody,disposed:pack.draw(ctx,ref),labels:Object.keys(m.labels).length};
  });
  assert(result);assert.equal(result.frameCount,56);assert.equal(result.shapes,14);assert.equal(result.labels,42);
  assert.equal(result.right.x,108.65);assert.equal(result.right.y,75.985400390625);
  assert.equal(result.right.width,21.665001678466798);assert.equal(result.right.height,44.74601551797241);
  assert(Math.abs(result.left.x-(240-result.right.x-result.right.width))<1e-9);
  assert.equal(result.bad,false);assert.equal(result.wrongBody,null);assert.equal(result.disposed,false);
  console.log(JSON.stringify(result));
  for(const [name,type] of [["manifest.json","application/json"],["sakura.png","image/png"]]){
    const route="**/stock-sakura-base/"+name;
    await page.route(route,r=>r.fulfill({status:200,contentType:type,body:"invalid"}));
    assert(await page.evaluate(async()=>await (await import("./original-stock-sakura-base.mjs")).loadOriginalStockSakuraBase()===null));
    await page.unroute(route);console.log("Rejected",name);
  }
}finally{await browser.close();}
