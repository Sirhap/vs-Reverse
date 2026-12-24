// Source-only full Canvas/audio gate: ordinary #906, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-madara.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-madara.mjs"),J=await import("./stock-madara-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all([M.loadOriginalMadaraMotion(),M.loadOriginalMadaraFirstJ(),M.loadOriginalMadaraReactions(),M.loadOriginalMadaraDash()]);
  if(![M.isOriginalMadaraMotion(motion),M.isOriginalMadaraFirstJ(j),M.isOriginalMadaraReactions(reactions),M.isOriginalMadaraDash(dash)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,117,90,1),flipped=pose(j,118,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,1024,460,-1);pose(reactions,935,550,1);pose(reactions,948,650,-1,3);
  pose(reactions,1117,85,1,0,215);pose(reactions,1157,190,1,0,215);pose(reactions,974,300,-1,0,215);
  pose(motion,46,400,1,0,215);pose(reactions,999,510,1,0,215);pose(dash,27,610,1,0,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(117,0,0,1),mirror=j.attackArea(117,0,0,-1);
  let state=J.enterMadaraFirstJ({id:"madara",actorSymbol:906,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<117)state=J.stepMadaraFirstJ(state,{animation:true});
  const touching=state.x+area.x+area.width+10.55,target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const probe=d=>J.sampleMadaraFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const mirrorState0=J.enterMadaraFirstJ({id:"madara",actorSymbol:906,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true});
  let reverse=mirrorState0;while(reverse.frame<117)reverse=J.stepMadaraFirstJ(reverse,{animation:true});
  const left=reverse.x+mirror.x-10.55,reverseProbe=d=>J.sampleMadaraFirstJContact(j,reverse,{...target,x:left+d,facing:-1},{animationTick:true,opposingPair:true});
  const probeCtx=new OffscreenCanvas(180,150).getContext("2d",{willReadFrequently:true});
  const cell=(pack,f,t)=>{probeCtx.clearRect(0,0,180,150);pack.draw(probeCtx,f,90,100,1,t);
   const px=probeCtx.getImageData(0,0,180,150).data;let alpha=0,ink=0,hash=0;for(let i=3;i<px.length;i+=4){alpha=Math.max(alpha,px[i]);if(px[i])ink++;hash=(hash*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}return [alpha,ink,hash];};
  const idleCels=new Set(Array.from({length:8},(_,i)=>cell(motion,1,i)[2])).size,walkCels=new Set(Array.from({length:7},(_,i)=>cell(motion,10+i,0)[2])).size;
  const dashOpacity=Array.from({length:9},(_,i)=>cell(dash,27+i,i)[0]);
  const buffers=[j.sound(116),motion.sound(1022),reactions.sound(1116),reactions.voice("hurt1"),reactions.voice("hurt2"),reactions.voice("die")];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={idleCels,walkCels,dashOpacity,reverseHit:reverseProbe(.125),reverseMiss:reverseProbe(-.001),active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[116,119].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   dashDraw:[27,28,29,30,31,32,33,34,35].map(f=>pose(dash,f,100,1,f-27).length),
   sourceVoices:reactions.voice("hurt1")===reactions.voice("hurtFly")&&reactions.voice("hurt1")!==reactions.voice("hurt2")&&reactions.voice("die")!==reactions.voice("hurt1"),
   bodyMissing:[reactions.bodyArea(948,0,0,1)],bodyRestored:[...Array.from({length:9},(_,i)=>dash.bodyArea(27+i,0,0,1)),reactions.bodyArea(935,0,0,1)],
   noBorrow:M.isOriginalMadaraFirstJ(motion)};
  for(const pack of [motion,j,reactions,dash])pack.dispose();
  return {...report,disposed:j.attackArea(117,0,0,1)===null&&!M.isOriginalMadaraFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[19580,11025,1,true],[26724,11025,1,true],[4788,11025,1,true],[5027,11025,1,true],[6350,11025,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,30);assert.equal(r.hit.frame,117);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.reverseHit.rect.width-.125)<1e-8);assert.equal(r.reverseMiss,null);assert.equal(r.idleCels,4);assert.equal(r.walkCels,6);assert.deepEqual(r.dashOpacity.slice(2,5),[0,0,0]);assert(r.dashOpacity[0]>0&&r.dashOpacity[5]>0);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7);
 approx(r.area.x,-4.170013427734375);approx(r.area.y,-45.048179626464844);approx(r.area.width,31.020447923010213);approx(r.area.height,24.100357057526708);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert(Math.abs(r.active[0][0]-52429/65536)<1e-8&&Math.abs(r.active[0][3]-51922/65536)<1e-8&&r.flipped[0][0]<0);
 assert.deepEqual(r.dashDraw,[1,1,0,0,0,1,1,1,1]);assert(r.sourceVoices);assert.deepEqual(r.bodyMissing,[null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_MADARA_SHOT)await p.screenshot({path:process.env.BVN_MADARA_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","madara-m.png"],["FirstJ","j1","sound-113.wav"],["Reactions","reactions","sound-2.wav"],["Dash","dash","actor.png"]]){
  const match="**/assets/stock-madara-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-madara.mjs"))["loadOriginalMadara"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
