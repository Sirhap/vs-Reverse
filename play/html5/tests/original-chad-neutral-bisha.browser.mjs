import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadNeutralBisha();if(!m.isOriginalChadNeutralBisha(a)||m.isOriginalChadNeutralBisha({...a}))throw Error("identity");
  const c=new OffscreenCanvas(800,600),ctx=c.getContext("2d",{willReadFrequently:true}),ink=()=>ctx.getImageData(0,0,800,600).data.filter((v,i)=>i%4===3&&v).length;
  let actors=[],shots=[];
  for(let f=559;f<=603;f++){ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1)||!a.bodyArea(f,400,300,1)||a.attackArea(f,400,300,1))throw Error("actor geometry");actors.push(ink());}
  for(let f=1;f<=13;f++){ctx.clearRect(0,0,800,600);if(!a.drawProjectile(ctx,f,400,300,1))throw Error("projectile");shots.push(ink());}
  const area=a.projectileArea(400,300,1),mirror=a.projectileArea(400,300,-1),cues=[572,578].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels]});
  const face=a.face("bisha");const cut=await import("./original-stock-bisha-cut-in.mjs"),pack=await cut.loadOriginalStockBishaCutIn(),painter=cut.createStockBishaCutInPainter(pack,a);
  if(!painter?.draw(ctx,cut.startStockBishaCutIn(400,600,1)))throw Error("cut-in");
  a.dispose();return {actors,shots,area,mirror,cues,face:[face.width,face.height],revoked:!m.isOriginalChadNeutralBisha(a)};
 });
 assert(r.actors.every(n=>n>100));assert(r.shots.every(n=>n>100));assert.equal(r.actors.length,45);
 assert(Math.abs(r.area.width-170.132)<.002);assert(Math.abs(r.area.height-132.877)<.002);assert(Math.abs(r.area.x+r.mirror.x+r.area.width-800)<1e-8);
 assert.deepEqual(r.cues,[[572,50688,44100,1],[578,22932,22050,1]]);assert(r.revoked);
 for(const path of ["stock-chad-neutral-bisha/manifest.json","stock-chad-neutral-bisha/actor.png","stock-chad-neutral-bisha/face.png","stock-chad-neutral-bisha/projectile.png","stock-chad-neutral-bisha/sound-300.wav","stock-chad-ground-u/sound-86.wav"]){const pattern="**/assets/"+path;let n=0;await p.route(pattern,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadNeutralBisha())),path);assert(n);await p.unroute(pattern);}
 console.log(JSON.stringify({actors:r.actors.length,shotRange:[Math.min(...r.shots),Math.max(...r.shots)],area:r.area,cues:r.cues,missing:6}));
}finally{await b.close();}
