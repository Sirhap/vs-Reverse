import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yin.mjs",base).href);
 const v=await p.evaluate(async()=>{
  const O=await import("./original-stock-yin.mjs"),pack=await O.loadOriginalYinThrows();
  if(!O.isOriginalYinThrows(pack))throw Error("missing source throws");
  const canvas=document.createElement("canvas");canvas.width=500;canvas.height=300;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true}),hits={},body=[],pixels=[],bodyMirrors=[];
  for(const f of pack.frames){
   for(const face of [-1,1]){
    ctx.clearRect(0,0,500,300);if(!pack.draw(ctx,f,250,250,face))throw Error("source draw "+f);
    const data=ctx.getImageData(0,0,500,300).data;let n=0;for(let i=3;i<data.length;i+=4)if(data[i])n++;pixels.push(n);
   }
   const id=pack.attackId(f),a=pack.attackArea(f,0,0,1),m=pack.attackArea(f,0,0,-1),
    r=pack.bodyArea(f,0,0,1),l=pack.bodyArea(f,0,0,-1);
   if(!r||!l||Math.abs(r.x+r.width+l.x)>1e-8||Math.abs(r.width-l.width)>1e-8||r.height!==l.height||r.y!==l.y)throw Error("original body mirror "+f);
   body.push(f);bodyMirrors.push(r.width);
   if(id){if(!a||!m||Math.abs(a.x+a.width+m.x)>1e-8||Math.abs(a.width-m.width)>1e-8||a.height!==m.height||a.y!==m.y)throw Error("original attack mirror "+f);(hits[id]??=[]).push(f);}
   else if(a||m)throw Error("unexpected attack "+f);
   if(pack.cueIds(f).length)throw Error("invented throw actor sound");
  }
  const blank=[534,547,552,587].every(f=>!pack.draw(ctx,f,250,250,1)&&!pack.attackArea(f,0,0,1)&&!pack.bodyArea(f,0,0,1));
  const foreign=!O.isOriginalYinThrows({...pack});pack.dispose();
  return {frames:body.length,draws:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],bodyWidths:[Math.min(...bodyMirrors),Math.max(...bodyMirrors)],hits,originalActorCues:0,blank,foreign,disposed:!O.isOriginalYinThrows(pack)};
 });
 assert(v.blank&&v.disposed&&v.foreign&&v.pixels[0]>0);assert.equal(v.frames,46);assert.equal(v.draws,92);
 assert.deepEqual(v.hits,{sh1:[536,537],sh12:[541,542],sh2:[554,555],sh22:Array.from({length:13},(_,i)=>560+i),sh23:[576,577,578]});
 for(const part of ["manifest.json","actor.png"]){
  let blocked=0;const url="**/assets/stock-yin-throws/"+part;await p.route(url,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-yin.mjs")).loadOriginalYinThrows()))&&blocked>0,part);await p.unroute(url);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({...v,missing:2}));
}finally{await b.close();}
