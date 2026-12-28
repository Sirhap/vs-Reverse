import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),out=[];
  for(const [group,first,last,cues] of [["down-j",210,241,[217,219]],["up-j",246,282,[259,264]],["up-j-22",287,318,[291,294]],["u",333,360,[336,338]]]){
   const a=await m.loadOriginalKenpachiGround(group);if(!m.isOriginalKenpachiGround(a,group)||m.isOriginalKenpachiGround({...a},group))throw Error("source");
   const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),hits=[],pixels=[],bodyAbsent=[];
   for(let f=first;f<=last;f++){
    ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1))throw Error("frame");
    if(!a.bodyArea(f,400,300,1))bodyAbsent.push(f);
    const d=ctx.getImageData(0,0,800,600).data;let n=0;for(let i=3;i<d.length;i+=4)n+=Number(d[i]>0);pixels.push(n);
    const h=a.attackArea(f,400,300,1);if(h){const z=a.attackArea(f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");hits.push([f,a.attackLabel(f),h]);}
   }
   const audio=cues.map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels,a.soundSegment(f)]});
   a.dispose();if(m.isOriginalKenpachiGround(a,group))throw Error("retirement");out.push({group,hits,pixels,bodyAbsent,audio});
  }
  return out;
 });
 assert.deepEqual(r.map(q=>q.hits.map(h=>h[0])),[[217,218,219,220,221,223,224,225,226],[265,266],[295,296,297],[338,339,340,341,342,343,344,345,346,347]]);
 assert.deepEqual(r.map(q=>q.bodyAbsent),[[],[255,256,257,258,259,260,261],[],[]]);
 assert.deepEqual(r[1].pixels.map((v,i)=>v?null:i+246).filter(v=>v!==null),[255,256,257,258]);
 assert(r.filter(q=>q.group!=="up-j").every(q=>q.pixels.every(n=>n>100)));
 assert.deepEqual(r[0].audio.map(v=>v.slice(0,4)),[[217,12096,11025,1],[219,9792,11025,1]]);
 assert.equal(r[0].audio[1][4].offset,153/44100);assert.equal(r[0].audio[1][4].duration,9792/11025-153/44100);
 for(const q of r.slice(1,3))assert.deepEqual(q.audio.map(v=>v.slice(1,4)),[[6912,11025,1],[4130,11025,2]]);
 assert.deepEqual(r[3].audio.map(v=>v.slice(1,4)),[[8625,11025,1],[11466,11025,1]]);
 const misses=[["down-j","manifest.json"],["down-j","actor.png"],["down-j","sound-183.wav"],["down-j","sound-186.wav"],["up-j","manifest.json"],["up-j","actor.png"],["up-j","sound-68.wav"],["up-j","sound-71.wav"],["up-j-22","manifest.json"],["up-j-22","actor.png"],["u","manifest.json"],["u","actor.png"],["u","sound-227.wav"],["u","sound-232.wav"]];
 for(const [group,path] of misses){const pat="**/assets/stock-kenpachi-"+group+"/"+path;let n=0;await p.route(pat,r=>{n++;return r.abort()});assert(await p.evaluate(async group=>!(await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiGround(group)),group),path);assert(n);await p.unroute(pat);}
 console.log(JSON.stringify({groups:r.map(q=>({...q,pixels:[Math.min(...q.pixels),Math.max(...q.pixels)]})),missing:misses.length}));
}finally{await b.close()}
