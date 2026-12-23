import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});let bad=null;const paths=new Set();
 await p.route("**/super-fx-test",r=>r.fulfill({contentType:"text/html",body:'<canvas width="600" height="500"></canvas><button>播</button>'}));
 await p.route(/\/(stock-rukia-super-effects\/|stock-heavy-guard\/guard.wav)/,r=>{const u=new URL(r.request().url()).pathname;paths.add(u);return u===bad?r.abort():r.continue();});
 await p.goto(new URL("super-fx-test",url).href);
 const proof=await p.evaluate(async()=>{
   window.m=await import("./core/original-stock-rukia-super-effects.mjs");const f=await m.loadOriginalStockRukiaSuperEffects(),c=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
   const rows={};for(const [id,last] of [[48,25],[678,10],[754,10],[765,10],[841,16]]){
     const uniq=new Set();let visible=0;for(let i=1;i<=last;i++){
       const row=f.frame(id,i),q=row.cell;if(!q)continue;visible++;c.clearRect(0,0,600,500);c.globalCompositeOperation="lighter";c.drawImage(row.image,q.sx,q.sy,q.sw,q.sh,300+q.x,250+q.y,q.sw,q.sh);
       const px=c.getImageData(0,0,600,500).data;if(!px.some((n,i)=>i%4===3&&n))throw Error("empty registered effect");uniq.add(q);
     }if(f.sample(id,last)!==null||f.sample(id,0).frame!==1||f.sample(id,1).frame!==1)throw Error("effect expiry");rows[id]=[visible,uniq.size];
   }
   document.querySelector("button").onclick=async()=>{const a=new AudioContext();await a.resume();await Promise.all(Object.values(f.sounds).map(v=>new Promise(ok=>{const s=a.createBufferSource();s.buffer=v;s.connect(a.destination);s.onended=ok;s.start();})));await a.close();f.dispose();window.done=!f.frame(841,1);};return rows;
 });
 assert.deepEqual(proof,{"48":[19,11],"678":[10,7],"754":[10,5],"765":[10,5],"841":[11,6]});
 await p.locator("button").click();await p.waitForFunction(()=>window.done);assert.equal(paths.size,4);
 for(const u of paths){bad=u;assert(!await p.evaluate(async()=>!!await m.loadOriginalStockRukiaSuperEffects()));}console.log(JSON.stringify({sourceFrames:proof,missing:4,actualSounds:[13,26]}));
}finally{await b.close();}
