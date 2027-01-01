import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-temari.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const T=await import("./original-stock-temari.mjs"),J=await import("./original-stock-juggo.mjs");
  const [pack,down,chain,juggo]=await Promise.all([T.loadOriginalTemariUpJ(),T.loadOriginalTemariDownJ(),T.loadOriginalTemariChain(),J.loadOriginalJuggoFirstJ()]);
  if(!T.isOriginalTemariUpJ(pack)||![down,chain,juggo,{...pack}].every(x=>!T.isOriginalTemariUpJ(x)))throw Error("wrong source identity");
  const m=await (await fetch("../assets/stock-temari-up-j/manifest.json")).json();
  const canvas=document.createElement("canvas");canvas.width=canvas.height=420;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage,records=[],audio={};let calls=[],atlas;
  ctx.drawImage=function(im,...args){atlas=im;const t=this.getTransform();calls.push([args[0],args[1],t.a,t.d,t.e,t.f,this.globalAlpha]);return draw.call(this,im,...args);};
  for(let f=279;f<=309;f++)for(const face of [-1,1]){
   calls=[];ctx.clearRect(0,0,420,420);if(!pack.draw(ctx,f,210,270,face))throw Error("missing frame "+f);
   const data=ctx.getImageData(0,0,420,420).data;let pixels=0;for(let i=3;i<data.length;i+=4)pixels+=Number(data[i]>0);
   records.push({f,face,pixels,calls,body:pack.bodyArea(f,210,270,face),attack:pack.attackArea(f,210,270,face)});
   const wav=pack.sound(f);if(!wav||face!==1)continue;
   const out=new OfflineAudioContext(1,wav.length,wav.sampleRate),src=out.createBufferSource();src.buffer=wav;src.connect(out.destination);src.start();
   audio[f]=[wav.sampleRate,wav.length,wav.numberOfChannels,(await out.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.005)];
  }
  const raw=document.createElement("canvas");raw.width=300;raw.height=215;const g=raw.getContext("2d",{willReadFrequently:true}),colors=[];
  for(const i of [130,133,137,139,143,145,147]){
   const [x,y,w,h]=m.cells[10000+i];g.clearRect(0,0,300,215);g.drawImage(atlas,x,y,w,h,0,0,w,h);
   const data=g.getImageData(0,0,w,h).data;let n=0;const minimum=[255,255,255];
   for(let j=0;j<data.length;j+=4)if(data[j+3]===255){n++;for(let c=0;c<3;c++)minimum[c]=Math.min(minimum[c],data[j+c]);}
   colors.push([i,n,...minimum]);
  }
  const blank=[178,278,310,328].every(f=>!pack.draw(ctx,f,210,270,1)&&!pack.bodyArea(f,210,270,1)&&!pack.attackArea(f,210,270,1));
  pack.dispose();down.dispose();chain.dispose();juggo.dispose();return {records,audio,colors,blank,retired:!T.isOriginalTemariUpJ(pack),cells:m.cells};
 });
 const expected=(m,face)=>{const x=(-51+m[2])/20,y=(-464+m[3])/20,w=m[0]*1319/65536/20,h=m[1]*810/65536/20;return [210+(face===1?x:-x-w),270+y,w,h];};
 const check=(rect,m,face)=>assert(Object.values(rect).every((v,i)=>Math.abs(v-expected(m,face)[i])<1e-7));
 const over=[130,133,137,137,139,139,143,143,145,145,147,147];assert.equal(result.records.length,62);
 for(const {f,face,pixels,calls,body,attack} of result.records){
  assert(pixels>0);
  if(f>=285&&f<=290)assert.equal(body,null);else check(body,[21528,80700,-196,-517],face);
  if(f>=287&&f<=289)check(attack,[114823,157136,-1033,-1480],face);else assert.equal(attack,null);
  const overlay=f>=285&&f<=296;assert.equal(calls.length,overlay?2:1);
  if(overlay){const call=calls[1];assert.deepEqual(call.slice(0,2),result.cells[10000+over[f-285]].slice(0,2));
   const expected=[face*40023/65536,40023/65536,210+face*(-51-1829)/20,270+(-464-1818)/20,205/256];
   assert(call.slice(2).every((v,i)=>Math.abs(v-expected[i])<1e-4),JSON.stringify({f,face,call,expected}));}
 }
 assert.deepEqual(result.audio,{280:[11025,5250,1,true],285:[44100,39168,1,true]});
 assert(result.blank&&result.retired&&result.colors.every(([,n,r,g,b])=>n>0&&r>=76&&g>=122&&b>=35));
 for(const f of ["manifest.json","actor.png","sound-124.wav","sound-131.wav"]){const r="**/assets/stock-temari-up-j/"+f;let n=0;await p.route(r,q=>{n++;return q.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-temari.mjs")).loadOriginalTemariUpJ()))&&n>0,f);await p.unroute(r);}
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({frames:31,draws:62,overlay:24,bodyless:[285,290],attack:[287,289],pixels:[Math.min(...result.records.map(r=>r.pixels)),Math.max(...result.records.map(r=>r.pixels))],audio:result.audio,colors:result.colors,missing:4}));
}finally{await b.close();}
