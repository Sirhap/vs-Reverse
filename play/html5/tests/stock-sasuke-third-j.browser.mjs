// Original ordinary Sasuke J3 source assets and clock; normal Mode40 has its own acceptance.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-third-j.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeThirdJ,isOriginalSasukeThirdJ}=await import(location.href);
  const pack=await loadOriginalSasukeThirdJ(),second=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ();
  const {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJGeometry,readSasukeFirstJHit}=await import("./stock-sasuke-first-j.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs");
  if(!isOriginalSasukeThirdJ(pack)||!second)throw Error("source packs");
  const m=await fetch("../assets/stock-sasuke-third-j/manifest.json").then(r=>r.json());
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=180;const ctx=canvas.getContext("2d");
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeFirstJ(createStockWalk("sasuke",{x:400,y:140,facing}),{attack:true},{grounded:true,alive:true}),tick=0;
   const events=[],hits=[],frames=[],cels=new Map(),motion=[];
   while(s.pose!=="idle"){
    s=stepSasukeFirstJ(s,{animation:++tick%2===0,input:{attack:true},chainPack:second,j3Pack:pack});
    if(s.actionLabel!=="砍3"||tick%2)continue;
    frames.push(s.frame);motion.push([s.frame,s.vecX,s.dampingX]);
    ctx.clearRect(0,0,800,180);
    if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,180).data.some((v,i)=>i%4===3&&v>0))throw Error("empty J3 pose "+s.frame);
    const id=m.shapes[s.frame-224],cell=m.cells[id];
    if(!cels.has(id)){
     const orig=ctx.drawImage.bind(ctx);
     ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,180);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
     pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
     const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
     const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
     if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.set(id,pin);
    }
    if(s.soundId){const b=pack.sound(s.soundId);events.push([s.frame,s.soundId,b.numberOfChannels,b.length]);}
    const g=readSasukeFirstJGeometry(s)?.attack;
    if(g){const h=readSasukeFirstJHit(s,g);if(readSasukeFirstJHit({...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,idle:s.frame});
  }
  pack.dispose();second.dispose();return {results,disposed:!isOriginalSasukeThirdJ(pack)&&!pack.draw(ctx,224,0,0,1)};
 });
 assert(proof.disposed);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:22},(_,i)=>225+i));assert.equal(r.idle,1);assert.equal(r.shapes,8);
  assert.deepEqual(r.events,[[228,115,2,17280],[229,118,2,8261]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hurtTime]),[230,231,232].map(f=>[f,"k3",80,8,500]));
  assert.deepEqual(r.motion.find(v=>v[0]===227),[227,16*r.facing,1.6]);assert(Math.abs(r.motion.find(v=>v[0]===240)[1])<1e-10);
 }
 for(const file of ["manifest.json","third-j.png","sound-115.wav","sound-118.wav"]){
  const q=await browser.newPage({serviceWorkers:"block"});await q.route("**/stock-sasuke-third-j/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-third-j.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeThirdJ()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await browser.close();}
