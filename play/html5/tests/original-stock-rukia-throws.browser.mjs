import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});let bad=null;const seen=new Set();
 await p.route("**/throw-art-test",r=>r.fulfill({contentType:"text/html",body:'<canvas width="240" height="240"></canvas>'}));
 await p.route("**/stock-rukia-throws/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);return bad?.path===path?(bad.absent?r.abort():r.fulfill({status:200,body:"corrupt"})):r.continue();});
 await p.goto(new URL("throw-art-test",url).href);
 const proof=await p.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-throws.mjs"),a=await m.loadOriginalStockRukiaThrows();
   if(!m.isOriginalStockRukiaThrows(a)||m.isOriginalStockRukiaThrows({...a}))throw Error("ownership");
   const c=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),regs=new Set(),bits=new Set();
   for(let f=480;f<=535;f++){const v=a.find(f);if((f>=495&&f<510)||f===535){if(v)throw Error("unowned frame");continue;}
     regs.add(v);c.clearRect(0,0,240,240);c.drawImage(a.image,v.sx,v.sy,v.sw,v.sh,120+v.x,185+v.y,v.sw,v.sh);
     const pix=c.getImageData(0,0,240,240).data;if(!pix.some((n,i)=>i%4===3&&n))throw Error("empty");
     bits.add([...new Uint8Array(await crypto.subtle.digest("SHA-256",pix))].join(","));}
   const v=a.find(515);c.clearRect(0,0,240,240);c.drawImage(a.shadowImage,v.sx,v.sy,v.sw,v.sh,0,0,v.sw,v.sh);
   const data=c.getImageData(0,0,v.sw,v.sh).data;
   if(!data.some((v,i)=>i%4===2&&v===255&&data[i+1]===255)||data.some((v,i)=>i%4===2&&data[i+1]===255&&v!==255))throw Error("not the original blue transform");
   const shared=a.find(480)===a.find(510),late=a.find(522)!==a.find(523);a.dispose();
   return {registered:regs.size,distinct:bits.size,shared,late,disposed:!a.find(480)&&!m.isOriginalStockRukiaThrows(a)};
 });assert.deepEqual(proof,{registered:14,distinct:14,shared:true,late:true,disposed:true});
 assert.equal(seen.size,3);for(const path of seen)for(const absent of [true,false]){bad={path,absent};assert.equal(await p.evaluate(async()=>!!await m.loadOriginalStockRukiaThrows()),false);}
 console.log(JSON.stringify({...proof,frames:40,corruptOrMissing:6}));
}finally{await browser.close();}
