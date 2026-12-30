import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname)&&!base.search&&!base.hash);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [a,chain,wrong]=await Promise.all([M.loadOriginalToushirouThrows(),M.loadOriginalToushirouJ23(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouThrows(a)||[chain,wrong,{...a}].some(M.isOriginalToushirouThrows))throw Error("source brand");
  const canvas=document.createElement("canvas");canvas.width=340;canvas.height=280;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const paint=ctx.drawImage.bind(ctx);let draws=0,calls=0;ctx.drawImage=(...args)=>{calls++;paint(...args);};
  const hits=[],marks=[];const expected=([sx,sy,tx,ty])=>({x:(tx-10)/20,y:(ty/20)*65582/65536-469/20,width:1319/20*sx/65536,height:810/20*sy/65536*65582/65536});
  const close=(a,b)=>Object.keys(b).every(k=>Math.abs(a[k]-b[k])<1e-8);
  const B=expected([19063,82087,-97,-567]),C=expected([36970,66946,-53,-426]),H=expected([73888,98124,-392,-1145]);
  const mirror=r=>({...r,x:-r.x-r.width});
  for(let f=468;f<=509;f++){
   const valid=f>=469&&f<=480||f>=488&&f<=507,marker=[470,471,475,476,489,490].includes(f)?C:[498,499].includes(f)?H:null;
   for(const dir of [1,-1]){
    ctx.clearRect(0,0,340,280);calls=0;
    const d=a.draw(ctx,f,170,200,dir),body=a.bodyArea(f,0,0,dir),hit=a.attackArea(f,0,0,dir);
    if(d!==valid||!!body!==valid||!!hit!==!!marker||a.sound(f))throw Error("frame/marker/silence "+f);
    if(!valid)continue;
    if(calls!==1||!ctx.getImageData(0,0,340,280).data.some(v=>v)||!close(body,dir===1?B:mirror(B)))throw Error("actor/body "+f);
    if(marker){if(!close(hit,dir===1?marker:mirror(marker)))throw Error("source throw marker "+f);if(dir===1){hits.push(f);marks.push(hit);}}draws++;
   }
  }
  a.dispose();chain.dispose();wrong.dispose();
  if(M.isOriginalToushirouThrows(a)||a.draw(ctx,470,0,0,1)||a.bodyArea(470,0,0,1)||a.attackArea(470,0,0,1))throw Error("retired");
  return {draws,hits,marks,sounds:0};
 });
 assert.equal(result.draws,64);assert.deepEqual(result.hits,[470,471,475,476,489,490,498,499]);
 for(const f of ["manifest.json","actor.png"]){
  const target=new URL("assets/stock-toushirou-throws/"+f,base).href;let blocked=0;
  await p.route(target,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouThrows()))&&blocked===1,f);await p.unroute(target);
 }
 const target=new URL("assets/stock-toushirou-throws/manifest.json",base).href;
 await p.route(target,async r=>{const res=await r.fetch(),data=await res.json();data.actor=894;await r.fulfill({response:res,json:data});});
 assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouThrows())));await p.unroute(target);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...result,missing:2,tampered:true}));
}finally{await b.close();}
