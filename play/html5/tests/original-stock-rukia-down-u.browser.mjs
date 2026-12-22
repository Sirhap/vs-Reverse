// Grounded 招2 with its own catch clip, not a disguised ordinary heavy hit.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  let bad="";const paths=new Set();
  await page.route("**/down-u-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="320" height="300"></canvas><button>Play source audio</button>'}));
  await page.route("**/assets/**",r=>{
    const path=new URL(r.request().url()).pathname;paths.add(path);
    if(bad&&path.endsWith(bad)){
      if(bad.endsWith(".json"))return r.fulfill({contentType:"application/json",body:"{}"});
      return r.fulfill({status:404,body:"Missing"});
    }
    return r.continue();
  });
  await page.goto(new URL("down-u-check",url).href);
  const values=await page.evaluate(async()=>{
    const m=await import("./core/original-stock-rukia-down-u.mjs"),p=await m.loadOriginalStockRukiaDownU();
    if(!m.isOriginalStockRukiaDownU(p)||m.isOriginalStockRukiaDownU({...p}))throw Error("Not signed");
    const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    async function draw(image,c){
      ctx.clearRect(0,0,320,300);ctx.drawImage(image,c.sx,c.sy,c.sw,c.sh,Math.round(150+c.x),Math.round(180+c.y),c.width,c.height);
      const rgba=ctx.getImageData(0,0,320,300).data,count=rgba.filter((v,k)=>k%4===3&&v>0).length;
      const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",rgba))].map(v=>v.toString(16).padStart(2,"0")).join("");
      return {count,hash};
    }
    const action=[],fx=[];
    for(let f=385;f<=416;f++){
      const c=p.find(f);action.push({f,layers:c.layers,...await draw(p.image,c)});
    }
    for(let age=0;age<=9;age++){
      const h=p.readImpact(age);fx.push({age,f:h.frame,shape:h.cell.shape,...await draw(h.image,h.cell)});
    }
    if(p.find(384)||p.find(417)||p.readImpact(-1)||p.readImpact(10))throw Error("Non-source media admitted");
    const ac=new AudioContext();
    document.querySelector("button").onclick=async()=>{
      await ac.resume();const timeline=[];
      for(const id of [222,229,25]){
        const s=ac.createBufferSource(),b=s.buffer=p.audio[id];s.connect(ac.destination);
        timeline.push([id,b.sampleRate,b.numberOfChannels,b.length,ac.state]);await new Promise(resolve=>{s.onended=resolve;s.start();});
      }
      await ac.close();p.dispose();if(m.isOriginalStockRukiaDownU(p)||p.find(404)||p.readImpact(0))throw Error("Stale pack still usable");
      window.heard=timeline;
    };
    return {action,fx};
  });
  assert.equal(paths.size,8,"No neutral-U, heavy strike or ordinary defense impact should be loaded");
  assert(values.action.every(x=>x.count>100));assert(values.fx.every(x=>x.count>50));
  const lookup=f=>values.action[f-385];
  assert.deepEqual([385,391,401,402,404,405,408,416].map(f=>lookup(f).layers.flat()),[[23,221],[24,226],[24,226],[23,228],[23,231],[23,231],[23,235],[23,243]]);
  assert.equal(lookup(404).hash,lookup(405).hash);assert.equal(lookup(391).hash,lookup(401).hash);
  assert.equal(new Set([385,388,391,402,404,408,416].map(f=>lookup(f).hash)).size,7);
  assert.deepEqual(values.fx.map(v=>v.shape),[388,388,388,390,390,392,392,394,394,396]);
  assert.equal(new Set(values.fx.map(v=>v.hash)).size,5);
  await page.getByRole("button").click();await page.waitForFunction(()=>window.heard?.length===3);
  const heard=await page.evaluate(()=>window.heard);
  assert.deepEqual(heard,[[222,44100,2,28800,"running"],[229,22050,1,31552,"running"],[25,22050,1,5344,"running"]]);
  for(bad of ["stock-rukia-down-u/manifest.json","stock-rukia-down-u/rukia.png","stock-rukia-down-u-audio/manifest.json","rukia-down-u-222.wav",
    "rukia-down-u-229.wav","stock-catch-hit/manifest.json","catch-hit.png","catch-hit.wav"]){
    assert.equal(await page.evaluate(async()=>(await import("./core/original-stock-rukia-down-u.mjs")).loadOriginalStockRukiaDownU()),null);
  }
  const seat=()=>page.evaluate(async()=>{
    const {loadOriginalRukiaTrainingResource,isOriginalRukiaTrainingResource}=await import("./core/original-rukia-training-resources.mjs");
    const m=await import("./core/original-stock-rukia-down-u.mjs"),r=await loadOriginalRukiaTrainingResource({id:"rukia",seat:1});
    if(!r)return false;
    try{return isOriginalRukiaTrainingResource(r.rukia)&&m.isOriginalStockRukiaDownU(r.rukia.downU);}finally{r.rukia.dispose();}
  });
  bad="";assert.equal(await seat(),true);
  for(bad of ["stock-rukia-down-u/rukia.png","rukia-down-u-229.wav","catch-hit.wav"])assert.equal(await seat(),false);
  console.log(JSON.stringify({actorFrames:values.action.length,visible397:values.fx.map(v=>[v.age,v.shape,v.count]),
    voices:heard.map(r=>r[0]),badFilesRejected:8,incompleteSeatsClosed:3}));
}finally{await browser.close();}
