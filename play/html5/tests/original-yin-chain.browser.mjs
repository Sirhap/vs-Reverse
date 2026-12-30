import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yin.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalYinChain,isOriginalYinChain}=await import("./original-stock-yin.mjs"),pack=await loadOriginalYinChain();
  if(!isOriginalYinChain(pack))throw Error("unsigned original Gin chain");
  const canvas=document.createElement("canvas");canvas.width=280;canvas.height=210;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),hits={},pixels=[],tints={};
  for(const f of pack.frames){
   ctx.clearRect(0,0,280,210);if(!pack.draw(ctx,f,120,160,1))throw Error("missing authored row "+f);
   const data=ctx.getImageData(0,0,280,210).data;let count=0,gray=0,cyan=0;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){count++;if(data[i+3]===255&&data[i]===51&&data[i+1]===51&&data[i+2]===51)gray++;
    if(data[i+3]===255&&data[i]>=51&&data[i+1]===255&&data[i+2]===255)cyan++;}
   pixels.push(count);if([182,208,235,270].includes(f))tints[f]=[gray,cyan];
   const id=pack.attackId(f),a=pack.attackArea(f,0,0,1),m=pack.attackArea(f,0,0,-1);
   if(id){if(!a||!m||Math.abs(a.x+a.width+m.x)>1e-8||a.width!==m.width||a.height!==m.height||a.y!==m.y)throw Error("bad mirrored marker "+f);(hits[id]??=[]).push(f);}
   else if(a||m)throw Error("un-authored hit");
  }
  const pcm={},overlap={};
  const render=async(buffers,length)=>{const ctx=new OfflineAudioContext(1,length,44100);for(const src of buffers){const n=ctx.createBufferSource();n.buffer=src;n.connect(ctx.destination);n.start(0);}return (await ctx.startRendering()).getChannelData(0);};
  for(const f of [182,209,235,270,272]){
   const ids=pack.cueIds(f),sounds=ids.map(id=>pack.sound(id));
   pcm[f]=ids.map((id,i)=>[id,sounds[i].length,sounds[i].sampleRate,sounds[i].numberOfChannels,sounds[i].getChannelData(0).some(v=>Math.abs(v)>.005)]);
   if(sounds.length===2){
    const len=Math.max(...sounds.map(q=>Math.ceil(q.duration*44100))),[a,z,mix]=await Promise.all([render([sounds[0]],len),render([sounds[1]],len),render(sounds,len)]);
    let both=0,sum=0;for(let i=0;i<len;i++)if(Math.abs(a[i])>.005&&Math.abs(z[i])>.005){both++;sum=Math.max(sum,Math.abs(mix[i]-(a[i]+z[i])));}
    overlap[f]=[both,sum];
   }
  }
  const blank=[179,200,205,228,231,259,265,290].every(f=>!pack.draw(ctx,f,120,160,1)&&!pack.attackArea(f,0,0,1));
  pack.dispose();return {hits,pixels,tints,pcm,overlap,blank,disposed:!isOriginalYinChain(pack)};
 });
 assert.equal(result.pixels.length,93);assert(result.pixels.every(n=>n>0)&&result.blank&&result.disposed);
 assert.deepEqual(result.hits,{k2:[182,183],k3:[208,209],k4:[236,237],k5:[270,271,272,273]});
 assert(result.tints[182][0]>0&&[208,235,270].every(f=>result.tints[f][1]>0),JSON.stringify(result.tints));
 assert.deepEqual(result.pcm,{182:[[48,8064,44100,1,true]],209:[[93,3348,22050,1,true],[48,8064,44100,1,true]],235:[[104,5156,22050,1,true],[48,8064,44100,1,true]],270:[[115,9954,22050,1,true]],272:[[118,8261,22050,1,true]]});
 assert(Object.values(result.overlap).every(([both,err])=>both>100&&err<1e-5));
 for(const path of ["stock-yin-chain/manifest.json","stock-yin-chain/actor.png","stock-yin-chain/sound-93.wav","stock-yin-j1/sound-48.wav"]){
  const route="**/assets/"+path;let blocked=0;await p.route(route,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-yin.mjs")).loadOriginalYinChain()))&&blocked>0,path);await p.unroute(route);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...result,pixels:[Math.min(...result.pixels),Math.max(...result.pixels)],missing:4}));
}finally{await b.close();}
