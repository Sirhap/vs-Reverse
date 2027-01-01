import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),errors=[],external=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs");
  const [pack,first,chain,enc]=await Promise.all([m.loadOriginalJuggoAir(),m.loadOriginalJuggoFirstJ(),m.loadOriginalJuggoChain(),m.loadOriginalJuggoEncounter()]);
  if(!m.isOriginalJuggoAir(pack)||m.isOriginalJuggoAir(chain))throw Error("wrong pack");
  const can=document.createElement("canvas");can.width=320;can.height=240;document.body.replaceChildren(can);
  const ctx=can.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage,rows=[];let stamps=[];
  ctx.drawImage=function(...a){stamps.push([...a.slice(1,5),this.getTransform().a,this.getTransform().b,this.getTransform().c]);return draw.apply(this,a);};
  for(let f=71;f<=119;f++){
   const poses=[];for(const face of [1,-1]){
    stamps=[];ctx.clearRect(0,0,320,240);if(!pack.draw(ctx,f,160,150,face))throw Error("missing "+f);
    const px=ctx.getImageData(0,0,320,240).data;let n=0,left=320,right=0;
    for(let k=3;k<px.length;k+=4)if(px[k]){n++;const x=(k>>2)%320;left=Math.min(left,x);right=Math.max(right,x);}
    poses.push({n,left,right,stamps,hit:pack.attackArea(f,160,150,face),body:pack.bodyArea(f,160,150,face),id:pack.attackId(f)});
   }rows.push(poses);
  }
  const audio={};for(let f=71;f<=119;f++)if(pack.sound(f)){
   const b=pack.sound(f),dst=new OfflineAudioContext(b.numberOfChannels,b.length,b.sampleRate),s=dst.createBufferSource();s.buffer=b;s.connect(dst.destination);s.start();
   const rendered=await dst.startRendering(),shared=f===77?enc.sound(1154):f===79||f===84?first.sound(121):chain.sound(f===98?164:167);
   if(!shared)throw Error("missing reference cue at "+f);
   for(let ch=0;ch<b.numberOfChannels;ch++){
    const pcm=rendered.getChannelData(ch),ref=shared.getChannelData(ch);
    if(!pcm.some(x=>Math.abs(x)>.005)||!pcm.every((x,i)=>x===ref[i]))throw Error("wrong PCM "+f+"/"+ch);
   }audio[f]=[b.length,b.sampleRate,b.numberOfChannels];
  }
  for(const f of [70,120])if(pack.draw(ctx,f,0,0,1)||pack.bodyArea(f,0,0,1)||pack.sound(f))throw Error("escaped scope");
  pack.dispose();first.dispose();chain.dispose();enc.dispose();if(m.isOriginalJuggoAir(pack))throw Error("expired seal");
  return {rows,audio};
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
 const mark=(v,face,[sx,sy,tx,ty])=>{const x=(tx-13)/20,w=sx/65536*1319/20;
  near(v.x,160+(face===1?x:-x-w));near(v.y,150-478/20+ty/20*65582/65536);near(v.width,w);near(v.height,sy/65536*810/20*65582/65536);};
 const overlay=f=>f>=79&&f<=81||f>=84&&f<=86||f>=101&&f<=107;
 const symbols=new Set();let previous=null;
 for(const [i,poses] of result.rows.entries()){
  const f=i+71,tk=f>=80&&f<=85,tz=f>=101&&f<=103;
  const cell=poses[0].stamps[0].slice(0,4).join();symbols.add(cell);
  assert.equal(previous!==cell,[71,79,81,84,86,97,101,104].includes(f));previous=cell;
  assert(Math.abs(poses[0].left+poses[1].right-319)<=1&&Math.abs(poses[0].right+poses[1].left-319)<=1);
  for(const [j,v] of poses.entries()){const face=j?-1:1;
   assert(v.n>0);assert.equal(v.stamps.length,overlay(f)?2:1);
   if(overlay(f)){const a=v.stamps[1];assert.notEqual(a[5],0);assert.notEqual(a[6],0);}
   mark(v.body,face,[22003,90467,-226,-658]);assert.equal(v.id,tk?"tk":tz?"tz":null);
   if(tk||tz)mark(v.hit,face,tk?[50027,48692,65,-400]:[38787,119652,107,-1019]);else assert.equal(v.hit,null);
  }
 }
 assert.equal(symbols.size,8);
 assert.deepEqual(result.audio,{77:[4700,22050,2],79:[5286,44100,1],84:[5286,44100,1],98:[5787,11025,1],99:[4130,11025,1]});
 const paths=["air/manifest.json","air/actor.png","encounter/sound-48.wav","j1/sound-53.wav","chain/sound-66.wav","chain/sound-67.wav"];
 for(const [i,path] of paths.entries()){
  const glob="**/assets/stock-juggo-"+path;
  let blocked=0;await page.route(glob,r=>{blocked++;return r.abort();});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoAir()))&&blocked,path);await page.unroute(glob);
  if(i<2){await page.route(glob,async r=>{const res=await r.fetch(),b=await res.body();b[b.length-1]^=1;await r.fulfill({response:res,body:b});});
   assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoAir())),path);await page.unroute(glob);}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({frames:49,facingDraws:98,overlayFrames:13,hitFrames:[80,81,82,83,84,85,101,102,103],audio:result.audio,missing:6,tampered:2}));
}finally{await browser.close();}
