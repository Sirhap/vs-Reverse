import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-toushirou.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const O=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [a,wrong,superPack]=await Promise.all([O.loadOriginalToushirouWankai(),W.loadOriginalToushirouWanjieMotion(),O.loadOriginalToushirouSuperBisha()]);
  if(!O.isOriginalToushirouWankai(a)||[wrong,superPack,{...a}].some(O.isOriginalToushirouWankai))throw Error("owner");
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),paint=ctx.drawImage.bind(ctx),layers=[];
  ctx.drawImage=(img,...args)=>{layers.push({img,args,m:ctx.getTransform()});paint(img,...args);};
  let actors=0,columns=0;const s=65582/65536;
  for(const dir of [-1,1])for(let f=1143;f<=1207;f++){
   const valid=f>=1144&&f<1207;
   if(a.bodyArea(f,400,320,dir)||a.attackArea(f,400,320,dir))throw Error("original no bdmn/attack "+f);
   layers.length=0;ctx.clearRect(0,0,800,600);
   if(a.draw(ctx,f,400,320,dir)!==valid)throw Error("source frame "+f);
   if(!valid)continue;
   actors++;if(layers.length!==(f<1179?1:2)||!ctx.getImageData(0,0,800,600).data.some(v=>v))throw Error("root pixels "+f);
   const body=layers.find(x=>Math.abs(x.m.e-(400+dir*(-2015)/20))<.001),fx=layers.find(x=>Math.abs(x.m.e-(400+dir*(-1650)/20))<.001);
   if(!body||Math.abs(body.m.f-(320+(-469-1421*s)/20))>.001||body.m.a!==dir||Math.abs(body.m.d-s)>.001)throw Error("body matrix "+f+" "+JSON.stringify(layers.map(z=>({a:z.m.a,d:z.m.d,e:z.m.e,f:z.m.f}))));
   if(f>=1179){
    columns++;if(!fx||Math.abs(fx.m.f-(320+(-469-4373*s)/20))>.001)throw Error("column matrix "+f);
   }
  }
  const formats=[1150,1179].map(f=>a.sound(f)).map(b=>[b.length,b.sampleRate,b.numberOfChannels]);
  if(a.face("bisha")||a.face("日番谷万解")||a.sound(1147)||a.sound(1178))throw Error("unregistered original face or cue invented");
  a.dispose();wrong.dispose();superPack.dispose();
  if(O.isOriginalToushirouWankai(a)||a.draw(ctx,1179,400,320,1)||a.sound(1150))throw Error("retired");
  return {actors,columns,formats};
 });
 assert.equal(result.actors,126);assert.equal(result.columns,56);
 assert.deepEqual(result.formats,[[9070,11025,1],[48104,11025,1]]);
 for(const name of ["manifest.json","actor.png","sound-610.wav","sound-611.wav"]){
  const path=new URL("assets/stock-toushirou-wankai/"+name,url).href;let blocked=0;
  await p.route(path,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouWankai()))&&blocked===1,name);
  await p.unroute(path);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({...result,missing:4}));
}finally{await browser.close();}
