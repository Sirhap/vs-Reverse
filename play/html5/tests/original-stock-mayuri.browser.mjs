import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-mayuri.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-mayuri.mjs"),J=await import("./stock-mayuri-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalMayuri"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("missing signed pack");
  const c=new OffscreenCanvas(180,160),ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.imageSmoothingEnabled=false;
  const cell=(pack,f,t=0,shadow=false)=>{ctx.clearRect(0,0,180,160);
   if(!pack.draw(ctx,f,90,120,1,t,shadow))throw Error("invalid frame");return ctx.getImageData(0,0,180,160).data;
  };
  const hash=px=>px.reduce((s,c)=>(Math.imul(s,65599)+c)>>>0,0);
  const ids=new Set(Array.from({length:9},(_,i)=>hash(cell(motion,1,i)))).size;
  const normal=cell(dash,34),dark=cell(dash,34,0,true);let pixels=0;
  for(let i=0;i<normal.length;i+=4){if(normal[i+3]!==dark[i+3])throw Error("shadow alpha");if(normal[i+3]===255){pixels++;if(normal[i+2]!==dark[i+2]||dark[i+1]!==0||dark[i]!==Math.min(255,50+normal[i]))throw Error("shadow RGB");}}
  const audio=await Promise.all([motion.sound(55),motion.sound(1105),j.sound(147),reactions.sound(1081),reactions.sound(1161),reactions.voice("hurt1"),reactions.voice("hurt2")].map(async s=>{
   const ac=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const out=await ac.startRendering();
   const a=out.getChannelData(0);return [out.sampleRate,out.length,out.numberOfChannels,a.some(x=>Math.abs(x)>.005),s.numberOfChannels===1||a.some((x,i)=>Math.abs(x-out.getChannelData(1)[i])>1e-5)];
  }));
  let s=J.enterMayuriFirstJ({id:"mayuri",actorSymbol:474,frame:1,pose:"idle",x:100,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  s=J.stepMayuriFirstJ(s,{animation:true});const v=s.vecX,dr=s.dampingX,hit=J.sampleMayuriFirstJContact(j,s,{id:"ichigo",actorSymbol:642,x:120,y:570,facing:-1,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true},{animationTick:true,opposingPair:true});
  const fs=Array.from({length:17},(_,i)=>145+i).filter(f=>j.attackArea(f,0,0,1));const neg=[motion.sound(58),reactions.voice("die")];for(const x of [motion,j,reactions,dash])x.dispose();return {ids,pixels,audio,v,dr,hit,fs,neg,closed:!M.isOriginalMayuriMotion(motion)};
 });
 assert.equal(r.ids,3);assert(r.pixels>100&&r.closed);assert.deepEqual(r.fs,[146,147]);assert.deepEqual(r.neg,[null,null]);assert.equal(r.hit.frame,146);assert.equal(r.hit.hitVO.power,20);assert.equal(r.hit.hitVO.hitType,2);assert.deepEqual([r.v,r.dr],[9,.9]);assert.deepEqual(r.audio,[[11025,6339,2],[11025,16992,1],[44100,8064,1],[22050,4700,2],[11025,16992,1],[11025,7200,1],[11025,8928,1]].map(x=>[...x,true,true]));
 for(const [group,part,file] of [["motion","Motion","actor.png"],["motion","Motion","sound-35.wav"],["j1","FirstJ","sound-43.wav"],["reactions","Reactions","sound-2.wav"],["dash","Dash","actor.png"]]){
  const path="**/stock-mayuri-"+group+"/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async k=>!(await(await import("./original-stock-mayuri.mjs"))["loadOriginalMayuri"+k]()),part));await p.unroute(path);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
