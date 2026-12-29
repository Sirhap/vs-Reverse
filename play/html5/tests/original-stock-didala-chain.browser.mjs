import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-didala.mjs",url).href);
 const evidence=await p.evaluate(async()=>{
  const m=await import("./original-stock-didala.mjs"),pack=await m.loadOriginalDidalaChain();
  if(!m.isOriginalDidalaChain(pack)||m.isOriginalDidalaFirstJ(pack))throw Error("source signature");
  const q=new OffscreenCanvas(200,200).getContext("2d"),paint=[],rects=[];
  const frames=[...[...Array(18)].map((_,i)=>141+i),...[...Array(20)].map((_,i)=>160+i),...[...Array(28)].map((_,i)=>182+i)];
  for(const f of frames){
   for(const face of [-1,1]){
    q.clearRect(0,0,200,200);if(!pack.draw(q,f,100,150,face))throw Error("source frame "+f);
    const rgba=q.getImageData(0,0,200,200).data;let ink=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])ink++;
    if(!ink||!pack.bodyArea(f,0,0,face))throw Error("missing actual body "+f);paint.push([f,face,ink]);
    const hit=pack.attackArea(f,0,0,face);if(hit)rects.push([f,face,hit]);
   }
  }
  const pcm=[];for(const f of [145,162,163,184,186]){
   const audio=pack.sound(f),o=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),node=o.createBufferSource();node.buffer=audio;node.connect(o.destination);node.start();
   const out=await o.startRendering();pcm.push([f,out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(v=>Math.abs(v)>.005)]);
  }
  const j=await import("./stock-didala-first-j.mjs"),first=await m.loadOriginalDidalaFirstJ();
  const routes=[];
  for(const dir of [-1,1]){
   let a=j.enterDidalaFirstJ({id:"didala",actorSymbol:524,x:0,y:570,facing:dir,vecX:0,vecY:0,pose:"idle",frame:1},{attack:true},{alive:true,grounded:true}),clock=[];
   while(a.pose!=="idle"&&clock.length<150){clock.push([a.frame,a.actionLabel,a.vecX,a.dampingX,a.soundFrame,a.actionState]);a=j.stepDidalaFirstJ(a,{animation:true,input:{attack:true},chainPack:pack});}
   if(a.pose!=="idle"||a.frame!==1)throw Error("native chain idle");
   const by=f=>clock.find(r=>r[0]===f);if(by(143)[2]!==5*dir||by(143)[3]!==.5||by(161)[2]!==13*dir||by(161)[3]!==.7||by(186)[2]!==10*dir||by(186)[3]!==1||by(201)[5]!==40)throw Error("root source motion");
   if(j.readDidalaChainHitVO(pack,{frame:164,actionLabel:"砍3"})||j.readDidalaFirstJHitVO(first,{frame:127,actionLabel:"砍1"}))throw Error("unsigned fake");
   routes.push({dir,cues:clock.filter(r=>r[4]).map(r=>r[4]),roots:[by(143),by(161),by(186),by(201)]});
  }
  first.dispose();pack.dispose();return {paint,rects,pcm,routes,disposed:!m.isOriginalDidalaChain(pack)&&!pack.bodyArea(145,0,0,1)};
 });
 assert.equal(evidence.routes.length,2);for(const r of evidence.routes)assert.deepEqual(r.cues,[128,145,162,163,184,186]);assert.equal(evidence.paint.length,132);assert.equal(evidence.rects.length,18);assert(evidence.disposed);
 assert.deepEqual([...new Set(evidence.rects.map(r=>r[0]))],[145,146,147,164,165,166,186,187,188]);
 for(let i=0;i<evidence.rects.length;i+=2){const a=evidence.rects[i][2],b=evidence.rects[i+1][2];assert(Math.abs(a.x+b.x+b.width)<1e-9&&a.y===b.y&&a.width===b.width&&a.height===b.height);}
 assert.deepEqual(evidence.pcm,[[145,44100,8064,1,true],[162,11025,4156,1,true],[163,11025,4130,1,true],[184,11025,4791,1,true],[186,11025,4130,1,true]]);
 for(const path of ["stock-didala-chain/actor.png","stock-didala-chain/sound-101.wav","stock-didala-j1/sound-46.wav"]){const glob="**/assets/"+path;await p.route(glob,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-didala.mjs")).loadOriginalDidalaChain())));await p.unroute(glob);}
 console.log(JSON.stringify({paint:evidence.paint.length,markers:evidence.rects.length,pcm:evidence.pcm,missing:3,disposed:evidence.disposed}));
}finally{await browser.close();}
