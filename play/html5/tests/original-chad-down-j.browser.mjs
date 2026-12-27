import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const proof=await p.evaluate(async()=>{const M=await import("./original-stock-chad.mjs"),a=await M.loadOriginalChadDownJ();if(!M.isOriginalChadDownJ(a)||M.isOriginalChadDownJ({...a}))throw Error("wrong pack");
 const c=document.createElement("canvas");c.width=800;c.height=600;const ctx=c.getContext("2d",{willReadFrequently:true});const check=[],attack=[],hidden=[],pcm=[],difference=[];
 for(let f=244;f<288;f++){
  if(a.checkerArea(f,400,350,1))check.push(f);if(a.attackArea(f,400,350,1))attack.push(f);if(!a.bodyArea(f,400,350,1))hidden.push(f);
  const v=a.sound(f);if(v)pcm.push([f,v.length,v.sampleRate,v.numberOfChannels]);
 }
 const draw=(f,dir,shadow)=>{ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,350,dir,0,shadow))throw Error("missing pose");return ctx.getImageData(0,0,800,600).data;};
 for(const f of [246,248,269,271,280]){
  const x=draw(f,1,false),y=draw(f,1,true),z=draw(f,-1,false);let color=0,alpha=0,mirror=0,n=0;
  for(let i=0;i<800*600;i++){const j=4*i,k=4*(i+799-2*(i%800));if(x[j+3]){if(x[j]!==y[j]||x[j+2]!==y[j+2])color++;n++;}if(x[j+3]!==y[j+3])alpha++;if(x[j+3]!==z[k+3])mirror++;}
  difference.push([f,n,color,alpha,mirror]);
 }
 a.dispose();return {check,attack,hidden:hidden.filter(f=>f<262||f>=268),pcm,difference,revoked:!M.isOriginalChadDownJ(a)};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.check,[246,247,248,249,250,251,252,253,254]);assert.deepEqual(proof.attack,[271,272]);assert.deepEqual(proof.hidden,[246,247,248]);assert(proof.difference.every(q=>q[1]>100&&q[2]>20&&q[3]===0&&q[4]===0));assert(proof.revoked);
 for(const f of ["actor.png","shadow.png","sound-80.wav","sound-57.wav"]){const route="**/assets/stock-chad-down-j/"+f;let n=0;await p.route(route,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadDownJ())),f);assert(n);await p.unroute(route);}
}finally{await browser.close();}
