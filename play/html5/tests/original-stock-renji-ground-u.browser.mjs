import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-ground-u/manifest.json",url).href);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),j1=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j1}),u=await api.loadOriginalRenjiGroundU({j23});
  if(!api.isOriginalRenjiGroundU(u))return null;
  const ctx=new OffscreenCanvas(512,300).getContext("2d",{willReadFrequently:true});let pixels=0,active=[],frames=0;
  for(const dir of [1,-1])for(const [lo,hi] of [[294,316],[380,418]])for(let f=lo;f<=hi;f++){
   ctx.clearRect(0,0,512,300);if(!u.draw(ctx,f,256,220,dir))throw Error("missing source frame");
   const rgba=ctx.getImageData(0,0,512,300).data;let n=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
   if(!n)throw Error("empty source frame");pixels+=n;frames++;
   const box=u.attackArea(f,256,220,dir);if(box)active.push({dir,f,box});
  }
  const starts=[];
  for(const f of [297,299,381,383,391,397,405]){const b=u.sound(f),node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  const clip=u.sound(383),full=j1.sound(135);
  const identity=u.sound(297)===j23.sound(175)&&u.sound(299)===j23.sound(176)&&[391,397,405].every(f=>u.sound(f)===clip);
  const exact=Array.from(clip.getChannelData(0)).every((v,i)=>v===full.getChannelData(0)[i+5286]);
  u.dispose();j23.dispose();j1.dispose();return {frames,pixels,active,starts,identity,exact};
 },root);
 assert.equal(proof.frames,124);assert(proof.pixels>10000);
 for(const dir of [1,-1])assert.deepEqual(proof.active.filter(r=>r.dir===dir).map(r=>r.f),[301,302,...Array.from({length:28},(_,i)=>383+i)]);
 assert.deepEqual(proof.starts,[[44100,2,36864],[22050,2,8261],[44100,2,59904],...Array.from({length:4},()=>[44100,1,2778])]);
 assert(proof.identity&&proof.exact);
 const paths=["stock-renji-ground-u/manifest.json","stock-renji-ground-u/actor.png","stock-renji-ground-u/sound-296.wav","stock-renji-j1/sound-57.wav","stock-renji-j23/sound-73.wav","stock-renji-j23/sound-112.wav"];
 for(const path of paths){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(new URL("assets/stock-renji-direction-j/manifest.json",url).href);
  const ok=await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),first=await a.loadOriginalRenjiFirstJ(),chain=await a.loadOriginalRenjiJ23({firstJ:first}),u=await a.loadOriginalRenjiGroundU({j23:chain});u?.dispose();chain?.dispose();first?.dispose();return !!u;},root);assert.equal(ok,false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:paths.length}));
}finally{await browser.close();}
