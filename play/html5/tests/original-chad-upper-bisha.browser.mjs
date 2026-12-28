import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadUpperBisha();if(!m.isOriginalChadUpperBisha(a)||m.isOriginalChadUpperBisha({...a}))throw Error("identity");
 const c=new OffscreenCanvas(800,600),ctx=c.getContext("2d",{willReadFrequently:true}),body=[],hits=[],pixels=[];
 for(let f=628;f<=692;f++){ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1))throw Error("draw");const d=ctx.getImageData(0,0,800,600).data;pixels.push(d.filter((v,i)=>i%4===3&&v).length);
 if(a.bodyArea(f,400,300,1))body.push(f);const h=a.attackArea(f,400,300,1);if(h){const z=a.attackArea(f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");hits.push([f,a.attackLabel(f),h]);}}
 const cues=[643,649,653,657].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels]});
 const cut=await import("./original-stock-bisha-cut-in.mjs"),p=await cut.loadOriginalStockBishaCutIn();if(!cut.createStockBishaCutInPainter(p,a)?.draw(ctx,cut.startStockBishaCutIn(400,600,1)))throw Error("face");a.dispose();return {body,hits,pixels,cues,revoked:!m.isOriginalChadUpperBisha(a)};
 });
 assert(r.pixels.every(x=>x>100));assert.equal(r.body.length,49);assert.deepEqual(r.hits.map(h=>h.slice(0,2)),[[649,"sbs1atm"],[650,"sbs1atm"],[653,"sbs1atm"],[654,"sbs1atm"],[657,"sbsatm"],[658,"sbsatm"]]);assert.deepEqual(r.cues,[[643,34560,44100,1],[649,22932,22050,1],[653,22932,22050,1],[657,22932,22050,1]]);assert(r.revoked);
 for(const path of ["stock-chad-upper-bisha/manifest.json","stock-chad-upper-bisha/actor.png","stock-chad-upper-bisha/sound-358.wav","stock-chad-neutral-bisha/face.png","stock-chad-ground-u/sound-86.wav"]){const pattern="**/assets/"+path;let n=0;await p.route(pattern,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadUpperBisha())),path);assert(n);await p.unroute(pattern);}
 console.log(JSON.stringify({body:r.body.length,hits:r.hits.filter((_,i)=>i%2===0),pixels:[Math.min(...r.pixels),Math.max(...r.pixels)],cues:r.cues,missing:5}));
}finally{await b.close()}
