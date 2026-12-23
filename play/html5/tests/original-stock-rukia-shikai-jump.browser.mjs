import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});let bad=null;
 await page.route("**/test-shikai-jump",r=>r.fulfill({contentType:"text/html",body:"<canvas width=240 height=180></canvas>"}));
 await page.route("**/stock-rukia-shikai-jump/*",r=>!bad||!r.request().url().endsWith(bad.file)?r.continue():bad.absent?r.abort():r.fulfill({status:200,contentType:bad.file.endsWith("json")?"application/json":"image/png",body:"broken"}));
 await page.goto(new URL("test-shikai-jump",url).href);
 const got=await page.evaluate(async()=>{
  const z=await import("./core/original-stock-ground-jump-fx.mjs"),fx=window.fx=await z.loadOriginalStockGroundJumpFx();
  const m=window.m=await import("./core/original-stock-rukia-shikai-jump.mjs"),p=await m.loadOriginalStockRukiaShikaiJump({groundFx:fx});
  if(!m.isOriginalStockRukiaShikaiJump(p)||m.isOriginalStockRukiaShikaiJump({...p})||await m.loadOriginalStockRukiaShikaiJump({groundFx:{...fx}}))throw Error("wrong owner");
  const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),samples=[new Set(),new Set()];
  const acts=[[53],[58],[63],[68,1],[68,4],[73],[75],[77]];
  for(const [i,facing] of [1,-1].entries())for(const args of acts){
   const c=p.find(...args);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,240,180);ctx.setTransform(facing,0,0,1,120,120);
   ctx.drawImage(p.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
   const raw=ctx.getImageData(0,0,240,180).data;if(!raw.some((v,i)=>i%4===3&&v))throw Error("missing pose");
   samples[i].add([...new Uint8Array(await crypto.subtle.digest("SHA-256",raw))].join(","));
  }
  const glow=new Set();
  for(let f=1;f<=8;f++){const c=p.airCell(f);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,240,180);ctx.globalCompositeOperation="lighter";
   ctx.drawImage(p.airImage,c.sx,c.sy,c.sw,c.sh,120+c.x,120+c.y,c.width,c.height);
   glow.add([...new Uint8Array(await crypto.subtle.digest("SHA-256",ctx.getImageData(0,0,240,180).data))].join(","));}
  const pcm=[];for(const id of [7,17]){
   const b=p.groundFx.audio[id],off=new OfflineAudioContext(1,b.length,b.sampleRate),s=off.createBufferSource();s.buffer=b;s.connect(off.destination);s.start();
   const rendered=await off.startRendering();if(!rendered.getChannelData(0).some(x=>Math.abs(x)>.001))throw Error("empty PCM");pcm.push([id,rendered.length,rendered.sampleRate]);}
  const badBounds=!p.find(68)&&!p.find(1)&&!p.find(78)&&!p.airCell(9);p.dispose();
  return [samples[0].size,samples[1].size,glow.size,badBounds,!p.find(58)&&!m.isOriginalStockRukiaShikaiJump(p),pcm];
 });assert.deepEqual(got,[6,6,4,true,true,[[7,8064,11025],[17,3990,22050]]]);
 for(const file of ["jump.json","jump.png","air.png"])for(const absent of [true,false]){bad={file,absent};assert.equal(await page.evaluate(async()=>!!await m.loadOriginalStockRukiaShikaiJump({groundFx:fx})),false);}
 console.log(JSON.stringify({nativePosesPerFacing:6,airFxVisible:8,airFxDistinct:4,played:[7,17],corruptOrMissing:6}));
}finally{await browser.close();}
