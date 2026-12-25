import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-ulquiorra.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-ulquiorra.mjs"),J=await import("./stock-ulquiorra-first-j.mjs"),W=await import("./stock-ulquiorra-walk.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalUlquiorra"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("missing signed pack");
  const c=new OffscreenCanvas(210,160),ctx=c.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const cell=(pack,f,t=0,shadow=false,d=1)=>{ctx.clearRect(0,0,210,160);
   if(!pack.draw(ctx,f,105,120,d,t,shadow))throw Error("invalid frame "+f);return ctx.getImageData(0,0,210,160).data;
  };
  const hash=px=>px.reduce((s,c)=>(Math.imul(s,65599)+c)>>>0,0);
  const ids=new Set(Array.from({length:16},(_,i)=>hash(cell(motion,1,i)))).size;
  const idle=Array.from({length:16},(_,i)=>hash(cell(motion,1,i))),walking=Array.from({length:7},(_,i)=>hash(cell(motion,10+i)));
  const normal=cell(motion,10),dark=cell(motion,10,0,true);let pixels=0;
  for(let i=0;i<normal.length;i+=4){if(normal[i+3]!==dark[i+3])throw Error("shadow alpha");if(normal[i+3]===255){pixels++;if(normal[i+2]!==dark[i+2]||dark[i+1]!==Math.min(255,200+normal[i+1])||dark[i]!==Math.min(255,200+normal[i]))throw Error("shadow RGB");}}
  const hurt=[831,838,844,849,868,894,904,995,1040,1058].map(f=>[f,cell(reactions,f).some((v,i)=>i%4===3&&v>0),!!reactions.bodyArea(f,100,120,1)]);
  const jump=[40,45,50,55,60,64].map(f=>hash(cell(motion,f,2)));
  const audio=await Promise.all([j.sound(120),motion.sound(931),motion.sound(945),motion.sound(951),reactions.sound(894),reactions.sound(1007),reactions.sound(1023),reactions.sound(1051)].map(async s=>{
   const ac=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const out=await ac.startRendering();
   return [out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  let a=W.createUlquiorraWalk(motion,{x:200,y:570,facing:1}),walk=[];
  for(let t=0;t<18;t++){a=W.stepUlquiorraWalk(motion,a,{right:true},{animation:t%2===1});walk.push([a.frame,a.x,a.vecX,a.shadowStart]);}
  a=W.stepUlquiorraWalk(motion,a,{left:true},{animation:true});const reverseWalk=[a.frame,a.vecX,a.shadowStart];
  a=W.stepUlquiorraWalk(motion,a,{},{animation:true});const stand=[a.frame,a.vecX,a.childTick];
  const test=(dir,x)=>{
   let s=J.enterUlquiorraFirstJ({id:"ulquiorra",actorSymbol:373,frame:1,pose:"idle",x:100,y:570,vecX:0,vecY:0,facing:dir},{attack:true},{alive:true,grounded:true});
   s=J.stepUlquiorraFirstJ(s,{animation:true});const launch=[s.vecX,s.dampingX];
   s=J.stepUlquiorraFirstJ(s,{animation:true});
   const target={id:"ichigo",actorSymbol:642,x,y:570,facing:-dir,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true};
   return {launch,hit:J.sampleUlquiorraFirstJContact(j,s,target,{animationTick:true,opposingPair:true}),mirror:hash(cell(j,120,0,false,dir))};
  };
  const fs=Array.from({length:14},(_,i)=>118+i).filter(f=>j.attackArea(f,0,0,1)),forward=test(1,124),reverse=test(-1,76),miss=test(1,210);
  const absent=[motion.sound(16),reactions.voice("hurt"),reactions.voice("die")];[motion,j,reactions,dash].forEach(x=>x.dispose());
  return {ids,idle,walking,pixels,hurt,jump,audio,walk,reverseWalk,stand,fs,forward,reverse,miss,absent,closed:!M.isOriginalUlquiorraMotion(motion)};
 });
 assert.equal(r.ids,3);assert(r.pixels>100&&r.closed);assert.equal(new Set(r.walking).size,1);assert(r.hurt.every(v=>v[1]));assert(r.hurt.find(v=>v[0]===831)[2]&&!r.hurt.find(v=>v[0]===844)[2]);
 assert.deepEqual(r.walk[0],[10,200,12,true]);assert.deepEqual(r.walk.at(-1),[16,302,12,false]);assert.deepEqual(r.reverseWalk,[16,-12,false]);assert.deepEqual(r.stand,[1,0,1]);assert(r.walk.slice(12).every(row=>row[0]===16));
 assert.deepEqual(r.fs,[120,121]);assert.deepEqual(r.absent,[null,null,null]);assert.equal(r.forward.hit.hitVO.power,20);assert.equal(r.reverse.hit.hitVO.hitx,5);assert.equal(r.forward.hit.hitVO.hitType,2);assert.deepEqual(r.forward.launch,[12,1.2]);assert.deepEqual(r.reverse.launch,[-12,1.2]);assert.equal(r.miss.hit,null);assert.notEqual(r.forward.mirror,r.reverse.mirror);
 assert.deepEqual(r.audio,[[44100,8064,1],[22050,4568,1],[22050,4568,1],[22050,11520,2],[11025,8064,2],[22050,4568,1],[22050,4568,1],[11025,11520,1]].map(x=>[...x,true]));
 for(const [group,part,file] of [["motion","Motion","actor.png"],["motion","Motion","ulquiorra-m.png"],["motion","Motion","sound-185.wav"],["j1","FirstJ","sound-40.wav"],["reactions","Reactions","sound-356.wav"],["reactions","Reactions","sound-372.wav"],["dash","Dash","actor.png"]]){
  const path="**/stock-ulquiorra-"+group+"/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async k=>!(await(await import("./original-stock-ulquiorra.mjs"))["loadOriginalUlquiorra"+k]()),part));await p.unroute(path);
 }
 for(const [group,part,file] of [["motion","Motion","manifest.json"],["motion","Motion","actor.png"],["j1","FirstJ","sound-40.wav"],["reactions","Reactions","sound-356.wav"]]){
  const path="**/stock-ulquiorra-"+group+"/"+file;await p.route(path,async route=>{
   const reply=await route.fetch(),raw=Buffer.from(await reply.body());raw[raw.length-1]^=1;
   return route.fulfill({response:reply,body:raw});
  });
  assert(await p.evaluate(async k=>!(await(await import("./original-stock-ulquiorra.mjs"))["loadOriginalUlquiorra"+k]()),part));await p.unroute(path);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
