import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),paths=new Set();let bad=null;
 await p.route("**/energy-burst-proof",r=>r.fulfill({contentType:"text/html",body:'<canvas width="800" height="760"></canvas><button>播放</button>'}));
 await p.route("**/stock-energy-burst/**",r=>{const q=r.request().url();paths.add(q);return q===bad?r.abort():r.continue();});
 await p.goto(new URL("energy-burst-proof",url).href);
 const proof=await p.evaluate(async()=>{
  window.api=await import("./core/original-stock-energy-burst.mjs");const pack=await api.loadOriginalStockEnergyBurst();
  if(!api.isOriginalStockEnergyBurst(pack)||api.isOriginalStockEnergyBurst({...pack}))throw Error("source attestation");
  const c=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),summary={};
  for(const [id,n] of [[875,15],[911,14]]){
   const distinct=new Set();
   for(let f=1;f<=n;f++){
    const row=pack.frame(id,f),q=row.cell;if(row.blendMode!=="normal"||row.direct!==1)throw Error("native orientation");distinct.add(q);
    c.clearRect(0,0,800,760);c.drawImage(row.image,q.sx,q.sy,q.sw,q.sh,400+q.x,680+q.y,q.sw,q.sh);
    if(!c.getImageData(0,0,800,760).data.some((x,i)=>i%4===3&&x))throw Error("invisible source cell");
   }
   if(pack.sample(id,0).frame!==1||pack.sample(id,1).frame!==1||pack.sample(id,n-1).frame!==n-1||pack.sample(id,n)!==null||pack.frame(id,n+1)!==null)throw Error("native expiry");
   summary[id]=[n,distinct.size];
  }
  document.querySelector("button").onclick=async()=>{
   const a=new AudioContext();await a.resume();
   for(const id of [12,24]){const b=pack.sounds[id];await new Promise(ok=>{const s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.onended=ok;s.start();});}
   await a.close();pack.dispose();window.done=!api.isOriginalStockEnergyBurst(pack)&&!pack.frame(911,1);
  };
  return {summary,pcm:[pack.sounds[12].length,pack.sounds[24].length]};
 });
 assert.deepEqual(proof,{summary:{875:[15,15],911:[14,8]},pcm:[21572,31505]});
 await p.locator("button").click();await p.waitForFunction(()=>window.done);assert.equal(paths.size,4);
 for(const path of paths){bad=path;assert(!await p.evaluate(async()=>!!await api.loadOriginalStockEnergyBurst()));}
 console.log(JSON.stringify({...proof,missing:4}));
}finally{await browser.close();}
