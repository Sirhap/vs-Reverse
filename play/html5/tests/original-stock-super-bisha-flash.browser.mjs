import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-super-bisha-flash.mjs"),pack=await a.loadOriginalStockSuperBishaFlash();
  if(!a.isOriginalStockSuperBishaFlash(pack))return null;
  const ctx=new OffscreenCanvas(900,900).getContext("2d"),cells=[],ink=[];
  for(let age=0;age<16;age++){const r=pack.sample(age);if(!r)return null;const c=r.cell;if(!c){cells.push(null);continue;}
   ctx.clearRect(0,0,900,900);ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,450+c.x,450+c.y,c.sw,c.sh);cells.push([c.sx,c.sy]);ink.push(ctx.getImageData(0,0,900,900).data.some(v=>v!==0));}
  const a0=pack.audio,ctx0=new OfflineAudioContext(1,a0.length,a0.sampleRate),node=ctx0.createBufferSource();node.buffer=a0;node.connect(ctx0.destination);node.start();const rendered=await ctx0.startRendering();const n=Array.from(rendered.getChannelData(0)).filter(v=>v!==0).length;
  pack.dispose();return {cells,ink,audio:[rendered.numberOfChannels,rendered.sampleRate,rendered.length,n],stale:pack.sample(1)};
 },root);
 assert(proof&&proof.ink.every(Boolean));assert.deepEqual(proof.audio.slice(0,3),[1,22050,29952]);assert(proof.audio[3]>10000);assert.equal(proof.stale,null);
 assert.deepEqual(proof.cells.slice(12),[null,null,null,null]);assert.equal(new Set(proof.cells.filter(Boolean).map(e=>e.join())).size,6);
 for(const path of ["stock-rukia-super-effects/manifest.json","stock-rukia-super-effects/effects.png","stock-rukia-super-bisha-audio/super.wav"]){const t=await browser.newPage();await t.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await t.goto(new URL("core/",url).href);assert.equal(await t.evaluate(async root=>!!await (await import(root+"original-stock-super-bisha-flash.mjs")).loadOriginalStockSuperBishaFlash(),root),false);await t.close();}
 console.log(JSON.stringify({...proof,missing:3}));
}finally{await browser.close();}
