import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalSasukeZy"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("missing signed pack");
  const c=new OffscreenCanvas(500,250),ctx=c.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const draw0=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...vs){const t=this.getTransform();calls.push([t.a,t.d,t.e,t.f]);return draw0(...vs);};
  const cell=(pack,f,t=0,d=1)=>{calls.length=0;ctx.clearRect(0,0,500,250);if(!pack.draw(ctx,f,250,210,d,t))throw Error("invalid frame "+f);return {px:ctx.getImageData(0,0,500,250).data,calls:calls.slice()};};
  const hash=a=>a.px.reduce((s,c)=>(Math.imul(s,65599)+c)>>>0,0),ink=a=>a.px.some((v,i)=>i%4===3&&v>0);
  const idle=Array.from({length:16},(_,i)=>hash(cell(motion,1,i))),walk=Array.from({length:8},(_,i)=>hash(cell(motion,10,i))),affine=cell(motion,10,2).calls[0];
  const hurt=[811,818,824,839,848,873,883,957,979,987,1007].map(f=>[f,ink(cell(reactions,f)),!!reactions.bodyArea(f,100,120,1)]);
  const jump=[33,38,43,48,53,56].map(f=>hash(cell(motion,f)));
  const simultaneous=motion.sounds(902),dAudio=dash.sound(20);
  const audio=await Promise.all([j.sound(133),j.sound(134),...simultaneous,reactions.sound(960),reactions.voice("hurt1"),dAudio].map(async s=>{
   const ac=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const out=await ac.startRendering();
   return [out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const mix=async sources=>{
   const ac=new OfflineAudioContext(2,36000,44100);for(const source of sources){const n=ac.createBufferSource();n.buffer=source;n.connect(ac.destination);n.start(0);}
   return await ac.startRendering();
  };
  const [both,left,right]=await Promise.all([mix(simultaneous),mix([simultaneous[0]]),mix([simultaneous[1]])]);
  let mixedOverlap=0;for(let i=0;i<both.length;i++){
   const a=left.getChannelData(0)[i],b=right.getChannelData(0)[i],v=both.getChannelData(0)[i];
   if(Math.abs(a)>.001&&Math.abs(b)>.001){mixedOverlap++;if(Math.abs(v-a-b)>1e-5)throw Error("simultaneous source mix");}
  }
  const x0=dAudio.getChannelData(0),x1=dAudio.getChannelData(1);let gain=0;for(let i=0;i<x0.length;i++){if(Math.abs(x0[i])>.005){gain=x1[i]/x0[i];break;}}
  const test=(dir,x)=>{
   let s=J.enterSasukeZyFirstJ({id:"sasuke_zy",actorSymbol:966,frame:1,pose:"idle",x:100,y:570,vecX:0,vecY:0,facing:dir},{attack:true},{alive:true,grounded:true});
   const cues=[];while(s.frame<134){s=J.stepSasukeZyFirstJ(s,{animation:true});if(s.soundFrame)cues.push(s.soundFrame);}
   const launch=[s.vecX,s.dampingX],target={id:"ichigo",actorSymbol:642,x,y:570,facing:-dir,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true};
   return {launch,cues,hit:J.sampleSasukeZyFirstJContact(j,s,target,{animationTick:true,opposingPair:true}),mirror:hash(cell(j,134,0,dir))};
  };
  const fs=Array.from({length:12},(_,i)=>132+i).filter(f=>j.attackArea(f,0,0,1)),forward=test(1,124),reverse=test(-1,76),miss=test(1,320);
  const absent=[motion.sound(901),reactions.voice("die"),reactions.voice("hurt2")];
  [motion,j,reactions,dash].forEach(v=>v.dispose());return {idle,walk,affine,hurt,jump,audio,mixedOverlap,gain,fs,forward,reverse,miss,absent,closed:!M.isOriginalSasukeZyMotion(motion)};
 });
 assert.equal(new Set(r.idle).size,3);assert.equal(new Set(r.walk).size,8);assert(Math.abs(r.affine[0]-63817/65536*47172/65536)<1e-8);
 assert(r.hurt.every(v=>v[1])&&r.closed);assert(r.hurt.find(v=>v[0]===811)[2]&&!r.hurt.find(v=>v[0]===824)[2]);
 assert.deepEqual(r.fs,[134,135]);assert.deepEqual(r.absent,[null,null,null]);assert.equal(r.forward.hit.hitVO.power,30);assert.equal(r.reverse.hit.hitVO.hitx,4);assert.equal(r.forward.hit.hitVO.hitType,2);assert.deepEqual(r.forward.launch,[10,2]);assert.deepEqual(r.reverse.launch,[-10,2]);assert.deepEqual(r.forward.cues,[133,134]);assert.equal(r.miss.hit,null);assert.notEqual(r.forward.mirror,r.reverse.mirror);
 assert(r.mixedOverlap>1000);assert(Math.abs(r.gain-0x326d/0x345d)<1e-6);
 assert.deepEqual(r.audio,[[44100,11520,2],[44100,8064,1],[44100,31104,2],[22050,17792,1],[44100,31104,2],[44100,23040,2],[22050,12678,2]].map(x=>[...x,true]));
 for(const [group,part,file] of [["motion","Motion","actor.png"],["motion","Motion","sasuke-zy-m.png"],["motion","Motion","sound-62.wav"],["motion","Motion","sound-684.wav"],["j1","FirstJ","sound-50.wav"],["j1","FirstJ","sound-53.wav"],["reactions","Reactions","sound-1.wav"],["dash","Dash","sound-588.wav"],["dash","Dash","actor.png"]]){
  const path="**/stock-sasuke-zy-"+group+"/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async k=>!(await(await import("./original-stock-sasuke-zy.mjs"))["loadOriginalSasukeZy"+k]()),part));await p.unroute(path);
 }
 for(const [group,part,file] of [["motion","Motion","manifest.json"],["reactions","Reactions","actor.png"],["j1","FirstJ","sound-50.wav"]]){
  const path="**/stock-sasuke-zy-"+group+"/"+file;await p.route(path,async route=>{const response=await route.fetch(),buf=Buffer.from(await response.body());buf[buf.length-1]^=1;return route.fulfill({response,body:buf});});
  assert(await p.evaluate(async k=>!(await(await import("./original-stock-sasuke-zy.mjs"))["loadOriginalSasukeZy"+k]()),part));await p.unroute(path);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
