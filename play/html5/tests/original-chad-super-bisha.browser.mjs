import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadSuperBisha();if(!m.isOriginalChadSuperBisha(a)||m.isOriginalChadSuperBisha({...a}))throw Error("identity");
 const c=new OffscreenCanvas(800,600),ctx=c.getContext("2d",{willReadFrequently:true}),body=[],hits=[],check=[],pixels=[],blends=[];
 const original=ctx.drawImage.bind(ctx);ctx.drawImage=function(...x){blends.push(this.globalCompositeOperation);return original(...x)};
 for(let f=723;f<=826;f++){ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1,Math.max(0,f-772)))throw Error("draw");const d=ctx.getImageData(0,0,800,600).data;pixels.push(d.filter((v,i)=>i%4===3&&v).length);
 if(a.bodyArea(f,400,300,1))body.push(f);for(const [fn,arr] of [["attackArea",hits],["checkerArea",check]]){const h=a[fn](f,400,300,1);if(h){const z=a[fn](f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");arr.push([f,a.attackLabel(f),h]);}}}
 const cues=[742,770].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels]});
 if(!a.draw(ctx,742,400,300,-1,0,true))throw Error("shadow");
 const cut=await import("./original-stock-bisha-cut-in.mjs"),p=await cut.loadOriginalStockBishaCutIn();if(!cut.createStockBishaCutInPainter(p,a)?.draw(ctx,cut.startStockBishaCutIn(400,600,1)))throw Error("face");a.dispose();return {body,hits,check,pixels,cues,screen:blends.filter(x=>x==="screen").length,revoked:!m.isOriginalChadSuperBisha(a)};
 });
 assert(r.pixels.every(x=>x>100));assert.equal(r.body.length,87);assert.deepEqual(r.hits.map(h=>h.slice(0,2)),[[772,"cbsatm"],[773,"cbsatm"],[782,"cbs1atm"],[783,"cbs1atm"],[784,"cbs1atm"]]);assert.deepEqual(r.check.map(h=>h[0]),Array.from({length:25},(_,i)=>742+i));assert(r.check.every(h=>h[1]===null));assert.equal(r.screen,12);assert.deepEqual(r.cues,[[742,34560,44100,1],[770,108288,44100,1]]);assert(r.revoked);
 for(const path of ["stock-chad-super-bisha/manifest.json","stock-chad-super-bisha/actor.png","stock-chad-super-bisha/shadow.png","stock-chad-super-bisha/sound-435.wav","stock-chad-neutral-bisha/face.png","stock-chad-upper-bisha/sound-358.wav"]){const pattern="**/assets/"+path;let n=0;await p.route(pattern,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadSuperBisha())),path);assert(n);await p.unroute(pattern);}
 console.log(JSON.stringify({body:r.body.length,hits:r.hits,checker:r.check[0],screen:r.screen,pixels:[Math.min(...r.pixels),Math.max(...r.pixels)],cues:r.cues,missing:6}));
}finally{await b.close()}
