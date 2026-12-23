import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),seen=new Set(),sharedReads=[];let bad=null;
 await p.route("**/form-media",r=>r.fulfill({contentType:"text/html",body:'<button>Start</button><canvas width="601" height="400"></canvas>'}));
 await p.route("**/stock-rukia-wankai/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);return path===bad?.path?
   bad.drop?r.abort():r.fulfill({status:200,contentType:path.endsWith("png")?"image/png":path.endsWith("wav")?"audio/wav":"application/json",body:"!"}):r.continue();});
 p.on("request",r=>{if(r.url().includes("/stock-rukia-super-bisha-audio/"))sharedReads.push(r.url());});
 await p.goto(new URL("form-media",url).href);await p.locator("button").click();
 const proof=await p.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-wankai.mjs"),audio=await import("./core/original-stock-rukia-super-bisha-audio.mjs");
   const shared=window.shared=await audio.loadOriginalStockRukiaSuperBishaAudio(),a=await m.loadOriginalStockRukiaWankai({superAudio:shared});
   if(!m.isOriginalStockRukiaWankai(a)||m.isOriginalStockRukiaWankai({...a}))throw Error("Unsigned form");
   const g=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),pixels=new Set(),active=new Set();
   g.imageSmoothingEnabled=false;let draws=0;
   const ranges=[[499,1077,1096],[952,1035,1095],[952,1,12]];
   for(const [actor,first,last] of ranges)for(let k=first;k<=last;k++){
     const c=first===1?a.find(actor,1,k):a.find(actor,k);active.add(c);let refs;
     for(const dir of [1,-1]){
       g.clearRect(0,0,601,400);g.save();g.translate(dir===1?300.05:300.95,220.55);g.scale(dir,1);
       g.drawImage(a.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);g.restore();draws++;
       const px=g.getImageData(0,0,601,400).data;
       if(dir===1){refs=px;pixels.add(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",px))).join(","));}
       else{for(let i=0;i<px.length;i+=4){const j=i+4*(600-2*((i/4)%601));for(let z=0;z<4;z++)if(px[i+z]!==refs[j+z])throw Error("Wrong mirror registration");}}
     }
   }
   if(a.find(499,1097)||a.find(952,1096)||a.find(952,1,13)||a.find(952,1,0)||!a.find(952,1077)||a.find(499,1077)===a.find(952,1077))throw Error("Invalid form handoff");
   const ctx=new AudioContext();await ctx.resume();const starts=[];
   for(const [actor,frame] of [[499,1080],[952,1037]]){
     for(const c of a.cue(actor,frame)){const n=ctx.createBufferSource();n.buffer=c.buffer;n.connect(ctx.destination);n.start(0,c.offset,c.duration);
       starts.push([c.id,c.buffer.length,c.buffer.sampleRate,Math.round(c.offset*44100),Math.round(c.duration*44100)]);}
   }
   if(ctx.state!=="running"||a.sound(330)!==shared.cue(726).buffer||a.sound(4)!==shared.cue(729).buffer||a.cue(499,1037).length)throw Error("Missing original voice");await ctx.close();
   a.dispose();a.dispose();return {draws,poses:active.size,unique:pixels.size,starts,disposed:!a.find(499,1077)&&!a.sound(651)&&!m.isOriginalStockRukiaWankai(a)};
 });
 assert.deepEqual(proof,{draws:186,poses:14,unique:14,starts:[[4,29952,22050,0,59904],[330,107893,22050,32192,97079],[651,13205,11025,0,52820]],disposed:true});
 assert.equal(seen.size,3);assert.equal(sharedReads.length,3);assert.equal(new Set(sharedReads).size,3);
 for(const path of seen)for(const drop of [true,false]){bad={path,drop};assert.equal(await p.evaluate(async()=>!!await m.loadOriginalStockRukiaWankai({superAudio:shared})),false);}
 console.log(JSON.stringify({...proof,rejected:6,sharedDecodedOnce:true}));
}finally{await b.close();}
