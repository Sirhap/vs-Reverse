import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-down-u/manifest.json",url).href);
 await p.evaluate(()=>{document.body.replaceChildren();const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
 await p.locator("button").click();
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),j1=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j1}),u=await api.loadOriginalRenjiDownU({j23});
  if(!api.isOriginalRenjiDownU(u))return null;
  const ctx=new OffscreenCanvas(600,360).getContext("2d",{willReadFrequently:true}),ink=()=>{let n=0;const p=ctx.getImageData(0,0,600,360).data;for(let i=3;i<p.length;i+=4)if(p[i])n++;return n;};
  let pixels=0,childPixels=0,actorFrames=0,childFrames=0,blank=0,active=[];
  for(const dir of [1,-1]){
   for(let f=331;f<364;f++){
    ctx.clearRect(0,0,600,360);if(!u.draw(ctx,f,300,260,dir)||u.attackArea(f,300,260,dir)||!u.bodyArea(f,300,260,dir))throw Error("invalid actor source");
    const n=ink();if(!n)throw Error("empty actor");pixels+=n;actorFrames++;
   }
   for(let f=1;f<36;f++){
    ctx.clearRect(0,0,600,360);if(!u.drawDetached(ctx,f,300,260+u.detachedSpawnOffsetY,dir))throw Error("invalid detached frame");
    const n=ink();childFrames++;if(f<23){if(!n)throw Error("empty detached frame");childPixels+=n;}else {if(n)throw Error("invented original blank child");blank++;}
    const r=u.detachedAttackArea(f,300,260+u.detachedSpawnOffsetY,dir);if(r)active.push({dir,f,r});
   }
   if(u.drawDetached(ctx,36,300,260,dir)||u.detachedAttackArea(36,300,260,dir))throw Error("removed attacker drawn");
  }
  const starts=[];for(const f of [333,336]){const b=u.sound(f),node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();starts.push([b.sampleRate,b.numberOfChannels,b.length]);}
  const same=u.sound(336)===j23.sound(176),offset=u.detachedSpawnOffsetY;u.dispose();j23.dispose();j1.dispose();
  return {pixels,childPixels,actorFrames,childFrames,blank,active,starts,same,offset};
 },root);
 assert.equal(proof.actorFrames,66);assert.equal(proof.childFrames,70);assert.equal(proof.blank,26);assert(proof.pixels>10000&&proof.childPixels>10000);
 for(const dir of [1,-1])assert.deepEqual(proof.active.filter(r=>r.dir===dir).map(r=>r.f),[5,6,7]);
 assert.deepEqual(proof.starts,[[44100,2,71424],[22050,2,8261]]);assert(proof.same);assert(Math.abs(proof.offset+1.15)<1e-9);
 const paths=["stock-renji-down-u/manifest.json","stock-renji-down-u/actor.png","stock-renji-down-u/sound-248.wav","stock-renji-j23/sound-73.wav"];
 for(const path of paths){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(new URL("assets/stock-renji-ground-u/manifest.json",url).href);
  const ok=await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),first=await a.loadOriginalRenjiFirstJ(),chain=await a.loadOriginalRenjiJ23({firstJ:first}),u=await a.loadOriginalRenjiDownU({j23:chain});u?.dispose();chain?.dispose();first?.dispose();return !!u;},root);assert.equal(ok,false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:paths.length}));
}finally{await browser.close();}
