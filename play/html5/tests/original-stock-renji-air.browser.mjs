import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-air/manifest.json",url).href);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),j1=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j1}),groundU=await api.loadOriginalRenjiGroundU({j23}),u=await api.loadOriginalRenjiAir({groundU});
  if(!api.isOriginalRenjiAir(u)||await api.loadOriginalRenjiAir({groundU:{...groundU}}))return null;
  const ctx=new OffscreenCanvas(512,300).getContext("2d",{willReadFrequently:true});let pixels=0,active=[],frames=0;
  for(const dir of [1,-1])for(const [lo,hi] of [[85,96],[101,119]])for(let f=lo;f<=hi;f++){
   ctx.clearRect(0,0,512,300);if(!u.draw(ctx,f,256,220,dir))throw Error("missing source frame");
   const rgba=ctx.getImageData(0,0,512,300).data;let n=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
   if(!n)throw Error("empty source frame");pixels+=n;frames++;
   if(!u.bodyArea(f,256,220,dir))throw Error("missing actual body");
   const box=u.attackArea(f,256,220,dir);if(box)active.push({dir,f,box});
  }
  const starts=[];
  for(const f of [87,101,107]){const b=u.sound(f),node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  const shared=[u.sound(87)===groundU.sound(383),u.sound(107)===j23.sound(176)];u.dispose();groundU.dispose();j23.dispose();j1.dispose();
  return {pixels,frames,active,starts,shared};
 },root);
 assert.equal(proof.frames,62);assert(proof.pixels>10000);
 assert.deepEqual(proof.starts,[[44100,1,2778],[44100,2,39168],[22050,2,8261]]);assert.deepEqual(proof.shared,[true,true]);
 for(const dir of [1,-1])assert.deepEqual(proof.active.filter(r=>r.dir===dir).map(r=>r.f),[89,90,91,92,107,108,109,110,111,112,113,114]);
 for(const right of proof.active.filter(r=>r.dir===1)){
  const left=proof.active.find(r=>r.dir===-1&&r.f===right.f);assert(Math.abs(right.box.x+right.box.width+left.box.x-512)<1e-8);
 }
 const bad=["stock-renji-air/manifest.json","stock-renji-air/actor.png","stock-renji-air/sound-66.wav","stock-renji-j23/sound-73.wav","stock-renji-j1/sound-57.wav"];
 for(const path of bad){const b=await browser.newPage();let blocked=0;await b.route("**/assets/"+path,r=>{blocked++;return r.fulfill({status:404,body:"missing"});});await b.goto(new URL("assets/stock-renji-ground-u/manifest.json",url).href);
  const ok=await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),j1=await a.loadOriginalRenjiFirstJ(),chain=await a.loadOriginalRenjiJ23({firstJ:j1}),groundU=await a.loadOriginalRenjiGroundU({j23:chain}),u=await a.loadOriginalRenjiAir({groundU});u?.dispose();groundU?.dispose();chain?.dispose();j1?.dispose();return !!u;},root);assert(blocked&&ok===false,path);await b.close();}
 console.log(JSON.stringify({...proof,active:proof.active.map(v=>[v.dir,v.f]),missing:bad.length}));
}finally{await browser.close();}
