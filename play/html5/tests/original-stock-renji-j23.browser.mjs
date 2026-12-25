import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,blank=new URL("assets/stock-renji-j23/manifest.json",url).href,p=await browser.newPage();await p.goto(blank);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),j1=await api.loadOriginalRenjiFirstJ(),j=await api.loadOriginalRenjiJ23({firstJ:j1});
  if(!api.isOriginalRenjiJ23(j))return null;
  const ctx=new OffscreenCanvas(512,300).getContext("2d",{willReadFrequently:true});let pixels=0,active=[],frames=0;
  for(const dir of [1,-1])for(const [lo,hi] of [[150,168],[173,198]])for(let f=lo;f<=hi;f++){
   ctx.clearRect(0,0,512,300);if(!j.draw(ctx,f,256,220,dir))throw Error("missing source frame");
   const rgba=ctx.getImageData(0,0,512,300).data;let n=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
   if(!n)throw Error("empty source frame");pixels+=n;frames++;
   const box=j.attackArea(f,256,220,dir);if(box)active.push({dir,f,box});
  }
  const starts=[];
  for(const f of [154,175,176,182]){const b=j.sound(f),node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  const mono=j1.sound(135),env=j.sound(176),ratio=()=>{
   let z=0,w=0;for(let i=0;i<env.length;i++){z+=Math.abs(env.getChannelData(0)[i]);w+=Math.abs(env.getChannelData(1)[i]);}return z/w;
  };
  const same57=j.sound(154)===mono,same73=j.sound(176)===j.sound(182),levels=ratio();j.dispose();j1.dispose();
  return {frames,pixels,active,starts,same57,same73,levels};
 },root);
 assert.equal(proof.frames,90);assert(proof.pixels>10000);
 for(const dir of [1,-1])assert.deepEqual(proof.active.filter(r=>r.dir===dir).map(r=>r.f),[154,155,177,178,183,184]);
 assert.deepEqual(proof.starts,[[44100,1,8064],[44100,2,36864],[22050,2,8261],[22050,2,8261]]);
 assert(proof.same57&&proof.same73&&Math.abs(proof.levels-0x4f91/0x50b9)<1e-6);
 const paths=["stock-renji-j23/manifest.json","stock-renji-j23/actor.png","stock-renji-j23/sound-73.wav","stock-renji-j23/sound-112.wav","stock-renji-j1/sound-57.wav"];
 for(const path of paths){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(path===paths[0]?new URL("assets/stock-renji-j1/manifest.json",url).href:blank);
  const ok=await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),first=await a.loadOriginalRenjiFirstJ(),next=await a.loadOriginalRenjiJ23({firstJ:first});first?.dispose();next?.dispose();return !!next;},root);assert.equal(ok,false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:paths.length}));
}finally{await browser.close();}
