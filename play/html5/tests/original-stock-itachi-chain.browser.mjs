// Ordinary Itachi #566 source pack only: native frames, layered color, marker geometry and PCM.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL),external=[];
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),pack=await M.loadOriginalItachiChain();
  if(!M.isOriginalItachiChain(pack)||M.isOriginalItachiFirstJ(pack))throw Error("independent actor source");
  const cv=document.createElement("canvas");cv.width=820;cv.height=420;document.body.replaceChildren(cv);
  const ctx=cv.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const t=this.getTransform();calls.push([this.filter,t.a,t.d,t.e,t.f]);return draw(...v);};
  const frames=[...Array.from({length:16},(_,i)=>155+i),...Array.from({length:22},(_,i)=>175+i),...Array.from({length:31},(_,i)=>203+i)];
  const counts=[],tints=[],areas=[];for(const [i,f] of frames.entries()){
   calls.length=0;const x=45+(i%10)*79,y=60+Math.floor(i/10)*52;
   if(!pack.draw(ctx,f,x,y,i%2?1:-1)||!pack.bodyArea(f,x,y,1))throw Error("missing frame");
   counts.push([f,calls.length]);if(calls.some(r=>r[0]!=="none"))tints.push([f,calls.map(r=>r[0])]);
   const area=pack.attackArea(f,0,0,1),mirror=pack.attackArea(f,0,0,-1);if(area)areas.push([f,area,mirror]);
  }
  const pcm=await Promise.all([157,180,181,206,209].map(async f=>{
   const src=pack.sound(f),audio=new OfflineAudioContext(1,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [f,out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const noOther=[154,171,174,197,202,234].every(f=>!pack.draw(ctx,f,300,150,1)&&!pack.bodyArea(f,0,0,1)&&!pack.attackArea(f,0,0,1));
  const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  pack.dispose();return {counts,tints,areas,pcm,visible,noOther,retired:!M.isOriginalItachiChain(pack)&&!pack.bodyArea(159,0,0,1)};
 });
 assert(result.noOther&&result.retired&&result.visible>10000);assert.equal(result.counts.length,69);
 assert.deepEqual(result.tints,[[206,["brightness(0.5)","none"]],[221,["brightness(0.5)","none"]]]);
 assert.deepEqual(result.counts.filter(([,n])=>n===2).map(([f])=>f),[206,208,209,210,211,212,213,214,215,216,217,218,219,221]);
 assert.deepEqual(result.areas.map(r=>r[0]),[159,160,181,182,183,211,212]);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
 for(const [f,a,m] of result.areas){const [sx,sy,tx,ty]=f<211?[48412,62252,-157,-545]:[52305,110960,526,-1013];
  near(a.x,(tx/20)*65628/65536+8/20);near(a.y,(ty/20)*65628/65536-465/20);
  near(a.width,(1319/20)*sx/65536*65628/65536);near(a.height,(810/20)*sy/65536*65628/65536);
  near(m.x,-a.x-a.width);near(m.y,a.y);near(m.width,a.width);near(m.height,a.height);
 }
 assert.deepEqual(result.pcm,[[157,8064,44100,1,true],[180,5472,11025,1,true],[181,4130,11025,1,true],[206,7200,11025,1,true],[209,4130,11025,1,true]]);
 for(const file of ["actor.png","sound-110.wav","sound-113.wav","sound-128.wav","sound-88.wav"]){
  const match=`**/assets/stock-itachi-chain/${file}`;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-stock-itachi.mjs")).loadOriginalItachiChain())),file);
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
