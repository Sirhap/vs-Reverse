// Signed Type9 defense #828, shared original #26 PCM, exact appearance/removal.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const target=new URL("core/original-stock-shock-guard.mjs",url);
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(target.href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalShockGuard,isOriginalShockGuard}=await import(location.href),g=await loadOriginalShockGuard();
  if(!isOriginalShockGuard(g)||isOriginalShockGuard({...g}))throw Error("ownership");
  const cv=document.createElement("canvas"),ctx=cv.getContext("2d");cv.width=450;cv.height=300;
  const cells=new Set(),frames=[];
  for(let age=0;age<15;age++){
   const q=g.read(age),c=q?.cell;if(!q||q.symbol!==828||q.blendMode!=="add")throw Error("source frame");
   ctx.clearRect(0,0,450,300);ctx.globalCompositeOperation="lighter";
   ctx.drawImage(q.image,c.sx,c.sy,c.sw,c.sh,225+c.x,150+c.y,c.sw,c.sh);
   const rgba=ctx.getImageData(0,0,450,300).data;
   const count=rgba.filter((x,i)=>i%4===3&&x).length;
   if(!count)throw Error("empty source guard");
   cells.add(c.sx+":"+c.sy);frames.push(count);
  }
  const end=g.read(15),audio=[g.audio.sampleRate,g.audio.numberOfChannels,g.audio.length];g.dispose();
  return {cells:cells.size,frames,end,audio,disposed:!isOriginalShockGuard(g)&&g.read(0)===null};
 });
 assert.equal(result.end,null);assert.equal(result.cells,8);assert.deepEqual(result.audio,[22050,1,14842]);assert(result.disposed);
 assert.equal(result.frames.length,15);
 for(const path of ["stock-shock-guard/manifest.json","stock-shock-guard/guard.png","stock-heavy-guard/guard.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.fulfill({contentType:path.endsWith("png")?"image/png":path.endsWith("wav")?"audio/wav":"application/json",body:"tampered"}));await q.goto(target.href);
  assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalShockGuard()),null);await q.close();
 }
 console.log(JSON.stringify(result));
}finally{await b.close();}
