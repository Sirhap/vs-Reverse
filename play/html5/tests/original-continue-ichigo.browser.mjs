import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await b.newPage();
  await p.goto(new URL("core/original-continue-ichigo.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await p.evaluate(async()=>{
    const {loadOriginalContinueIchigo}=await import("./original-continue-ichigo.mjs");
    const a=await loadOriginalContinueIchigo();if(!a)throw Error("unavailable");
    const m=await(await fetch("../assets/stock-continue-ichigo/manifest.json")).json();
    const c=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    const probe=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    c.canvas.width=200;c.canvas.height=160;c.translate(100,110);
    const original=c.drawImage.bind(c);let captured;c.drawImage=(im,...args)=>{captured=[im,args];original(im,...args);};
    const ids=new Set();
    for(let f=0;f<=21;f++){
      c.clearRect(-100,-110,200,160);a.draw(c,{idle:false,age:f});const [im,args]=captured;
      const row=m.frames[Math.min(20,f)];if(JSON.stringify(args)!==JSON.stringify([...row.src,row.x,row.y,row.src[2],row.src[3]]))throw Error("loss registration");
      if(ids.has(row.shape))continue;
      ids.add(row.shape);probe.canvas.width=row.src[2];probe.canvas.height=row.src[3];
      probe.drawImage(im,...row.src,0,0,row.src[2],row.src[3]);
      const h=await crypto.subtle.digest("SHA-256",probe.getImageData(0,0,row.src[2],row.src[3]).data);
      if([...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,"0")).join("")!==row.rgba)throw Error("loss RGBA");
    }
    const idles=new Set();for(let f=0;f<12;f++){a.draw(c,{idle:true,age:f});idles.add(captured[1].slice(0,4).join());}
    a.dispose();return {loss:ids.size,idles:idles.size,closed:!a.draw(c,{age:0,idle:false})};
  });
  assert.deepEqual(r,{loss:10,idles:4,closed:true});console.log(r);
  await p.route("**/stock-continue-ichigo/lose.png",r=>r.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-continue-ichigo.mjs")).loadOriginalContinueIchigo())));
}finally{await b.close();}
