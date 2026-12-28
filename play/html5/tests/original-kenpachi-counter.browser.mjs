import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),out=[];
  for(const [group,first,last,cues] of [["down-u",371,398,[373]],["down-u-21",407,434,[409]],["up-u",458,479,[461,462]]]){
   const a=await m.loadOriginalKenpachiGround(group);if(!m.isOriginalKenpachiGround(a,group))throw Error("source");
   const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),orig=ctx.drawImage,hits=[],bodyAbsent=[],pixels=[],blend=[];let f;
   ctx.drawImage=function(...args){if(this.globalCompositeOperation==="hard-light")blend.push(f);return orig.apply(this,args);};
   for(f=first;f<=last;f++){
    ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1))throw Error("frame");
    if(!a.bodyArea(f,400,300,1))bodyAbsent.push(f);
    const d=ctx.getImageData(0,0,800,600).data;let n=0;for(let i=3;i<d.length;i+=4)n+=Number(d[i]>0);pixels.push(n);
    const h=a.attackArea(f,400,300,1);if(h){const z=a.attackArea(f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");hits.push([f,a.attackLabel(f),h]);}
   }
   const audio=cues.map(f=>[f,a.soundCues(f).map(id=>{const q=a.sound(id);return [id,q.length,q.sampleRate,q.numberOfChannels,a.soundSegment(id)];})]);a.dispose();
   out.push({group,hits,pixels,bodyAbsent,blend,audio});
  }
  return out;
 });
 assert.deepEqual(r.map(q=>q.hits.map(h=>h[0])),[[],[409,410,411,412,413,414,415,416,417],[462,463,464]]);
 assert.deepEqual(r.map(q=>q.bodyAbsent),[[],Array.from({length:28},(_,i)=>i+407),[458,459,460,461]]);
 assert.equal(r[0].blend.length,0);assert(r[1].blend.includes(409)&&r[2].blend.includes(461));assert(r[1].blend.length>=20&&r[2].blend.length>=8);
 assert(r.every(q=>q.pixels.every(n=>n>100)));
 assert.deepEqual(r[1].audio,[[409,[[409,21888,11025,1,null],[4091,14023,11025,1,null]]]]);
 assert.equal(r[2].audio[1][1][0][4].offset,153/44100);
 let missing=0;for(const q of r)for(const path of ["manifest.json","actor.png",...({["down-u"]:["sound-243.wav"],["down-u-21"]:["sound-277.wav","sound-278.wav"],["up-u"]:["sound-183.wav","sound-186.wav"]}[q.group])]){
  const pat="**/assets/stock-kenpachi-"+q.group+"/"+path;let n=0;await p.route(pat,r=>{n++;return r.abort()});assert(await p.evaluate(async group=>!(await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiGround(group)),q.group),path);assert(n);missing++;await p.unroute(pat);
 }
 console.log(JSON.stringify({groups:r.map(q=>({...q,pixels:[Math.min(...q.pixels),Math.max(...q.pixels)]})),missing}));
}finally{await b.close()}
