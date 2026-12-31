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
  const [a,upper,wrong]=await Promise.all([O.loadOriginalToushirouSuperBisha(),O.loadOriginalToushirouUpperBisha(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!O.isOriginalToushirouSuperBisha(a)||[upper,wrong,{...a}].some(O.isOriginalToushirouSuperBisha))throw Error("source identity");
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),paint=ctx.drawImage.bind(ctx),layers=[];
  ctx.drawImage=(img,...args)=>{layers.push({img,args,m:ctx.getTransform()});paint(img,...args);};
  const pos={x:400,y:350},s=65582/65536;
  const rect=(sx,sy,tx,ty,dir,root=false)=>{const w=1319/20*sx/65536,h=810/20*sy/65536*(root?s:1);
    return {x:pos.x+dir*(tx-(root?10:0))/20-(dir<0?w:0),y:pos.y+(root?ty*s-469:ty)/20,width:w,height:h};};
  const match=(a,b)=>!!a===!!b&&(!b||Object.keys(b).every(k=>typeof b[k]==="number"?Math.abs(a[k]-b[k])<1e-7:a[k]===b[k]));
  const marks=[[5,10,65536,110844,-1319,-445],[11,16,65536,246868,-1179,-1966],[17,22,105255,246868,-1198,-2086],
    [23,66,131090,308176,-1258,-2644],[85,88,103282,308176,-978,-3024]];
  let roots=0,bodies=0,children=0,attacks=0,blanks=0;
  for(const dir of [1,-1]){
   for(let f=652;f<=834;f++){
    const valid=f>=653&&f<834,body=f===653||f===654?rect(24456,67456,-106,-385,dir,true):f>=700&&f<=727?rect(23976,67456,194,-385,dir,true):null;
    if(!match(a.bodyArea(f,pos.x,pos.y,dir),body)||a.attackArea(f,pos.x,pos.y,dir))throw Error("root area "+f);
    layers.length=0;ctx.clearRect(0,0,800,600);
    if(a.draw(ctx,f,pos.x,pos.y,dir)!==valid)throw Error("root draw "+f);
    if(!valid)continue;
    roots++;if(body)bodies++;
    if(!layers.length||layers.length>2||!ctx.getImageData(0,0,800,600).data.some(v=>v))throw Error("root visible "+f);
   }
   for(let f=0;f<=92;f++){
    const valid=f>=1&&f<=91,k=marks.find(([lo,hi])=>f>=lo&&f<=hi);
    const hit=k?{name:f>=85?"cbsatm":"cbs1atm",...rect(...k.slice(2),dir)}:null;
    if(!match(a.attackerArea(f,pos.x,pos.y,dir),hit))throw Error("detached raw area "+f);
    layers.length=0;ctx.clearRect(0,0,800,600);
    if(a.drawAttacker(ctx,f,pos.x,pos.y,dir)!==valid)throw Error("child draw "+f);
    if(!valid)continue;
    children++;if(hit)attacks++;
    if(f>=89){blanks++;if(layers.length)throw Error("child blank "+f);continue;}
    if(layers.length!==1||!ctx.getImageData(0,0,800,600).data.some(v=>v))throw Error("child visible "+f);
    const m=layers[0].m;
    if(m.a!==dir||m.d!==1||Math.abs(m.e-(pos.x-(f>=85?dir*1601/20:0)))>.001||Math.abs(m.f-(pos.y-(f>=85?3679/20:0)))>.001)throw Error("child placement "+f);
   }
  }
  const spec=a.attackerSpec();
  const tile=new OffscreenCanvas(166,264).getContext("2d",{willReadFrequently:true});
  function pixels(f){layers.length=0;a.drawAttacker(ctx,f,pos.x,pos.y,1);const {img,args}=layers[0];tile.clearRect(0,0,166,264);tile.drawImage(img,...args.slice(0,4),0,0,166,264);return tile.getImageData(0,0,166,264).data;}
  const raw=pixels(85),white=pixels(87);let opaque=0;
  for(let i=0;i<raw.length;i+=4){
   if(raw[i+3]!==white[i+3])throw Error("color alpha");
   if(raw[i+3]!==255)continue;opaque++;
   for(let c=0;c<3;c++)if(white[i+c]!==Math.floor(raw[i+c]*72/256)+184)throw Error("color transform");
  }
  const face=a.face("bisha"),formats=[665,703,705].map(f=>a.sound(f)).map(b=>[b.length,b.sampleRate,b.numberOfChannels]);
  if(face.width!==169||face.height!==120||face===upper.face("bisha")||a.sound(704)||a.sound(706))throw Error("face/cue");
  a.dispose();upper.dispose();wrong.dispose();
  if(O.isOriginalToushirouSuperBisha(a)||a.attackerSpec()||a.attackerArea(5,400,300,1)||a.drawAttacker(ctx,5,400,300,1)||a.draw(ctx,704,400,300,1)||a.face("bisha")||a.sound(665))throw Error("retired");
  return {roots,bodies,children,attacks,blanks,spec,formats,opaque};
 });
 assert.equal(result.roots,362);assert.equal(result.bodies,60);assert.equal(result.children,182);assert.equal(result.attacks,132);assert.equal(result.blanks,6);assert(result.opaque>100);
 assert.deepEqual(result.spec,{symbol:471,spawn:704,placement:[65536,0,0,65536,2730,-210],count:91,remove:90});
 assert.deepEqual(result.formats,[[14203,11025,1],[13894,11025,1],[20120,11025,1]]);
 for(const asset of ["super-bisha/manifest.json","super-bisha/actor.png","super-bisha/bisha-face.png","super-bisha/sound-392.wav","super-bisha/sound-367.wav","u/sound-196.wav"]){
  const path=new URL("assets/stock-toushirou-"+asset,url).href;let blocked=0;
  await p.route(path,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouSuperBisha()))&&blocked===1,asset);
  await p.unroute(path);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({...result,missing:6}));
}finally{await browser.close();}
