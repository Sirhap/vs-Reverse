import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname)&&!base.search&&!base.hash);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [a,air,wrong]=await Promise.all([M.loadOriginalToushirouNeutralBisha(),M.loadOriginalToushirouAir(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouNeutralBisha(a)||[air,wrong,{...a}].some(M.isOriginalToushirouNeutralBisha))throw Error("source brand");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=390;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let drawCount=0,bodyCount=0;const layers=[],draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...args)=>{layers.push(ctx.globalAlpha);draw(...args);};
  const hits=[],markers=[];
  const expected=([sx,sy,tx,ty])=>({x:(tx-10)/20,y:(ty/20)*65582/65536-469/20,width:1319/20*sx/65536,height:810/20*sy/65536*65582/65536});
  const body1=expected([28406,72356,-365,-416]),body2=expected([23495,72356,-116,-416]),body3=expected([26443,67456,-105,-385]);
  const xs=[88854,99840,106319,127339,170400,189376,219880,241354,250380,268920,281444,301427,305336,296550],tx=[437,436,434,431,425,422,419,416,416,412,412,408,408,1108];
  const marker=f=>f>=537&&f<=550?expected([xs[f-537],72512,tx[f-537],-502]):f>=551&&f<=561?expected([296550,72512,1608+(f-551)*500,-502]):null;
  const mirror=r=>({...r,x:-r.x-r.width}),close=(a,b)=>Object.keys(b).every(k=>Math.abs(a[k]-b[k])<1e-8);
  for(let f=516;f<=574;f++){
   const valid=f>=517&&f<=573,body=valid?(f<=519?body1:f<=534?null:f<=542?body2:body3):null,hit=marker(f);
   for(const dir of [1,-1]){
    ctx.clearRect(0,0,800,390);layers.length=0;
    if(a.draw(ctx,f,400,300,dir)!==valid)throw Error("frame "+f);
    const b=a.bodyArea(f,0,0,dir),h=a.attackArea(f,0,0,dir);
    if(!!b!==!!body||b&&!close(b,dir===1?body:mirror(body))||!!h!==!!hit||h&&!close(h,dir===1?hit:mirror(hit)))throw Error("source body/hit "+f);
    if(!valid)continue;drawCount++;if(body)bodyCount++;
    const fade=f>=562&&f<=567?[213,171,128,85,43,0][f-562]:256;
    if(layers.join()!==(549<=f&&f<=567?"1,"+fade/256:"1")||!ctx.getImageData(0,0,800,390).data.some(v=>v))throw Error("source layers "+f);
    if(hit&&dir===1){hits.push(f);markers.push(h);}
   }
  }
  const face=a.face("bisha");if(!face||face.width!==169||face.height!==120)throw Error("native 169px face");
  ctx.clearRect(0,0,800,390);ctx.drawImage(face,10,10);if(!ctx.getImageData(0,0,200,150).data.some(v=>v))throw Error("face pixels");
  const cues=[a.sound(536),a.sound(5361)],formats=cues.map(c=>[c.length,c.sampleRate,c.numberOfChannels]);
  if(a.sound(535)||a.sound(537))throw Error("cue frame");
  const render=async list=>{const c=new OfflineAudioContext(2,Math.max(...cues.map(q=>Math.ceil(q.duration*44100))),44100);for(const q of list){const n=c.createBufferSource();n.buffer=q;n.connect(c.destination);n.start(0);}return (await c.startRendering()).getChannelData(0);};
  const [x,y,mix]=await Promise.all([render([cues[0]]),render([cues[1]]),render(cues)]);let overlap=0;
  for(let i=0;i<mix.length;i++){if(Math.abs(x[i])>.003&&Math.abs(y[i])>.003)overlap++;if(Math.abs(mix[i]-x[i]-y[i])>1e-5)throw Error("dual same-clock source mix");}
  a.dispose();air.dispose();wrong.dispose();
  if(M.isOriginalToushirouNeutralBisha(a)||a.draw(ctx,537,0,0,1)||a.sound(536)||a.face("bisha"))throw Error("retired");
  return {drawCount,bodyCount,hits,markers,formats,overlap};
 });
 assert.equal(result.drawCount,114);assert.equal(result.bodyCount,84);
 assert.deepEqual(result.hits,Array.from({length:25},(_,i)=>537+i));assert.deepEqual(result.formats,[[25920,22050,2],[24522,11025,1]]);assert(result.overlap>10000);
 for(const f of ["manifest.json","actor.png","bisha-face.png","sound-317.wav","sound-318.wav"]){
  const target=new URL("assets/stock-toushirou-neutral-bisha/"+f,base).href;let blocked=0;await p.route(target,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouNeutralBisha()))&&blocked===1,f);await p.unroute(target);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...result,missing:5}));
}finally{await b.close();}
