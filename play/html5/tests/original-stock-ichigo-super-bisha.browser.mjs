import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const p=await b.newPage();await p.route("**/super-source",r=>r.fulfill({contentType:"text/html",body:"<canvas/>"}));await p.goto(new URL("super-source",url).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./core/original-stock-ichigo-super-bisha.mjs"),G=await import("./core/original-stock-ichigo-ground-bisha.mjs"),C=await import("./core/original-stock-bisha-cut-in.mjs");
  const s=await M.loadOriginalIchigoSuperBisha(),g=await G.loadOriginalIchigoGroundBisha(),c=await C.loadOriginalStockBishaCutIn();
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),pixels=()=>ctx.getImageData(0,0,800,600).data;
  function sample(facing,frame,overlayChild){ctx.clearRect(0,0,800,600);if(!s.draw(ctx,{x:facing===1?75:725,y:430,facing,frame,overlayChild}))throw Error("unsigned frame");const d=pixels();let h=2166136261,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]){h=Math.imul(h^i^d[i]^d[i+3]<<16,16777619);n++;}return [h,n];}
  let ink=[],overlayCount=0;for(const facing of [-1,1])for(let f=671;f<=727;f++){const [a,n]=sample(facing,f,1);ink.push(n);if(f>=695&&f<720&&sample(facing,f,2)[0]!==a)overlayCount++;}
  const faceDiff=[];for(const side of [1,-1]){const drawFace=(media)=>{let v=C.startStockBishaCutIn(side>0?300:650,500,1);for(let i=0;i<12;i++)v=C.advanceStockBishaCutIn(v);ctx.clearRect(0,0,800,600);if(!C.createStockBishaCutInPainter(c,media).draw(ctx,v))throw Error("missing real second face");return pixels();};const a=drawFace(s),b=drawFace(g);let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])n++;faceDiff.push(n);}
  const bounds=[],body=[];for(let f=671;f<=727;f++){if(s.hit(f))bounds.push([f,s.hit(f).x,s.hit(f).width]);if(s.body(f))body.push(f);}
  const sound=[674,675,695].map(f=>[f,s.cue(f).length,s.cue(f).sampleRate,s.cue(f).numberOfChannels]);
  s.dispose();const dead=!M.isOriginalIchigoSuperBisha(s)&&s.cue(674)===null&&s.hit(695)===null&&!s.draw(ctx,{x:100,y:400,frame:695,facing:1});g.dispose();c.dispose();
  return {ink:ink.length,min:Math.min(...ink),overlayCount,faceDiff,bounds,body,sound,dead};
 });
 assert.equal(out.ink,114);assert(out.min>0&&out.dead);assert.equal(out.overlayCount,50);assert(out.faceDiff.every(n=>n>1000));assert.deepEqual(out.body,[671,672,...Array.from({length:37},(_,i)=>691+i)]);assert.deepEqual(out.bounds.map(r=>r[0]),Array.from({length:22},(_,i)=>695+i));assert(out.bounds.at(-1)[1]-out.bounds[0][1]>500);
 assert.deepEqual(out.sound,[[674,29952,22050,1],[675,48289,22050,1],[695,31186,22050,1]]);
 let refused=0;for(const file of ["stock-ichigo-super-bisha/manifest.json","stock-ichigo-super-bisha/super.png","stock-ichigo-super-bisha/face.png","stock-ichigo-super-bisha/sound-410.wav","stock-ichigo-super-bisha/sound-432.wav","stock-rukia-super-bisha-audio/super.wav"])for(const corrupt of [false,true]){
  const pat="**/"+file;await p.route(pat,async r=>{if(!corrupt)return r.abort();const a=await r.fetch(),data=Buffer.from(await a.body());data[0]^=1;return r.fulfill({response:a,body:data});});
  if(await p.evaluate(async()=>!(await(await import("./core/original-stock-ichigo-super-bisha.mjs")).loadOriginalIchigoSuperBisha())))refused++;await p.unroute(pat);
 }
 assert.equal(refused,12);const {bounds,body,...sum}=out;console.log(JSON.stringify({...sum,first:bounds[0],last:bounds.at(-1),refused}));
}finally{await b.close();}
