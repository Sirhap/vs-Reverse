import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),requests=[];let bad;
 await p.route("**/air-dash-test",r=>r.fulfill({contentType:"text/html",body:"<canvas width=220 height=210></canvas>"}));
 await p.route("**/assets/**",r=>{const path=new URL(r.request().url()).pathname;requests.push(path);
   return path===bad?.path?(bad.drop?r.abort():r.fulfill({status:200,contentType:path.endsWith(".png")?"image/png":"application/json",body:"!"})):r.continue();});
 await p.goto(new URL("air-dash-test",url).href);
 const result=await p.evaluate(async()=>{
   const m=window.m=await import("./core/stock-ground-dash-fx.mjs"),c=await m.loadOriginalAirDashClip();
   if(!m.isOriginalAirDashClip(c)||m.isOriginalAirDashClip({...c})||m.isVerifiedStockGroundDashFx(c))throw Error("unowned clip");
   const g=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),r=new Set();g.imageSmoothingEnabled=false;
   for(let age=0;age<=20;age++){
     const {image,cell,frame}=c.read(age);if(frame!==Math.max(1,age)||cell.shapeId!==(frame<=6?336+2*frame:350+2*Math.floor((frame-7)/2)))throw Error("wrong frame");
     for(const direction of [1,-1]){
       g.clearRect(0,0,220,210);g.save();g.translate(110,110);g.scale(direction,1);g.drawImage(image,cell.sx,cell.sy,cell.width,cell.height,cell.x,cell.y,cell.width,cell.height);g.restore();
       const d=g.getImageData(0,0,220,210).data;if(!d.some((n,i)=>i%4===3&&n))throw Error("empty clip");
       r.add(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",d))).join(","));
     }
   }
   if(c.read(21)||c.read(-1)||c.read(.2))throw Error("bad age");
   c.dispose();c.dispose();if(c.read(0)||m.isOriginalAirDashClip(c))throw Error("disposed clip");
   return {unique:r.size,draws:42};
 });
 assert.deepEqual(result,{unique:26,draws:42});
 const art=[...requests];assert.deepEqual(art.map(s=>s.split("/").slice(-2).join("/")),["stock-air-dash-fx/manifest.json","stock-air-dash-fx/air.png"]);
 for(const path of art)for(const drop of [false,true]){
   bad={path,drop};assert.equal(await p.evaluate(async()=>!!await m.loadOriginalAirDashClip()),false);
 }
 bad=null;requests.length=0;const whole=await p.evaluate(async()=>{
   const a=await m.loadOriginalStockGroundDashFx();if(!m.isVerifiedStockGroundDashFx(a)||m.isOriginalAirDashClip(a))return false;
   const ok=a.frames.length===18&&a.airFrames.length===20&&a.audio[18].length===17952;a.dispose();return ok&&!m.isVerifiedStockGroundDashFx(a);
 });assert(whole);assert.equal(requests.length,5);assert.equal(new Set(requests).size,5);
 console.log(JSON.stringify({...result,standaloneFetches:2,combinedFetches:5,badLoads:4}));
}finally{await b.close();}
