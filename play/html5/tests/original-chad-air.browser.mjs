import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadAir();
  if(!m.isOriginalChadAir(a)||m.isOriginalChadAir({...a}))throw Error("unsigned Chad air");
  const c=document.createElement("canvas");c.width=500;c.height=400;const ctx=c.getContext("2d",{willReadFrequently:true});
  const render=(f,d=1,t=0,shadow=false)=>{ctx.clearRect(0,0,500,400);if(!a.draw(ctx,f,250,250,d,t,shadow))throw Error("missing art");return ctx.getImageData(0,0,500,400).data;};
  const poses=[];for(const f of [80,86,90,97,108,113,119,121,123,129,143,146]){
   const x=render(f),y=render(f,-1),z=render(f,1,0,true);let pixels=0,mirror=0,shade=0,tinted=0;
   for(let j=0;j<500*400;j++){const i=j*4,k=(j+499-2*(j%500))*4;if(x[i+3])pixels++;if(x[i+3]!==y[k+3])mirror++;if(x[i+3]!==z[i+3])shade++;if(x[i+3]&&(x[i]!==z[i]||x[i+2]!==z[i+2]))tinted++;}
   poses.push([f,pixels,mirror,shade,tinted]);
  }
  const active=[],body=[];for(let f=78;f<=148;f++){const a1=a.attackArea(f,250,300,1),a2=a.attackArea(f,250,300,-1),b1=a.bodyArea(f,250,300,1),b2=a.bodyArea(f,250,300,-1);
   if(a1){if(Math.abs(a1.x+a2.x+a1.width-500)>1e-7||a1.y!==a2.y)throw Error("attack reflection");active.push(f);}
   if(b1){if(Math.abs(b1.x+b2.x+b1.width-500)>1e-7||b1.y!==b2.y)throw Error("body reflection");body.push(f);}
  }
  const frames=[0,1,2,3].map(i=>render(113,1,i));const equal=(x,y)=>x.every((v,i)=>v===y[i]);
  const cues=[];for(const f of [82,83,112,113,122]){const x=a.sound(f);cues.push([f,x.length,x.sampleRate,x.numberOfChannels,x.getChannelData(0).some(x=>Math.abs(x)>.01)]);}
  const x=a.sound(122),raw=await fetch("../assets/stock-chad-air/sound-93.wav").then(r=>r.arrayBuffer()),mono=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);let mismatches=0;
  for(let i=0;i<x.length;i++)for(let c=0;c<2;c++)if(Math.abs(x.getChannelData(c)[i]-mono.getChannelData(0)[i]*[15941,16236][c]/32768)>1e-7)mismatches++;
  a.dispose();return {poses,active,body,cues,child:[equal(frames[0],frames[1]),equal(frames[1],frames[2]),equal(frames[2],frames[3])],mismatches,revoked:!m.isOriginalChadAir(a)};
 });
 console.log(JSON.stringify(result));assert.deepEqual(result.active,[86,87,113,114,115,116,117,118,119,120,123,124,125]);
 assert.deepEqual(result.body,[...Array.from({length:18},(_,i)=>i+80),...Array.from({length:39},(_,i)=>i+108)]);
 assert.deepEqual(result.cues,[[82,8064,44100,1,true],[83,8261,22050,2,true],[112,16128,44100,1,true],[113,22932,22050,1,true],[122,9216,11025,2,true]]);
 assert(result.revoked&&result.mismatches===0&&result.child.includes(false));
 assert(result.poses.every(([f,n,m,s,t])=>n>100&&s===0&&m<=([86,90,113,119].includes(f)?10:0)&&t>50));
 for(const file of ["stock-chad-air/manifest.json","stock-chad-air/actor.png","stock-chad-air/shadow.png","stock-chad-air/sound-93.wav","stock-chad-j234/sound-56.wav","stock-chad-j234/sound-57.wav","stock-chad-ground-u/sound-80.wav","stock-chad-ground-u/sound-86.wav"]){
  const path="**/assets/"+file;let blocked=0;await p.route(path,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadAir())),file);assert(blocked);await p.unroute(path);
 }
}finally{await b.close();}
