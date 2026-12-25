import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"manifest.json","move.png","swing.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});
  if(bad)await p.route("**/naruto-ground-u/"+bad,r=>r.fulfill({status:200,body:"wrong",contentType:{"manifest.json":"application/json","move.png":"image/png","swing.wav":"audio/wav"}[bad]}));
  await p.goto(url.href);const out=await p.evaluate(async()=>{
   const api=await import("./core/original-naruto-ground-u.mjs"),pack=await api.loadOriginalNarutoGroundU();if(!pack)return null;
   const ctx=new OffscreenCanvas(192,200).getContext("2d",{willReadFrequently:true});
   const png=(f,b)=>{ctx.clearRect(0,0,192,200);if(!pack.draw(ctx,f,96,100,1,b))throw Error("source row");const bytes=ctx.getImageData(0,0,192,200).data;let n=0,h=0;for(const v of bytes){n+=v;h=(31*h+v)|0;}return n?h:null;};
   const actor=Array.from({length:25},(_,i)=>png(401+i,false)),bullet=Array.from({length:16},(_,i)=>png(1+i,true));
   const r={actor:actor.filter(Boolean).length,actorUnique:new Set(actor).size,bullet:bullet.filter(Boolean).length,bulletUnique:new Set(bullet.filter(Boolean)).size,geometry:[pack.spawn(80,200,1),pack.spawn(80,200,-1),pack.bulletArea(0,0,1),pack.bulletArea(0,0,-1)],sound:[pack.sound.length,pack.sound.sampleRate,pack.sound.getChannelData(0).some(v=>v!==0)],vo:pack.hitVO};
   pack.dispose();r.disposed=!api.isOriginalNarutoGroundU(pack)&&!pack.draw(ctx,401,0,0,1);return r;
  });
  if(bad)assert.equal(out,null);else{console.log(JSON.stringify(out));assert.equal(out.actor,25);assert.equal(out.actorUnique,9);assert.equal(out.bullet,15);assert.equal(out.bulletUnique,10);assert.deepEqual(out.sound,[11291,22050,true]);assert.equal(out.vo.power,20);assert.equal(out.disposed,true);assert.deepEqual(out.geometry.slice(0,2),[{x:83.05,y:146.1},{x:75.64999999999999,y:146.1}]);assert.equal(out.geometry[2].right,-out.geometry[3].left);}
  await p.close();
 }
}finally{await b.close();}
