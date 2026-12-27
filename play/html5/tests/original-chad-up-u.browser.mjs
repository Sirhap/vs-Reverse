import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadUpU();
  if(!m.isOriginalChadUpU(a)||m.isOriginalChadUpU({...a}))throw Error("unsigned source");
  const c=document.createElement("canvas");c.width=360;c.height=260;const ctx=c.getContext("2d",{willReadFrequently:true});
  function render(f,t,d=1,shade=false){ctx.clearRect(0,0,360,260);if(!a.draw(ctx,f,180,180,d,t,shade))throw Error("no source cel");return ctx.getImageData(0,0,360,260).data;}
  const cells=[0,1,2,3].map(t=>render(434,t)),eq=(x,y)=>x.every((v,i)=>v===y[i]);
  const counts=[];for(const f of [429,433,434,440,447]){const q=render(f,0),mirror=render(f,0,-1),shadow=render(f,0,1,true);
   let pixels=0,mirrorDiff=0,shadeDiff=0,tint=0;for(let j=0;j<360*260;j++){const i=j*4,k=(j+359-2*(j%360))*4;if(q[i+3])pixels++;if(q[i+3]!==mirror[k+3])mirrorDiff++;if(q[i+3]!==shadow[i+3])shadeDiff++;if(q[i+3]&&(q[i]!==shadow[i]||q[i+2]!==shadow[i+2]))tint++;}counts.push([f,pixels,mirrorDiff,shadeDiff,tint]);}
  const hit=[],audio=[];for(let f=428;f<=467;f++)if(a.attackArea(f,400,570,-1))hit.push(f);
  for(const f of [433,434]){const s=a.sound(f);audio.push([s.length,s.sampleRate,s.numberOfChannels,s.getChannelData(0).some(x=>Math.abs(x)>.05)]);}
  a.dispose();return {hit,counts,audio,cellPair:[eq(cells[0],cells[1]),eq(cells[1],cells[2]),eq(cells[2],cells[3])],revoked:!m.isOriginalChadUpU(a)};
 });
 console.log(JSON.stringify(r));assert.deepEqual(r.hit,[434,435,436,437,438,439,440]);assert.deepEqual(r.cellPair,[true,false,true]);assert.deepEqual(r.audio,[[16128,44100,1,true],[22932,22050,1,true]]);assert(r.revoked&&r.counts.every(([f,n,d,sd,t])=>n>100&&sd===0&&d<=([434,440].includes(f)?1:0)&&t>50));
 for(const file of ["stock-chad-up-u/manifest.json","stock-chad-up-u/actor.png","stock-chad-up-u/shadow.png","stock-chad-ground-u/sound-80.wav","stock-chad-ground-u/sound-86.wav"]){await p.route("**/assets/"+file,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadUpU())),file);await p.unroute("**/assets/"+file);}
}finally{await b.close();}
