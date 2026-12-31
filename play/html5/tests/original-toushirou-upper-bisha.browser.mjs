import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();errors.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const O=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [a,other,wrong]=await Promise.all([O.loadOriginalToushirouUpperBisha(),O.loadOriginalToushirouNeutralBisha(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!O.isOriginalToushirouUpperBisha(a)||[other,wrong,{...a}].some(O.isOriginalToushirouUpperBisha))throw Error("upper source identity");
  const ctx=new OffscreenCanvas(800,430).getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),layers=[];
  ctx.drawImage=(img,...args)=>{layers.push({img,args,m:ctx.getTransform()});draw(img,...args);};
  const hits=[],tints=[],s=65582/65536;
  let bodies=0,frames=0,columns=0;
  const expected=(dir,sx,sy,x,y)=>{const width=1319/20*sx/65536;return {x:400+dir*(x-10)/20-(dir<0?width:0),y:320+(y*s-469)/20,width,height:810/20*sy/65536*s};};
  const match=(r,t)=>!!r===!!t&&(!t||Object.keys(t).every(k=>Math.abs(r[k]-t[k])<1e-7));
  for(const dir of [1,-1])for(let f=580;f<=646;f++){
   const valid=f>=581&&f<=645,body=!valid||f>=582&&f<=600?null:expected(dir,f===581?22515:25940,67456,f===581?-206:-46,-385);
   const n=Math.floor((f-604)/4),attack=n>=0&&n<5&&(f-604)%4<2?expected(dir,81263,289331,[89,689,1689,2689,3689][n],-3126):null;
   if(!match(a.bodyArea(f,400,320,dir),body)||!match(a.attackArea(f,400,320,dir),attack))throw Error("matrix "+f);
   layers.length=0;ctx.clearRect(0,0,800,430);
   if(a.draw(ctx,f,400,320,dir)!==valid)throw Error("frame "+f);
   if(!valid)continue;
   frames++;if(body)bodies++;if(attack&&dir===1)hits.push(f);
   const count=f>=601&&f<=637?Math.min(5,1+Math.floor((f-601)/4)):0;
   if(layers.length!==count+1||!ctx.getImageData(0,0,800,430).data.some(v=>v))throw Error("draw "+f);
   for(const [i,{m,args}] of layers.slice(1).entries()){
    columns++;
    if(Math.abs(m.a-dir*73953/65536)>.001||Math.abs(m.d-s*73953/65536)>.001||Math.abs(m.e-(400+dir*(-266+1000*i)/20))>.001||Math.abs(m.f-(320+(-469-2907*s)/20))>.001)throw Error("column "+f);
    if(args[1]===2399&&dir===1)tints.push([f,i]);
   }
  }
  const tile=new OffscreenCanvas(82,157).getContext("2d",{willReadFrequently:true});
  const pixels=y=>{tile.clearRect(0,0,82,157);tile.drawImage(layers[0].img,0,y,82,157,0,0,82,157);return tile.getImageData(0,0,82,157).data;};
  layers.length=0;a.draw(ctx,604,400,320,1);
  const colored=pixels(2399);
  tile.clearRect(0,0,82,157);tile.drawImage(layers[0].img,1,1231,82,157,0,0,82,157);
  const raw=tile.getImageData(0,0,82,157).data;let opaque=0;
  for(let i=0;i<raw.length;i+=4){
   if(raw[i+3]!==colored[i+3])throw Error("alpha");
   if(raw[i+3]!==255)continue;opaque++;
   if(colored[i]!==raw[i]||colored[i+1]!==Math.min(255,raw[i+1]+27)||colored[i+2]!==Math.min(255,raw[i+2]+50))throw Error("CXFORM");
  }
  const face=a.face("bisha");if(face.width!==169||face.height!==120||face===other.face("bisha"))throw Error("face");
  ctx.clearRect(0,0,800,430);ctx.drawImage(face,0,0);if(!ctx.getImageData(0,0,169,120).data.some(v=>v))throw Error("face pixels");
  const formats=[597,601].map(f=>a.sound(f)).map(v=>[v.length,v.sampleRate,v.numberOfChannels]);
  if(a.sound(596)||a.sound(600)||a.sound(602))throw Error("unexpected cue");
  a.dispose();other.dispose();wrong.dispose();
  if(O.isOriginalToushirouUpperBisha(a)||a.draw(ctx,604,0,0,1)||a.sound(597)||a.face("bisha"))throw Error("retired");
  return {frames,bodies,columns,hits,tints,formats,opaque};
 });
 assert.equal(result.frames,130);assert.equal(result.bodies,92);assert.equal(result.columns,290);assert(result.opaque>100);
 assert.deepEqual(result.hits,[604,605,608,609,612,613,616,617,620,621]);
 assert.deepEqual(result.tints,[[604,0],[608,1],[612,2],[616,3],[620,4]]);
 assert.deepEqual(result.formats,[[13894,11025,1],[16231,11025,1]]);
 for(const name of ["upper-bisha/manifest.json","upper-bisha/actor.png","upper-bisha/bisha-face.png","upper-bisha/sound-367.wav","u/sound-196.wav"]){
  const path=new URL("assets/stock-toushirou-"+name,url).href;let blocked=0;
  await p.route(path,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouUpperBisha()))&&blocked===1,name);
  await p.unroute(path);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({...result,missing:5}));
}finally{await b.close();}
