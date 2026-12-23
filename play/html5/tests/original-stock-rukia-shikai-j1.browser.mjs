import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(u.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),seen=new Set();let bad;
 await p.route("**/slash-proof",r=>r.fulfill({contentType:"text/html",body:'<button>start</button><canvas width="211" height="150"></canvas>'}));
 await p.route(/\/stock-rukia-(?:shikai-j1|j1-audio)\//,r=>{const u=r.request().url();seen.add(u);return bad?.u===u?(bad.drop?r.abort():r.fulfill({body:"x",contentType:u.endsWith(".json")?"application/json":u.endsWith(".wav")?"audio/wav":"image/png"})):r.continue();});
 await p.goto(new URL("slash-proof",u).href);await p.locator("button").click();
 const proof=await p.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-shikai-j1.mjs"),a=await m.loadOriginalStockRukiaShikaiJ1();
   if(!m.isOriginalStockRukiaShikaiJ1(a)||m.isOriginalStockRukiaShikaiJ1({...a}))throw Error("Missing original transformed clip");
   const g=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),uniq=new Set(),cues=[],ctx=new AudioContext();await ctx.resume();g.imageSmoothingEnabled=false;let draws=0;
   for(let f=151;f<=170;f++){
     const c=a.find(952,f),cue=a.cue(952,f);if(cue){const src=ctx.createBufferSource();src.buffer=cue;src.connect(ctx.destination);src.start();cues.push([f,cue.length,cue.sampleRate]);}
     let ref;
     for(const dir of [1,-1]){
       g.clearRect(0,0,211,150);g.save();g.translate(dir===1?105.05:105.95,130);g.scale(dir,1);g.drawImage(a.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);g.restore();draws++;
       const px=g.getImageData(0,0,211,150).data;
       if(dir===1){ref=px;uniq.add(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",px))).join(","));}
       else for(let i=0;i<px.length;i+=4){const j=i+(210-2*(i/4%211))*4;for(let n=0;n<4;n++)if(px[i+n]!==ref[j+n])throw Error("registration");}
     }
   }
   if(a.find(499,151)||a.find(952,150)||a.find(952,171)||a.cue(499,154)||ctx.state!=="running")throw Error("boundary");
   a.dispose();await ctx.close();return {draws,distinct:uniq.size,cues,disposed:!m.isOriginalStockRukiaShikaiJ1(a)&&!a.find(952,155)};
 });assert.deepEqual(proof,{draws:40,distinct:5,cues:[[154,8064,44100]],disposed:true});assert.equal(seen.size,4);
 for(const u of seen)for(const drop of [true,false]){bad={u,drop};assert.equal(await p.evaluate(async()=>!!await m.loadOriginalStockRukiaShikaiJ1()),false);}
 console.log(JSON.stringify({...proof,rejected:8}));
}finally{await b.close();}
