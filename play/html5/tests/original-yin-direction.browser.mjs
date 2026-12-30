import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),group=process.env.BVN_YIN_SOURCE_DIRECTION??"direction-j",base=new URL(process.env.BVN_PREVIEW_URL);
assert(["direction-j","direction-u"].includes(group)&&["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yin.mjs",base).href);
 const v=await p.evaluate(async(group)=>{
  const {loadOriginalYinDirection,isOriginalYinDirection}=await import("./original-stock-yin.mjs"),pack=await loadOriginalYinDirection(group);
  if(!isOriginalYinDirection(pack,group))throw Error("missing direction pack");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=380;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true}),hits={},bodyEmpty=[],cueFrames={},sounds={},pixels=[],tints={};
  const tintFrames=group==="direction-j"?[365,367,373,375]:[457,464,465];
  for(const f of pack.frames){
   ctx.clearRect(0,0,800,380);if(!pack.draw(ctx,f,280,320,1))throw Error("source draw "+f);
   const data=ctx.getImageData(0,0,800,380).data;let n=0,cyan=0;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){n++;if(data[i+3]===255&&data[i+1]===255&&data[i+2]===255)cyan++;}
   pixels.push(n);if(tintFrames.includes(f))tints[f]=cyan;
   if(!pack.bodyArea(f,0,0,1))bodyEmpty.push(f);
   const id=pack.attackId(f),a=pack.attackArea(f,0,0,1),m=pack.attackArea(f,0,0,-1);
   if(id){if(!a||!m||Math.abs(a.x+a.width+m.x)>1e-8||Math.abs(a.width-m.width)>1e-8||a.height!==m.height||a.y!==m.y)throw Error("mirrored geometry "+f);(hits[id]??=[]).push(f);}
   else if(a||m)throw Error("unexpected attack "+f);
   const ids=pack.cueIds(f);if(ids.length)cueFrames[f]=ids;
   for(const n of ids)if(!sounds[n]){const q=pack.sound(n),audio=new OfflineAudioContext(q.numberOfChannels,q.length,q.sampleRate),src=audio.createBufferSource();src.buffer=q;src.connect(audio.destination);src.start();const pcm=await audio.startRendering();sounds[n]=[pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(x=>Math.abs(x)>.005)];}
  }
  const blank=(group==="direction-j"?[299,348,352,396]:[401,432,448,483,499,528]).every(f=>!pack.draw(ctx,f,280,320,1)&&!pack.attackArea(f,0,0,1));
  const mix=async(qs)=>{const len=Math.max(...qs.map(q=>Math.ceil(q.duration*44100))),ctx=new OfflineAudioContext(1,len,44100);for(const q of qs){const n=ctx.createBufferSource();n.buffer=q;n.connect(ctx.destination);n.start(0);}return (await ctx.startRendering()).getChannelData(0);};
  let overlap=0;if(group==="direction-j"){
   const a=pack.sound(57),b=pack.sound(48),[x,y,z]=await Promise.all([mix([a]),mix([b]),mix([a,b])]);
   for(let i=0;i<Math.min(x.length,y.length);i++)if(Math.abs(x[i])>.005&&Math.abs(y[i])>.005&&Math.abs(z[i]-x[i]-y[i])<1e-5)overlap++;
  }
  pack.dispose();return {frames:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],hits,bodyEmpty,cueFrames,sounds,tints,overlap,blank,disposed:!isOriginalYinDirection(pack)};
 },group);
 assert(v.blank&&v.disposed&&v.pixels[0]>0);
 if(group==="direction-j"){
  assert.equal(v.frames,91);
  assert.deepEqual(v.hits,{kj1:Array.from({length:28},(_,i)=>305+i),kj2:[365,366],kj21:[373,374]});assert.deepEqual(v.bodyEmpty,[359,360,361,362]);
  assert.deepEqual(v.cueFrames,{305:[57,48],...Object.fromEntries([308,311,314,317,320,323,326,329,331].map(f=>[f,[48]])),355:[153],367:[118],375:[118]});
  assert.deepEqual(v.sounds,{48:[8064,44100,1,true],57:[11688,22050,1,true],118:[8261,22050,1,true],153:[15342,22050,1,true]});assert(v.overlap>100&&[365,367,373,375].every(f=>v.tints[f]>0));
 }else{
  assert.equal(v.frames,92);assert.deepEqual(v.bodyEmpty,[]);assert.deepEqual(v.hits,{zh1:[406,407],zh12:[416,417],zh2:[465,466],zh3:[504,505,506],zh31:[511,512,513]});
  assert.deepEqual(v.cueFrames,{403:[176],406:[48],416:[48],457:[187],464:[192],502:[176],504:[48],512:[48]});
  assert.deepEqual(v.sounds,{48:[8064,44100,1,true],176:[9696,22050,1,true],187:[12832,22050,1,true],192:[19512,22050,1,true]});assert([464,465].every(f=>v.tints[f]>0));
 }
 for(const path of ["stock-yin-"+group+"/manifest.json","stock-yin-"+group+"/actor.png",group==="direction-j"?"stock-yin-direction-j/sound-153.wav":"stock-yin-direction-u/sound-192.wav",group==="direction-j"?"stock-yin-chain/sound-118.wav":"stock-yin-j1/sound-48.wav"]){
  let blocked=0;const route="**/assets/"+path;await p.route(route,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async g=>!(await(await import("./original-stock-yin.mjs")).loadOriginalYinDirection(g)),group)&&blocked>0,path);await p.unroute(route);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({...v,group,missing:4}));
}finally{await b.close();}
