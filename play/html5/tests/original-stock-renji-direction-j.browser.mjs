import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,blank=new URL("assets/stock-renji-direction-j/manifest.json",url).href,p=await browser.newPage();await p.goto(blank);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),j1=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j1}),j=await api.loadOriginalRenjiDirectionJ({j23});
  if(!api.isOriginalRenjiDirectionJ(j))return null;
  const ctx=new OffscreenCanvas(512,300).getContext("2d",{willReadFrequently:true});let pixels=0,active=[],frames=0;
  for(const dir of [1,-1])for(const [lo,hi] of [[203,234],[248,282]])for(let f=lo;f<=hi;f++){
   ctx.clearRect(0,0,512,300);if(!j.draw(ctx,f,256,220,dir))throw Error("missing source frame");
   const rgba=ctx.getImageData(0,0,512,300).data;let n=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
   if(!n)throw Error("empty source frame");pixels+=n;frames++;
   const box=j.attackArea(f,256,220,dir);if(box)active.push({dir,f,box});
  }
  const starts=[];
  for(const f of [208,216,252,254]){const b=j.sound(f),node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  const reused=j23.sound(175),env=j.sound(216),ratio=()=>{
   let z=0,w=0;for(let i=0;i<env.length;i++){z+=Math.abs(env.getChannelData(0)[i]);w+=Math.abs(env.getChannelData(1)[i]);}return z/w;
  };
  const same112=j.sound(208)===reused,levels=ratio();j.dispose();j23.dispose();j1.dispose();
  return {frames,pixels,active,starts,same112,levels};
 },root);
 assert.equal(proof.frames,134);assert(proof.pixels>10000);
 for(const dir of [1,-1])assert.deepEqual(proof.active.filter(r=>r.dir===dir).map(r=>r.f),[217,218,219,220,259,260,261,262,263,264,265,266]);
 assert.deepEqual(proof.starts,[[44100,2,36864],[11025,2,9216],[44100,2,34560],[22050,1,23040]]);
 assert(proof.same112&&Math.abs(proof.levels-0x3e45/0x3f6c)<1e-6);
 const paths=["stock-renji-direction-j/manifest.json","stock-renji-direction-j/actor.png","stock-renji-direction-j/sound-137.wav","stock-renji-direction-j/sound-184.wav","stock-renji-direction-j/sound-187.wav","stock-renji-j23/sound-112.wav"];
 for(const path of paths){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(path===paths[0]?new URL("assets/stock-renji-j1/manifest.json",url).href:blank);
  const ok=await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),first=await a.loadOriginalRenjiFirstJ(),chain=await a.loadOriginalRenjiJ23({firstJ:first}),next=await a.loadOriginalRenjiDirectionJ({j23:chain});next?.dispose();chain?.dispose();first?.dispose();return !!next;},root);assert.equal(ok,false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:paths.length}));
}finally{await browser.close();}
