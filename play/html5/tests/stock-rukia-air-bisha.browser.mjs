// Only native #499 air artwork is drawn. Its exact shared SWF StartSound IDs are not ground attack timing.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});let fail=null;const seen=new Set();
 await p.route("**/air-bisha-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="420" height="350"></canvas><button>播</button>'}));
 await p.route("**/stock-rukia-air-bisha/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);if(fail?.path===path)return fail.missing?r.abort():r.fulfill({status:200,body:"broken"});return r.continue();});
 await p.goto(new URL("air-bisha-check",url).href);
 const proof=await p.evaluate(async()=>{
   const m=await import("./core/original-stock-rukia-air-bisha.mjs"),ground=await import("./core/original-stock-rukia-ground-bisha.mjs");
   const [air,shared]=await Promise.all([m.loadOriginalStockRukiaAirBisha(),ground.loadOriginalStockRukiaGroundBisha()]);window.m=m;
   if(!air||!shared||m.isOriginalStockRukiaAirBisha(shared)||m.readStockRukiaAirBishaCues({...air},shared,637))throw Error("wrong-source admission");
   const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),imgs=[],cue=[],all=[];
   for(let f=635;f<=699;f++){
     const c=air.find(f);ctx.clearRect(0,0,420,350);ctx.drawImage(air.image,c.sx,c.sy,c.sw,c.sh,105+c.x,75+c.y,c.sw,c.sh);
     const bytes=ctx.getImageData(0,0,420,350).data;
     if(!bytes.some((v,i)=>i%4===3&&v))throw Error("empty frame "+f);
     imgs.push(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))).join(","));
     for(const [id,b] of m.readStockRukiaAirBishaCues(air,shared,f)){cue.push([f,id,b.length]);all.push(b);}
   }
   document.querySelector("button").onclick=async()=>{const a=new AudioContext();await a.resume();const played=[];
     const sources=all.map((b,i)=>{const s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(a.currentTime+.02*i);played.push(b.length);return s;});
     await Promise.all(sources.map(s=>new Promise(ok=>{s.onended=ok;})));await a.close();air.dispose();shared.dispose();window.done=played;
   };
   return {frames:imgs.length,unique:new Set(imgs).size,cue,bounds:[air.find(634),air.find(700)]};
 });
 assert.equal(proof.frames,65);assert.equal(proof.unique,9);assert.deepEqual(proof.bounds,[null,null]);assert.deepEqual(proof.cue,[[637,284,55296],[637,8,13248],[675,285,48288],[680,82,11291]]);
 await p.locator("button").click();await p.waitForFunction(()=>window.done);assert.deepEqual(await p.evaluate(()=>window.done),[55296,13248,48288,11291]);
 assert.equal(seen.size,2);
 for(const path of seen)for(const missing of [false,true]){fail={path,missing};assert(await p.evaluate(async()=>await window.m.loadOriginalStockRukiaAirBisha()===null));}
 console.log(JSON.stringify({...proof,corruptAndMissing:4}));
}finally{await browser.close();}
