import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});let bad=null;const seen=new Set();
 await p.route("**/super-audio-test",r=>r.fulfill({contentType:"text/html",body:"<button>播</button>"}));
 await p.route("**/stock-rukia-super-bisha-audio/**",r=>{const path=new URL(r.request().url()).pathname;seen.add(path);return bad===path?r.abort():r.continue();});
 await p.goto(new URL("super-audio-test",url).href);
 const proof=await p.evaluate(async()=>{
   const m=window.m=await import("./core/original-stock-rukia-super-bisha-audio.mjs"),a=await m.loadOriginalStockRukiaSuperBishaAudio();
   if(!a||!m.isOriginalStockRukiaSuperBishaAudio(a)||m.isOriginalStockRukiaSuperBishaAudio({...a})||a.cue(730))throw Error("invalid audio");
   const cues=[726,729,785].map(f=>a.cue(f));
   document.querySelector("button").onclick=async()=>{const c=new AudioContext();await c.resume();
     await Promise.all(cues.map(e=>new Promise(done=>{const s=c.createBufferSource();s.buffer=e.buffer;s.connect(c.destination);s.onended=done;s.start(0,e.offset,e.duration);})));await c.close();window.played=true;};
   return cues.map(({id,buffer,offset,duration})=>[id,buffer.length,Math.round(offset*44100),Math.round(duration*44100)]);
 });
 assert.deepEqual(proof,[[330,107893,0,126253],[4,29952,0,59904],[330,107893,132289,83497]]);
 await p.locator("button").click();await p.waitForFunction(()=>window.played);
 assert.equal(seen.size,3);for(const path of seen){bad=path;assert.equal(await p.evaluate(async()=>!!await m.loadOriginalStockRukiaSuperBishaAudio()),false);}
 console.log(JSON.stringify({native:proof,missing:seen.size}));
}finally{await browser.close();}
