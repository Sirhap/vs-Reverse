import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-kakashi-sw.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-kakashi-sw.mjs"),J=await import("./stock-kakashi-sw-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalKakashiSw"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("missing signed pack");
  const c=new OffscreenCanvas(240,180),ctx=c.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const draw0=ctx.drawImage.bind(ctx),commands=[];let forcedNormal=false;
  ctx.drawImage=function(...v){commands.push([this.globalCompositeOperation,v[2]]);if(forcedNormal)this.globalCompositeOperation="source-over";return draw0(...v);};
  const cell=(pack,f,t=0,shadow=false,d=1,bg=false)=>{
   commands.length=0;ctx.clearRect(0,0,240,180);if(bg){ctx.fillStyle="#405060";ctx.fillRect(0,0,240,180);}
   if(!pack.draw(ctx,f,120,135,d,t,shadow))throw Error("invalid frame "+f);return {px:ctx.getImageData(0,0,240,180).data,commands:commands.slice()};
  };
  const hash=a=>a.px.reduce((s,c)=>(Math.imul(s,65599)+c)>>>0,0),ink=a=>a.px.some((v,i)=>i%4===3&&v>0);
  const idle=Array.from({length:16},(_,i)=>hash(cell(motion,1,i))),walk=Array.from({length:16},(_,i)=>hash(cell(motion,10+i)));
  const hurt=[1192,1199,1205,1223,1232,1259,1261,1359,1383,1389,1417].map(f=>[f,ink(cell(reactions,f)),!!reactions.bodyArea(f,100,120,1)]);
  const jump=[50,55,60,65,70,75].map(f=>hash(cell(motion,f,0)));
  const opening=[1291,1292,1293,1294,1296,1298,1300,1302,1304,1306,1308,1310,1311,1322].map(f=>{const v=cell(motion,f,0,false,1,true);return [f,hash(v),v.commands];});
  const actual=cell(motion,1298,0,false,1,true).px;forcedNormal=true;
  const forced=cell(motion,1298,0,false,1,true).px;forcedNormal=false;
  let screenPixels=0;for(let i=0;i<actual.length;i+=4)if(actual[i]!==forced[i]||actual[i+1]!==forced[i+1]||actual[i+2]!==forced[i+2])screenPixels++;
  const colored=cell(dash,35),shadow=cell(dash,35,0,true);let tint=0;
  for(let i=0;i<colored.px.length;i+=4){const a=colored.px,z=shadow.px;if(a[i+3]!==z[i+3])throw Error("dash alpha");if(a[i+3]===255){tint++;if(a[i]!==12||a[i+1]!==15||a[i+2]!==10||z[i]!==0||z[i+1]!==0||z[i+2]!==0)throw Error("real tint and offset");}}
  const audio=await Promise.all([j.sound(145),j.sound(149),motion.sound(1292),motion.sound(1322),reactions.sound(1389),reactions.voice("hurt1"),reactions.voice("hurt2"),reactions.voice(" snd_die")].map(async s=>{
   const ac=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const out=await ac.startRendering();
   return [out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const test=(dir,x)=>{
   let s=J.enterKakashiSwFirstJ({id:"kakashi_sw",actorSymbol:551,frame:1,pose:"idle",x:100,y:570,vecX:0,vecY:0,facing:dir},{attack:true},{alive:true,grounded:true});
   const cues=[];s=J.stepKakashiSwFirstJ(s,{animation:false});cues.push(s.soundFrame);
   s=J.stepKakashiSwFirstJ(s,{animation:false});cues.push(s.soundFrame);
   while(s.frame<149){s=J.stepKakashiSwFirstJ(s,{animation:true});if(s.soundFrame)cues.push(s.soundFrame);}
   const launch=[s.vecX,s.dampingX],target={id:"ichigo",actorSymbol:642,x,y:570,facing:-dir,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true};
   return {launch,cues,hit:J.sampleKakashiSwFirstJContact(j,s,target,{animationTick:true,opposingPair:true}),mirror:hash(cell(j,149,0,false,dir))};
  };
  const fs=Array.from({length:13},(_,i)=>145+i).filter(f=>j.attackArea(f,0,0,1)),forward=test(1,124),reverse=test(-1,76),miss=test(1,210);
  const absent=[motion.sound(1291),reactions.voice("die")];[motion,j,reactions,dash].forEach(v=>v.dispose());
  return {idle,walk,jump,hurt,opening,screenPixels,tint,audio,fs,forward,reverse,miss,absent,closed:!M.isOriginalKakashiSwMotion(motion)};
 });
 assert.equal(new Set(r.idle).size,3);assert(new Set(r.walk).size>=6);assert(r.hurt.every(v=>v[1]));assert(r.hurt.find(v=>v[0]===1192)[2]&&!r.hurt.find(v=>v[0]===1205)[2]);assert(r.tint>300&&r.screenPixels>30&&r.closed);
 assert(r.opening.filter(v=>v[0]>=1292&&v[0]<=1310).every(v=>v[2].length===2&&v[2][1][0]==="screen"));
 assert(r.opening.filter(v=>v[0]<1292||v[0]>1310).every(v=>v[2].length===1&&v[2][0][0]==="source-over"));assert(new Set(r.opening.filter(v=>v[0]>=1292&&v[0]<=1310).map(v=>v[2][1][1])).size>=5);
 assert.deepEqual(r.fs,[149,150]);assert.deepEqual(r.absent,[null,null]);assert.equal(r.forward.hit.hitVO.power,40);assert.equal(r.reverse.hit.hitVO.hitx,3);assert.equal(r.forward.hit.hitVO.hitType,2);assert.deepEqual(r.forward.launch,[3,0]);assert.deepEqual(r.reverse.launch,[-3,0]);assert.deepEqual(r.forward.cues,[145,null,149]);assert.equal(r.miss.hit,null);assert.notEqual(r.forward.mirror,r.reverse.mirror);
 assert.deepEqual(r.audio,[[22050,10944,1],[44100,8064,1],[22050,59328,1],[22050,44928,1],[22050,59328,1],[22050,14400,1],[22050,18432,1],[22050,73728,1]].map(x=>[...x,true]));
 for(const [group,part,file] of [["motion","Motion","actor.png"],["motion","Motion","kakashi-sw-m.png"],["motion","Motion","sound-456.wav"],["j1","FirstJ","sound-97.wav"],["j1","FirstJ","sound-53.wav"],["reactions","Reactions","sound-1.wav"],["reactions","Reactions","sound-3.wav"],["dash","Dash","actor.png"]]){
  const path="**/stock-kakashi-sw-"+group+"/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async k=>!(await(await import("./original-stock-kakashi-sw.mjs"))["loadOriginalKakashiSw"+k]()),part));await p.unroute(path);
 }
 for(const [group,part,file] of [["motion","Motion","manifest.json"],["reactions","Reactions","actor.png"],["j1","FirstJ","sound-97.wav"]]){
  const path="**/stock-kakashi-sw-"+group+"/"+file;await p.route(path,async route=>{const response=await route.fetch(),buf=Buffer.from(await response.body());buf[buf.length-1]^=1;return route.fulfill({response,body:buf});});
  assert(await p.evaluate(async k=>!(await(await import("./original-stock-kakashi-sw.mjs"))["loadOriginalKakashiSw"+k]()),part));await p.unroute(path);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
