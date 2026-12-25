import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,blank=new URL("assets/stock-rukia-air-u/manifest.json",url).href;
 const p=await browser.newPage();await p.goto(blank);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const {loadOriginalStockRukiaAirU}=await import(root+"original-stock-rukia-air-u.mjs");
  const {loadOriginalStockRukiaAirUAudio}=await import(root+"original-stock-rukia-air-u-audio.mjs");
  const art=await loadOriginalStockRukiaAirU(),audio=await loadOriginalStockRukiaAirUAudio();if(!art||!audio)return null;
  const ctx=new OffscreenCanvas(384,384).getContext("2d",{willReadFrequently:true});let n=0;
  for(let f=111;f<=132;f++){
   const c=art.find(f);ctx.clearRect(0,0,384,384);ctx.drawImage(art.image,c.sx,c.sy,c.sw,c.sh,192+c.x,192+c.y,c.width,c.height);
   const rgba=ctx.getImageData(0,0,384,384).data;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
  }
  const starts=[];for(const b of Object.values(audio.audio)){const node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  art.dispose();return {frames:22,pixels:n,starts};
 },root);
 assert(proof?.pixels>10000);assert.deepEqual(proof.starts,[[44100,2,25344],[22050,1,12691]]);
 const paths=["stock-rukia-air-u/manifest.json","stock-rukia-air-u/rukia.png","stock-rukia-air-u-audio/manifest.json","stock-rukia-air-u-audio/rukia-air-u-77.wav","stock-rukia-air-u-audio/rukia-air-u-82.wav"];
 for(const path of paths){
  const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));
  await b.goto(path===paths[0]?new URL("assets/stock-rukia-air-u-audio/manifest.json",url).href:blank);
  const loaded=await b.evaluate(async root=>{
   const {loadOriginalStockRukiaAirU}=await import(root+"original-stock-rukia-air-u.mjs");
   const {loadOriginalStockRukiaAirUAudio}=await import(root+"original-stock-rukia-air-u-audio.mjs");
   const art=await loadOriginalStockRukiaAirU(),audio=await loadOriginalStockRukiaAirUAudio();art?.dispose();return !!(art&&audio);
  },root);assert.equal(loaded,false,path);await b.close();
 }
 console.log(JSON.stringify({...proof,missing:paths.length}));
}finally{await browser.close();}
