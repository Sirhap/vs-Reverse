import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block",viewport:{width:800,height:600}});
 await page.goto(new URL("tests/stock-arcade-naruto-winner-media.browser.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await page.evaluate(async()=>{
   const {loadStockArcadeNarutoWinnerMedia,isStockArcadeNarutoWinnerMedia}=await import("../core/stock-arcade-naruto-winner-media.mjs");
   const pack=await loadStockArcadeNarutoWinnerMedia();
   if(!isStockArcadeNarutoWinnerMedia(pack))throw Error("no signed Naruto winner media");
   const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;
   document.body.replaceChildren(canvas);document.body.style.margin=0;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});
   const paint=(age,options={})=>pack.paint(ctx,{frame:Math.min(92,age+1),age,score:4386,quote:pack.quotes[0],...options});
   const pixels=(x,y,w,h)=>ctx.getImageData(x,y,w,h).data;
   const hash=async data=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(b=>b.toString(16).padStart(2,"0")).join("");
   for(let age=0;age<=91;age++)if(!paint(age))throw Error("missing frame "+age);
   const source=await createImageBitmap(await (await fetch("../assets/stock-arcade-winner/naruto/face.png")).blob());
   const {x,y,width,height}=pack.faceRect;
   // Compare opaque pixels with independent original PNG, not generated snapshot.
   const c=new OffscreenCanvas(source.width,source.height).getContext("2d",{willReadFrequently:true});c.drawImage(source,0,0);
   const orig=c.getImageData(0,0,width,height).data,display=pixels(x,y,width,height);let opaque=0,changed=0;
   for(let i=0;i<orig.length;i+=4)if(orig[i+3]===255){opaque++;if(orig[i]!==display[i]||orig[i+1]!==display[i+1]||orig[i+2]!==display[i+2])changed++;}
   source.close();
   const hs=await hash(pixels(0,0,800,600));paint(91,{quote:pack.quotes[2]});const quote=await hash(pixels(0,0,800,600));
   paint(91,{score:93});const score=await hash(pixels(0,0,800,600));
   paint(91,{hover:"continue"});const hover=await hash(pixels(0,0,800,600));
   paint(91,{hover:"continue",down:"continue"});const down=await hash(pixels(0,0,800,600));
   const hits=Object.entries(pack.buttons).map(([name,b])=>[name,pack.hitTest(b.x+2,b.y+2,91,90),pack.hitTest(b.x+2,b.y+2,92,91),pack.hitTest(b.x+b.width,b.y+2,92,91)]);
   const bad=[paint(90,{frame:92}),paint(91,{quote:"not source"}),paint(91,{score:-1}),pack.hitTest(NaN,532,92,91),isStockArcadeNarutoWinnerMedia({...pack})];
   const audio={};for(const k of ["win","winloop"]){const b=pack.sound(k);audio[k]=[b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(v=>Math.abs(v)>.005)];}
   paint(91);const quotes=pack.quotes;pack.dispose();
   return {opaque,changed,hs,quote,score,hover,down,hits,bad,audio,quotes,disposed:!paint(91)&&!pack.sound("win")&&!isStockArcadeNarutoWinnerMedia(pack)};
 });
 console.log(JSON.stringify(r));
 assert(r.opaque>10000);assert.equal(r.changed,0);
 assert.equal(new Set([r.hs,r.quote,r.score,r.hover,r.down]).size,5);
 assert.deepEqual(r.hits,[["more",null,"more",null],["continue",null,"continue",null],["exit",null,"exit",null]]);
 assert.deepEqual(r.bad,[false,false,false,null,false]);
 assert.deepEqual(r.audio,{win:[16000,2,107712,true],winloop:[16000,2,459072,true]});
 assert(r.quotes[0].includes("|"));assert(r.disposed);
 if(process.env.BVN_NARUTO_WINNER_SHOT)await page.locator("canvas").screenshot({path:process.env.BVN_NARUTO_WINNER_SHOT});
 const aborted=await page.evaluate(async()=>{
   const {loadStockArcadeNarutoWinnerMedia}=await import("../core/stock-arcade-naruto-winner-media.mjs");
   const controller=new AbortController();controller.abort();
   return !await loadStockArcadeNarutoWinnerMedia({signal:controller.signal});
 });
 assert(aborted);
 for(const name of ["naruto/manifest.json","naruto/face.png","win.mp3","winloop.mp3"]){
   const pattern="**/stock-arcade-winner/"+name;
   await page.route(pattern,r=>r.fulfill({status:200,contentType:name.endsWith(".mp3")?"audio/mpeg":name.endsWith(".png")?"image/png":"application/json",body:"wrong signed bytes"}));
   assert(await page.evaluate(async()=>!(await (await import("../core/stock-arcade-naruto-winner-media.mjs")).loadStockArcadeNarutoWinnerMedia())),name);
   await page.unroute(pattern);
 }
}finally{await browser.close();}
