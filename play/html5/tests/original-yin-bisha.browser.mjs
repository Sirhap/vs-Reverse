import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),group=process.env.BVN_YIN_BISHA_SOURCE??"neutral-bisha",base=new URL(process.env.BVN_PREVIEW_URL);
const specs={
 "neutral-bisha":{start:596,end:662,face:7807,bodyEmpty:[599,622],hits:{bs:[627,628,629]},cues:{602:[230],624:[231]},sounds:{230:[13976,22050,1,true],231:[32982,22050,1,true]},misses:["stock-yin-neutral-bisha/manifest.json","stock-yin-neutral-bisha/actor.png","stock-yin-neutral-bisha/face.png","stock-yin-neutral-bisha/sound-231.wav"]},
 "upper-bisha":{start:671,end:763,face:7807,bodyEmpty:[671,695],hits:{sbs:Array.from({length:37},(_,i)=>698+i),sbs1:Array.from({length:7},(_,i)=>735+i)},cues:{696:[187],701:[293]},sounds:{187:[12832,22050,1,true],293:[23040,22050,1,true]},misses:["stock-yin-upper-bisha/manifest.json","stock-yin-upper-bisha/actor.png","stock-yin-neutral-bisha/face.png","stock-yin-direction-u/sound-187.wav","stock-yin-upper-bisha/sound-293.wav"]},
 "super-bisha":{start:786,end:916,face:15354,bodyEmpty:[786,822],hits:{cbs1:Array.from({length:59},(_,i)=>823+i),cbs:[885,886,887]},cues:{790:[342],821:[187],823:[393]},sounds:{187:[12832,22050,1,true],342:[15859,22050,1,true],393:[71805,22050,1,true]},misses:["stock-yin-super-bisha/manifest.json","stock-yin-super-bisha/actor.png","stock-yin-super-bisha/face.png","stock-yin-super-bisha/sound-393.wav","stock-yin-direction-u/sound-187.wav"]},
};
const spec=specs[group];assert(spec&&["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yin.mjs",base).href);
 const v=await p.evaluate(async({group,start,end})=>{
  const O=await import("./original-stock-yin.mjs"),pack=await O.loadOriginalYinBisha(group);
  if(!O.isOriginalYinBisha(pack,group))throw Error("missing original Bisha");
  const canvas=document.createElement("canvas");canvas.width=1000;canvas.height=550;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const hits={},bodyEmpty=[],pixels=[],cueFrames={},sounds={},screen=[],alpha={},white={};
  const orig=ctx.drawImage;let current;
  ctx.drawImage=function(...args){if(this.globalCompositeOperation==="screen")screen.push(current);(alpha[current]??=new Set()).add(this.globalAlpha);return orig.apply(this,args);};
  for(const f of pack.frames){
   current=f;
   for(const face of [-1,1]){
    ctx.clearRect(0,0,1000,550);if(!pack.draw(ctx,f,500,450,face))throw Error("source draw "+f);
    const rgba=ctx.getImageData(0,0,1000,550).data;let n=0,bright=0;
    for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){n++;if(rgba[i]===255&&rgba[i+1]===255&&rgba[i+2]===255&&rgba[i+3]===255)bright++;}
    pixels.push(n);white[f]=Math.max(white[f]??0,bright);
   }
   const r=pack.bodyArea(f,0,0,1),l=pack.bodyArea(f,0,0,-1);if(!r&&!l)bodyEmpty.push(f);else if(!r||!l||Math.abs(r.x+r.width+l.x)>1e-8||Math.abs(r.width-l.width)>1e-8||r.height!==l.height||r.y!==l.y)throw Error("body mirror "+f);
   const id=pack.attackId(f),a=pack.attackArea(f,0,0,1),m=pack.attackArea(f,0,0,-1);
   if(id){if(!a||!m||Math.abs(a.x+a.width+m.x)>1e-8||Math.abs(a.width-m.width)>1e-8||a.height!==m.height||a.y!==m.y)throw Error("attack mirror "+f);(hits[id]??=[]).push(f);}
   else if(a||m)throw Error("unexpected attack "+f);
   const ids=pack.cueIds(f);if(ids.length)cueFrames[f]=ids;
   for(const n of ids)if(!sounds[n]){
    const q=pack.sound(n),a=new OfflineAudioContext(q.numberOfChannels,q.length,q.sampleRate),src=a.createBufferSource();src.buffer=q;src.connect(a.destination);src.start();
    const pcm=await a.startRendering();sounds[n]=[pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(x=>Math.abs(x)>.005)];
   }
  }
  const sourceFace=pack.face("cutin"),c=document.createElement("canvas");c.width=sourceFace.width;c.height=sourceFace.height;
  const faceCtx=c.getContext("2d",{willReadFrequently:true});faceCtx.drawImage(sourceFace,0,0);let opaque=0;
  for(let i=3,d=faceCtx.getImageData(0,0,c.width,c.height).data;i<d.length;i+=4)if(d[i]===255)opaque++;
  const blank=[start-1,end+1].every(f=>!pack.draw(ctx,f,500,450,1)&&!pack.attackArea(f,0,0,1)&&!pack.bodyArea(f,0,0,1));
  const foreign=!O.isOriginalYinBisha({...pack},group);pack.dispose();
  return {frames:pack.frames.length,draws:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],hits,bodyEmpty,cueFrames,sounds,
   face:[c.width,c.height,opaque],screen,alpha:Object.fromEntries(Object.entries(alpha).filter(([f,a])=>a.size>1||![1].includes([...a][0])).map(([f,a])=>[f,[...a]])),
   white:Object.fromEntries(Object.entries(white).filter(([f])=>[696,698,704,738,881,884,885,887,890].includes(+f))),blank,foreign,disposed:!O.isOriginalYinBisha(pack)};
 },{group,start:spec.start,end:spec.end});
 assert(v.blank&&v.foreign&&v.disposed&&v.pixels[0]>0);assert.equal(v.frames,spec.end-spec.start+1);assert.equal(v.draws,v.frames*2);
 assert.deepEqual(v.hits,spec.hits);assert.deepEqual(v.bodyEmpty,Array.from({length:spec.bodyEmpty[1]-spec.bodyEmpty[0]+1},(_,i)=>spec.bodyEmpty[0]+i));assert.deepEqual(v.face,[169,120,spec.face]);
 assert.deepEqual(v.cueFrames,spec.cues);assert.deepEqual(v.sounds,spec.sounds);
 if(group==="neutral-bisha")assert.deepEqual(v.screen,Array.from({length:16},(_,i)=>[626+i,626+i]).flat());
 else if(group==="upper-bisha"){assert.deepEqual(v.screen,[]);assert(v.alpha[696].includes(0)&&v.alpha[697].includes(28/256)&&v.alpha[704].includes(228/256)&&v.alpha[740].includes(205/256)&&v.alpha[744].includes(0));assert(v.white[698]>100);}
 else {assert.deepEqual(v.screen,[]);assert(v.white[885]>100&&v.white[885]>v.white[881]);}
 for(const part of spec.misses){
  let blocked=0;const url="**/assets/"+part;await p.route(url,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async g=>!(await(await import("./original-stock-yin.mjs")).loadOriginalYinBisha(g)),group)&&blocked>0,part);await p.unroute(url);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({...v,group,missing:spec.misses.length}));
}finally{await b.close();}
