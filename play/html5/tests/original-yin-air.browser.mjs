import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[],errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await page.goto(new URL("core/original-stock-yin.mjs",base).href);
 const v=await page.evaluate(async()=>{
  const {loadOriginalYinAir,isOriginalYinAir,loadOriginalYinFirstJ}=await import("./original-stock-yin.mjs");
  const p=await loadOriginalYinAir(),j=await loadOriginalYinFirstJ();if(!isOriginalYinAir(p)||!j)throw Error("source signatures");
  const c=document.createElement("canvas");c.width=500;c.height=400;const ctx=c.getContext("2d",{willReadFrequently:true}),hits={},cues={},pixels=[],tint={};
  const near=(a,b)=>Math.abs(a-b)<1e-7,mir=(a,b)=>a&&b&&near(a.x+a.width+b.x,0)&&near(a.width,b.width)&&near(a.height,b.height)&&near(a.y,b.y);
  for(const f of p.frames){
   for(const face of [-1,1]){
    ctx.clearRect(0,0,c.width,c.height);if(!p.draw(ctx,f,250,230,face))throw Error("missing source draw "+f);
    const d=ctx.getImageData(0,0,c.width,c.height).data;let n=0,cyan=0;for(let i=0;i<d.length;i+=4)if(d[i+3]){n++;if(d[i+1]>=209&&d[i+2]===255)cyan++;}
    pixels.push(n);if(f>=109&&f<=114)tint[f]=(tint[f]??0)+cyan;
   }
   const b=p.bodyArea(f,0,0,1),b2=p.bodyArea(f,0,0,-1);if(!mir(b,b2)||!near(b.x,-11.35)||!near(b.width,21529/65536*1319/20)||!near(b.height,72356/65536*810/20))throw Error("wrong body "+f);
   const id=p.attackId(f),a=p.attackArea(f,0,0,1),m=p.attackArea(f,0,0,-1);if(id){if(!mir(a,m))throw Error("bad marker");(hits[id]??=[]).push([f,a.x,a.y,a.width,a.height]);}else if(a||m)throw Error("unexpected hit");
   const ids=p.cueIds(f);if(ids.length)cues[f]=ids;
  }
  const pcm={},base48=j.sound(153).getChannelData(0),slice=p.sound(48).getChannelData(0);
  const suffix=slice.length===base48.length-5286&&slice.every((x,i)=>x===base48[i+5286]);
  for(const id of [48,57,60]){
   const q=p.sound(id),audio=new OfflineAudioContext(q.numberOfChannels,q.length,q.sampleRate),src=audio.createBufferSource();src.buffer=q;src.connect(audio.destination);src.start();const r=await audio.startRendering();
   pcm[id]=[r.length,r.sampleRate,r.numberOfChannels,r.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }
  const blank=[84,97,104,129].every(f=>!p.draw(ctx,f,250,230,1)&&!p.attackArea(f,0,0,1));
  const fake=!isOriginalYinAir({...p});p.dispose();j.dispose();
  return {frames:p.frames.length,pixels:[Math.min(...pixels),Math.max(...pixels)],tint,hits,cues,pcm,suffix,blank,fake,disposed:!isOriginalYinAir(p)};
 });
 assert.equal(v.frames,36);assert(v.pixels[0]>0&&v.suffix&&v.blank&&v.fake&&v.disposed);
 assert.deepEqual(v.hits.tk.map(x=>x[0]),[89,90]);assert.deepEqual(v.hits.tz.map(x=>x[0]),[109,110,111,112,113,114]);assert(v.hits.tz.every((x,i)=>Math.abs(x[1]-[31.35,31.35,71.35,71.35,91.35,91.35][i])<1e-7));assert(Object.values(v.tint).every(x=>x>0));
 assert.deepEqual(v.cues,{89:[48],109:[57],110:[60]});assert.deepEqual(v.pcm,{48:[2778,44100,1,true],57:[11688,22050,1,true],60:[12691,22050,1,true]});
 for(const path of ["stock-yin-air/manifest.json","stock-yin-air/actor.png","stock-yin-air/sound-60.wav","stock-yin-j1/sound-48.wav","stock-yin-direction-j/sound-57.wav"]){
  let blocked=0;const route="**/assets/"+path;await page.route(route,r=>{blocked++;return r.abort();});assert(await page.evaluate(async()=>!(await(await import("./original-stock-yin.mjs")).loadOriginalYinAir()))&&blocked>0,path);await page.unroute(route);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({...v,missing:5}));
}finally{await browser.close();}
