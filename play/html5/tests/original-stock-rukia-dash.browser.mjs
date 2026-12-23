import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),requested=new Set();let bad=null;
 await page.route("**/dash-media",r=>r.fulfill({contentType:"text/html",body:'<canvas width="257" height="155"></canvas>'}));
 await page.route("**/stock-rukia-dash/**",r=>{const path=new URL(r.request().url()).pathname;requested.add(path);
   return path===bad?.path?(bad.absent?r.abort():r.fulfill({status:200,contentType:path.endsWith(".json")?"application/json":"image/png",body:"damaged"})):r.continue();});
 await page.goto(new URL("dash-media",url).href);
 const proof=await page.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-dash.mjs"),art=await m.loadOriginalStockRukiaDash();
   if(!art||!m.isOriginalStockRukiaDash(art)||m.isOriginalStockRukiaDash({...art}))throw Error("Ownership failure");
   const g=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),all=new Set(),registered=new Set(),poses=[];g.imageSmoothingEnabled=false;
   function pixels(image,c,dir){g.clearRect(0,0,257,155);g.save();g.translate(dir===1?128.55:128.45,100.8);g.scale(dir,1);
     g.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);g.restore();return g.getImageData(0,0,257,155).data;}
   let painted=0;for(let f=28;f<43;f++){
     const c=art.find(f);if(c.x!==-25.55||c.y!==-43.8||c.width!==60||c.height!==47)throw Error("Registration");
     const r=pixels(art.image,c,1),l=pixels(art.image,c,-1),sr=pixels(art.shadowImage,c,1),sl=pixels(art.shadowImage,c,-1);
     let covered=0;for(let i=0;i<r.length;i+=4){const x=(i/4)%257,j=i+4*(256-2*x),a=r[i+3];
       for(let k=0;k<4;k++)if(r[i+k]!==l[j+k]||sr[i+k]!==sl[j+k])throw Error("Mirrored footprint mismatch");
       if(sr[i+3]!==a||a&&(sr[i]!==r[i]||sr[i+1]!==Math.min(255,r[i+1]+100)||sr[i+2]!==255))throw Error("Parent ColorTransform mismatch");
       if(a)covered++;
     }
     if(!covered)throw Error("Empty cel");painted+=4;
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",r))).join(",");
     all.add(hash);registered.add(c);poses.push([...registered].indexOf(c));
   }
   const bounds=[27,42.3,43].every(f=>art.find(f)===null);
   art.dispose();art.dispose();return {painted,poses,unique:all.size,bounds,disposed:!art.find(28)&&!m.isOriginalStockRukiaDash(art)};
 });
 assert.deepEqual(proof,{painted:60,poses:[0,1,1,1,2,2,2,2,2,3,3,3,0,0,0],unique:2,bounds:true,disposed:true});
 assert.equal(requested.size,3);for(const path of requested)for(const absent of [false,true]){bad={path,absent};assert.equal(await page.evaluate(async()=>!!await m.loadOriginalStockRukiaDash()),false);}
 console.log(JSON.stringify({...proof,corruptOrMissing:6}));
}finally{await browser.close();}
