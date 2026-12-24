// Source-only full Canvas/audio gate: ordinary #503, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-kenpachi.mjs"),J=await import("./stock-kenpachi-first-j.mjs"),F=await import("./stock-first-j.mjs"),H=await import("./stock-second-j.mjs");
  const [motion,j,reactions]=await Promise.all([M.loadOriginalKenpachiMotion(),M.loadOriginalKenpachiFirstJ(),M.loadOriginalKenpachiReactions()]);
  if(![M.isOriginalKenpachiMotion(motion),M.isOriginalKenpachiFirstJ(j),M.isOriginalKenpachiReactions(reactions)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,137,90,1),flipped=pose(j,138,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,1151,460,-1,5);pose(reactions,1060,550,1);pose(reactions,1073,650,-1,3);
  pose(reactions,1212,85,1,0,215);pose(reactions,1232,190,1,0,215);pose(reactions,1036,300,-1,0,215);
  pose(motion,48,400,1,0,215);pose(reactions,1128,510,1,0,215);pose(motion,63,610,1,4,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(137,0,0,1),mirror=j.attackArea(137,0,0,-1);
  let state=J.enterKenpachiFirstJ({id:"kenpachi",actorSymbol:503,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<137)state=J.stepKenpachiFirstJ(state,{animation:true});
  const target={id:"naruto",actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const targetBody=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0});
  const touching=state.x+area.x+area.width-targetBody.left;
  const probe=d=>J.sampleKenpachiFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const mirrorState0=J.enterKenpachiFirstJ({id:"kenpachi",actorSymbol:503,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true});
  let reverse=mirrorState0;while(reverse.frame<137)reverse=J.stepKenpachiFirstJ(reverse,{animation:true});
  const reverseTarget=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0,facing:-1});
  const left=reverse.x+mirror.x-reverseTarget.right,reverseProbe=d=>J.sampleKenpachiFirstJContact(j,reverse,{...target,x:left+d,facing:-1},{animationTick:true,opposingPair:true});
  const probeCtx=new OffscreenCanvas(180,150).getContext("2d",{willReadFrequently:true});
  const cell=(pack,f,t)=>{probeCtx.clearRect(0,0,180,150);pack.draw(probeCtx,f,90,100,1,t);
   const px=probeCtx.getImageData(0,0,180,150).data;let alpha=0,ink=0,hash=0;for(let i=3;i<px.length;i+=4){alpha=Math.max(alpha,px[i]);if(px[i])ink++;hash=(hash*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}return [alpha,ink,hash];};
  const idleCels=new Set(Array.from({length:12},(_,i)=>cell(motion,1,i)[2])).size,walkCels=new Set(Array.from({length:9},(_,i)=>cell(motion,10+i,0)[2])).size;
  const winCtx=new OffscreenCanvas(240,160).getContext("2d",{willReadFrequently:true}),clip=winCtx.clip.bind(winCtx),maskWitness=[];
  winCtx.clip=function(path,mode){
   const tr=this.getTransform(),probe=(x,y)=>{const p=tr.transformPoint(new DOMPoint(x,y));return this.isPointInPath(path,p.x,p.y,mode);};
   maskWitness.push([mode,probe(35,30),probe(25,30),probe(-19,65),probe(-10,65)]);
   return clip(path,mode);
  };
  const winInk=(frame,face=1)=>{winCtx.clearRect(0,0,240,160);reactions.draw(winCtx,frame,120,110,face);let n=0;const data=winCtx.getImageData(0,0,240,160).data;for(let i=3;i<data.length;i+=4)if(data[i])n++;return n;};
  const masked=[winInk(1202),winInk(1205),winInk(1208),winInk(1205,-1)];
  winCtx.clip=()=>{};const exposed=[winInk(1202),winInk(1205),winInk(1208)];
  const buffers=[j.sound(138),reactions.sound(1125),reactions.sound(1206),motion.sound(1151),reactions.voice("hurt")];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   const audible=Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(x=>Math.abs(x)>.005)).every(Boolean);
   if(out.numberOfChannels===2&&!out.getChannelData(0).some((v,i)=>v!==out.getChannelData(1)[i]))throw Error("source stereo difference missing");
   return [out.length,out.sampleRate,out.numberOfChannels,audible];
  }));
  const report={openCues:Array.from({length:45},(_,i)=>motion.sound(1145+i)?1145+i:null).filter(Boolean),idleCels,walkCels,masked,exposed,maskWitness,reverseHit:reverseProbe(.125),reverseMiss:reverseProbe(-.001),active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[136,139].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   sourceVoices:["hurt","hurtFly","die","hurt1"].every(k=>reactions.voice(k)===reactions.voice("hurt"))&&!!reactions.voice("hurt"),
   bodyMissing:[reactions.bodyArea(1073,0,0,1)],bodyRestored:[reactions.bodyArea(1060,0,0,1)],
   noBorrow:M.isOriginalKenpachiFirstJ(motion)};
  for(const pack of [motion,j,reactions])pack.dispose();
  return {...report,disposed:j.attackArea(137,0,0,1)===null&&!M.isOriginalKenpachiFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[4700,22050,2,true],[21888,11025,1,true],[11846,11025,1,true],[7200,11025,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,40);assert.equal(r.hit.frame,137);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.reverseHit.rect.width-.125)<1e-8);assert.equal(r.reverseMiss,null);assert.deepEqual(r.openCues,[1151]);assert.equal(r.idleCels,4);assert.equal(r.walkCels,8);
 assert.deepEqual(r.maskWitness[1],["evenodd",false,true,false,true]);assert.deepEqual(r.maskWitness[3],["evenodd",false,true,false,true]);
 assert(r.exposed[0]>r.masked[0]&&r.exposed[1]>r.masked[1]&&r.masked[2]>r.masked[1]);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7, `${a} vs ${b}`);
 approx(r.area.x,-39.4);approx(r.area.y,-23.9-18.8*65582/65536);approx(r.area.width,92668/65536*65.95);approx(r.area.height,55313/65536*40.5*65582/65536);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert.equal(r.active[0][0],1);assert.equal(r.active[0][3],65582/65536);assert.equal(r.flipped[0][0],-1);
 assert(r.sourceVoices);assert.deepEqual(r.bodyMissing,[null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_KENPACHI_SHOT)await p.screenshot({path:process.env.BVN_KENPACHI_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","kenpachi-m.png"],["FirstJ","j1","sound-55.wav"],["Reactions","reactions","sound-1.wav"],["Reactions","reactions","sound-277.wav"],["Motion","motion","sound-498.wav"]]){
  const match="**/assets/stock-kenpachi-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-kenpachi.mjs"))["loadOriginalKenpachi"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
