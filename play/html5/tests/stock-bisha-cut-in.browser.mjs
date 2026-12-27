// Component browser test: original keyboard binding and combat acceptance belong to the full encounter route.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),seen=new Set();let corrupt=null;
 await p.route("**/cut-in-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="800" height="600"></canvas><button>播放</button>'}));
 await p.route("**/stock-bisha-cut-in/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);
   return corrupt?.path===path?(corrupt.missing?r.abort():r.fulfill({status:200,body:"broken"})):r.continue();});
 await p.goto(new URL("cut-in-check",base).href);
 await p.evaluate(async ichigo=>{
   const m=await import("./core/original-stock-bisha-cut-in.mjs");
   const loadMedia=ichigo?(await import("./core/original-stock-ichigo-ground-bisha.mjs")).loadOriginalIchigoGroundBisha:(await import("./core/original-stock-rukia-ground-bisha.mjs")).loadOriginalStockRukiaGroundBisha;
   const [pack,media]=await Promise.all([m.loadOriginalStockBishaCutIn(),loadMedia()]);
   const paint=m.createStockBishaCutInPainter(pack,media);if(!paint||m.createStockBishaCutInPainter({...pack},media))throw Error("unsigned");
   const c=document.querySelector("canvas"),g=c.getContext("2d",{willReadFrequently:true});
   const frame=(s)=>{if(!paint.draw(g,s))throw Error("draw");return g.getImageData(0,0,800,600).data;};
   let l=m.startStockBishaCutIn(2,3,2),r=m.startStockBishaCutIn(4,3,2);
   const rows=[];
   for(let age=0;age<=69;age++){
     const a=frame(l),b=frame(r);let diff=[0,0],ink=0,centerDifferent=0,below=0;
     for(let y=0;y<600;y++)for(let x=0;x<800;x++){
       const i=4*(800*y+x);if(a[i]||a[i+1]||a[i+2]){ink++;if(y<120||y>370)below++;}
       if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]){
         diff[x>=400?1:0]++;if(x>=300&&x<500)centerDifferent++;
       }
     }
     rows.push({f:l.frame,ink,diff,centerDifferent,below});l=m.advanceStockBishaCutIn(l);r=m.advanceStockBishaCutIn(r);
   }
   if(paint.draw(g,{...l}))throw Error("copied state");
   window.m=m;window.rows=rows;
   document.querySelector("button").onclick=async()=>{
     const a=new AudioContext();await a.resume();const s=a.createBufferSource();s.buffer=media.sound(8);s.connect(a.destination);
     s.onended=async()=>{const played=s.buffer.length;await a.close();pack.dispose();media.dispose();window.done={played,closed:!paint.draw(g,l)&&!m.isOriginalStockBishaCutIn(pack)};};
     s.start();
   };
 },process.env.BVN_CUT_IN_ICHIGO==="1");
 const rows=await p.evaluate(()=>window.rows);
 assert.equal(rows.length,70);assert(rows.every(x=>!x.centerDifferent&&!x.below));
 assert(rows[0].diff.every(x=>x>100)&&rows[2].diff.every(x=>x>5000));assert(rows[2].ink>rows[0].ink);
 assert.equal(rows.at(-3).f,69);assert(rows.at(-3).ink>0);assert(rows.slice(-2).every(x=>x.ink===0));
 await p.locator("button").click();await p.waitForFunction(()=>window.done);
 assert.deepEqual(await p.evaluate(()=>window.done),{played:13248,closed:true});
 assert.equal(seen.size,2);
 for(const path of seen)for(const missing of [false,true]){
   corrupt={path,missing};assert.equal(await p.evaluate(async()=>await window.m.loadOriginalStockBishaCutIn()===null),true);
 }
 console.log(JSON.stringify({frames:rows.length,leftRight:rows[2].diff,ink:rows[2].ink,black:[70,71],audio:13248,rejected:4}));
}finally{await browser.close();}
