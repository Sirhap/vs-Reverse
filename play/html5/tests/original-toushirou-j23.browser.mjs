import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname)&&!base.search&&!base.hash);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [j,one,other]=await Promise.all([M.loadOriginalToushirouJ23(),M.loadOriginalToushirouFirstJ(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouJ23(j)||M.isOriginalToushirouJ23(one)||M.isOriginalToushirouJ23(other)||M.isOriginalToushirouJ23({...j}))throw Error("wrong source brand");
  const canvas=document.createElement("canvas");canvas.width=280;canvas.height=240;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),pixels=[],hits=[],areas={},bodyMoves=[];
  for(const f of [...Array.from({length:24},(_,i)=>168+i),...Array.from({length:21},(_,i)=>193+i)]){
   for(const face of [1,-1]){
    ctx.clearRect(0,0,280,240);if(!j.draw(ctx,f,135,180,face))throw Error("undrawn source "+f);
    pixels.push(ctx.getImageData(0,0,280,240).data.filter((v,i)=>i%4===3&&v>0).length);
   }
   const a=j.attackArea(f,0,0,1),flip=j.attackArea(f,0,0,-1),body=j.bodyArea(f,0,0,1),mir=j.bodyArea(f,0,0,-1);
   if(!body||Math.abs(body.x+body.width+mir.x)>1e-8||body.height!==mir.height||body.y!==mir.y)throw Error("invalid body "+f);
   if([168,172,193,196].includes(f))bodyMoves.push([body.x,body.width]);
   if(a){hits.push(f);areas[f]=[a.x,a.y,a.width,a.height];if(!flip||Math.abs(a.x+a.width+flip.x)>1e-8||a.width!==flip.width||a.height!==flip.height||a.y!==flip.y)throw Error("invalid hit mirror");}else if(flip)throw Error("phantom hit");
  }
  const render=async src=>{
   const c=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=c.createBufferSource();n.buffer=src;n.connect(c.destination);n.start();
   return c.startRendering();
  };
  const pcm=[];
  for(const f of [172,194,195]){
   const src=j.sound(f),out=await render(src),channels=Array.from({length:out.numberOfChannels},(_,k)=>out.getChannelData(k));
   pcm.push([out.length,out.sampleRate,out.numberOfChannels,channels.every(a=>a.some(v=>Math.abs(v)>.005))]);
   if(f===195){
    let n=0,err=0;for(let i=0;i<out.length;i++)if(Math.abs(channels[0][i])>.005){n++;err=Math.max(err,Math.abs(channels[1][i]-channels[0][i]*20665/20369));}
    if(n<100||err>1e-6)throw Error("missing original stereo envelope");
   }
  }
  const shared=j.sound(172).getChannelData(0),original=one.sound(152).getChannelData(0);
  const reuse=shared.length===original.length&&shared.every((v,i)=>v===original[i]);
  const blank=[167,192,214].every(f=>!j.draw(ctx,f,135,180,1)&&!j.bodyArea(f,0,0,1)&&!j.attackArea(f,0,0,1));
  const soundSilence=[168,173,193,196,214].every(f=>j.sound(f)===null);
  j.dispose();one.dispose();other.dispose();
  return {hits,areas,bodyMoves,pcm,reuse,blank,soundSilence,pixels:[pixels.length,Math.min(...pixels),Math.max(...pixels)],disposed:!M.isOriginalToushirouJ23(j)};
 });
 assert.deepEqual(result.hits,[172,173,196,197]);
 for(const f of [172,173,196,197]){
  const reference=f<190?[-10.55,-71.88397216796875,66.74901580810547,72.90367457270622]:[-18.5,-82.94172821044921,83.24456634521485,77.54549546493217];
  result.areas[f].forEach((v,i)=>assert(Math.abs(v-reference[i])<1e-8));
 }
 assert.equal(result.pixels[0],90);assert(result.pixels[1]>0&&result.blank&&result.soundSilence&&result.reuse&&result.disposed);
 assert(new Set(result.bodyMoves.map(q=>q.join())).size>1);
 assert.deepEqual(result.pcm,[[8064,44100,1,true],[19010,22050,2,true],[4130,11025,2,true]]);
 for(const f of ["stock-toushirou-j23/manifest.json","stock-toushirou-j23/actor.png","stock-toushirou-j23/sound-59.wav","stock-toushirou-j23/sound-129.wav","stock-toushirou-j1/sound-48.wav"]){
  const target="**/assets/"+f;let blocked=0;await p.route(target,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouJ23()))&&blocked===1,f);
  await p.unroute(target);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...result,missing:5}));
}finally{await b.close();}
