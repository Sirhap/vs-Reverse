import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});let bad=null;const seen=new Set();
 await p.route("**/super-art-test",r=>r.fulfill({contentType:"text/html",body:'<canvas width="900" height="550"></canvas>'}));
 await p.route("**/stock-rukia-super-bisha/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);return bad?.path===path?(bad.absent?r.abort():r.fulfill({status:200,body:"corrupt"})):r.continue();});
 await p.goto(new URL("super-art-test",url).href);
 const proof=await p.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-super-bisha.mjs"),m0=await import("./core/original-stock-rukia-ground-bisha.mjs");
   const [a,g]=await Promise.all([m.loadOriginalStockRukiaSuperBisha(),m0.loadOriginalStockRukiaGroundBisha()]);
   if(!a||!g||m.isOriginalStockRukiaSuperBisha(g)||m0.isOriginalStockRukiaGroundBisha(a))throw Error("cross ownership");
   const c=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),cache=new Set(),bits=new Set();let rows=0;
   const hash=async()=>{const pix=c.getImageData(0,0,900,550).data;if(!pix.some((n,i)=>i%4===3&&n))throw Error("empty");return [...new Uint8Array(await crypto.subtle.digest("SHA-256",pix))].join(",");};
   for(let f=726;f<=822;f++){const v=a.find(f);cache.add(v);c.clearRect(0,0,900,550);c.drawImage(a.image,v.sx,v.sy,v.sw,v.sh,450+v.x,480+v.y,v.sw,v.sh);bits.add(await hash());rows++;}
   c.clearRect(0,0,900,550);c.drawImage(a.face,0,0);const face=await hash();c.clearRect(0,0,900,550);c.drawImage(g.face,0,0);const different=face!==await hash();
   a.dispose();g.dispose();return {rows,registered:cache.size,unique:bits.size,different,disposed:!a.find(726)&&!m.isOriginalStockRukiaSuperBisha(a)};
 });
 assert.deepEqual(proof,{rows:97,registered:35,unique:31,different:true,disposed:true});
 assert.equal(seen.size,3);for(const path of seen)for(const absent of [true,false]){bad={path,absent};assert.equal(await p.evaluate(async()=>!!await m.loadOriginalStockRukiaSuperBisha()),false);}
 console.log(JSON.stringify({...proof,corruptOrMissing:6}));
}finally{await browser.close();}
