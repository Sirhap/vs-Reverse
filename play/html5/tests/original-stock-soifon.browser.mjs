import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-soifon.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-soifon.mjs"),J=await import("./stock-soifon-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalSoifon"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("missing signed pack");
  const c=new OffscreenCanvas(210,160),ctx=c.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const cell=(pack,f,t=0,shadow=false,d=1)=>{ctx.clearRect(0,0,210,160);
   if(!pack.draw(ctx,f,105,120,d,t,shadow))throw Error("invalid frame "+f);return ctx.getImageData(0,0,210,160).data;};
  const hash=px=>px.reduce((s,c)=>(Math.imul(s,65599)+c)>>>0,0),ink=px=>px.some((v,i)=>i%4===3&&v>0);
  const idle=Array.from({length:10},(_,i)=>hash(cell(motion,1,i))),walk=Array.from({length:16},(_,i)=>hash(cell(motion,10+i)));
  const hurt=[103,110,116,140,165,175,268,282,283,288,290,298,318].map(f=>[f,ink(cell(reactions,f)),!!reactions.bodyArea(f,100,120,1)]);
  const jump=[54,59,64,69,74,81].map(f=>hash(cell(motion,f,0)));
  const audio=await Promise.all([j.sound(376),motion.sound(190),reactions.sound(166),reactions.sound(173),reactions.sound(276),reactions.sound(300),reactions.voice("hurt1"),reactions.voice("hurt2"),reactions.voice("hurt3")].map(async s=>{
   const ac=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const out=await ac.startRendering();
   return [out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const test=(dir,x)=>{
   let s=J.enterSoifonFirstJ({id:"soifon",actorSymbol:492,frame:1,pose:"idle",x:100,y:570,vecX:0,vecY:0,facing:dir},{attack:true},{alive:true,grounded:true});
   s=J.stepSoifonFirstJ(s,{animation:true});s=J.stepSoifonFirstJ(s,{animation:true});const launch=[s.vecX,s.dampingX];
   const target={id:"ichigo",actorSymbol:642,x,y:570,facing:-dir,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true};
   return {launch,hit:J.sampleSoifonFirstJContact(j,s,target,{animationTick:true,opposingPair:true}),mirror:hash(cell(j,376,0,false,dir))};
  };
  const fs=Array.from({length:13},(_,i)=>374+i).filter(f=>j.attackArea(f,0,0,1)),forward=test(1,124),reverse=test(-1,76),miss=test(1,210);
  const absent=[motion.sound(189),reactions.voice("die")];
  const zeroShadow=hash(cell(dash,35))===hash(cell(dash,35,0,true));[motion,j,reactions,dash].forEach(v=>v.dispose());
  return {idle,walk,hurt,jump,audio,fs,forward,reverse,miss,absent,zeroShadow,closed:!M.isOriginalSoifonMotion(motion)};
 });
 assert.equal(new Set(r.idle).size,2);assert(new Set(r.walk).size>=4);assert(r.zeroShadow&&r.closed);assert.deepEqual(r.hurt.filter(v=>!v[1]).map(v=>v[0]),[283,288,290]);assert(r.hurt.find(v=>v[0]===103)[2]&&!r.hurt.find(v=>v[0]===116)[2]);
 assert.deepEqual(r.fs,[376,377]);assert.deepEqual(r.absent,[null,null]);assert.equal(r.forward.hit.hitVO.power,20);assert.equal(r.reverse.hit.hitVO.hitx,2);assert.equal(r.forward.hit.hitVO.hitType,2);assert.deepEqual(r.forward.launch,[6,.6]);assert.deepEqual(r.reverse.launch,[-6,.6]);assert.equal(r.miss.hit,null);assert.notEqual(r.forward.mirror,r.reverse.mirror);
 assert.deepEqual(r.audio,[[44100,8064,1],[22050,45724,2],[11025,8064,2],[22050,4700,2],[11025,9792,1],[22050,8576,2],[22050,6144,2],[22050,7100,2],[22050,7560,2]].map(x=>[...x,true]));
 for(const [group,part,file] of [["motion","Motion","actor.png"],["motion","Motion","soifon-m.png"],["motion","Motion","sound-62.wav"],["j1","FirstJ","sound-94.wav"],["reactions","Reactions","sound-1.wav"],["reactions","Reactions","sound-2.wav"],["reactions","Reactions","sound-3.wav"],["dash","Dash","actor.png"]]){
  const path="**/stock-soifon-"+group+"/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async k=>!(await(await import("./original-stock-soifon.mjs"))["loadOriginalSoifon"+k]()),part));await p.unroute(path);
 }
 for(const [group,part,file] of [["motion","Motion","manifest.json"],["reactions","Reactions","actor.png"],["j1","FirstJ","sound-94.wav"]]){
  const path="**/stock-soifon-"+group+"/"+file;await p.route(path,async route=>{const response=await route.fetch(),buf=Buffer.from(await response.body());buf[buf.length-1]^=1;return route.fulfill({response,body:buf});});
  assert(await p.evaluate(async k=>!(await(await import("./original-stock-soifon.mjs"))["loadOriginalSoifon"+k]()),part));await p.unroute(path);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
