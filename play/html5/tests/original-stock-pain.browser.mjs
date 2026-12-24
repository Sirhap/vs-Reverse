// Source-only full Canvas/audio gate: ordinary #622, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-pain.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-pain.mjs"),J=await import("./stock-pain-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all([M.loadOriginalPainMotion(),M.loadOriginalPainFirstJ(),M.loadOriginalPainReactions(),M.loadOriginalPainDash()]);
  if(![M.isOriginalPainMotion(motion),M.isOriginalPainFirstJ(j),M.isOriginalPainReactions(reactions),M.isOriginalPainDash(dash)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,172,90,1),flipped=pose(j,173,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,1255,460,-1);pose(reactions,1151,550,1);pose(reactions,1164,650,-1,3);
  pose(reactions,1324,85,1,0,215);pose(reactions,1354,190,1,0,215);pose(reactions,1133,300,-1,0,215);
  pose(motion,46,400,1,0,215);pose(reactions,1220,510,1,0,215);pose(dash,27,610,1,0,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(172,0,0,1),mirror=j.attackArea(172,0,0,-1);
  let state=J.enterPainFirstJ({id:"pain",actorSymbol:622,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<172)state=J.stepPainFirstJ(state,{animation:true});
  const touching=state.x+area.x+area.width+10.55,target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const probe=d=>J.samplePainFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const mirrorState0=J.enterPainFirstJ({id:"pain",actorSymbol:622,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true});
  let reverse=mirrorState0;while(reverse.frame<172)reverse=J.stepPainFirstJ(reverse,{animation:true});
  const left=reverse.x+mirror.x-10.55,reverseProbe=d=>J.samplePainFirstJContact(j,reverse,{...target,x:left+d,facing:-1},{animationTick:true,opposingPair:true});
  const probeCtx=new OffscreenCanvas(180,150).getContext("2d",{willReadFrequently:true});
  const cell=(pack,f,t)=>{probeCtx.clearRect(0,0,180,150);pack.draw(probeCtx,f,90,100,1,t);
   const px=probeCtx.getImageData(0,0,180,150).data;let alpha=0,ink=0,hash=0;for(let i=3;i<px.length;i+=4){alpha=Math.max(alpha,px[i]);if(px[i])ink++;hash=(hash*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}return [alpha,ink,hash];};
  const idleCels=new Set(Array.from({length:8},(_,i)=>cell(motion,1,i)[2])).size,walkCels=new Set(Array.from({length:12},(_,i)=>cell(motion,10,i)[2])).size;
  const dashOpacity=Array.from({length:11},(_,i)=>cell(dash,25+i,i)[0]);
  const buffers=[j.sound(172),motion.sound(1254),reactions.sound(1218),reactions.sound(1228),reactions.sound(1323),reactions.voice("hurt")];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={idleCels,walkCels,dashOpacity,reverseHit:reverseProbe(.125),reverseMiss:reverseProbe(-.001),active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[171,174].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   dashDraw:[25,26,27,28,29,30,31,32,33,34,35].map(f=>pose(dash,f,100,1,f-25).length),
   sharedVoice:reactions.voice("hurt")===reactions.voice("hurtFly")&&reactions.voice("hurt")===reactions.voice("die"),
   bodyMissing:[dash.bodyArea(26,0,0,1),reactions.bodyArea(1164,0,0,1)],bodyRestored:[dash.bodyArea(34,0,0,1),reactions.bodyArea(1151,0,0,1)],
   noBorrow:M.isOriginalPainFirstJ(motion)};
  for(const pack of [motion,j,reactions,dash])pack.dispose();
  return {...report,disposed:j.attackArea(172,0,0,1)===null&&!M.isOriginalPainFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[8064,44100,1,true],[8064,11025,2,true],[4700,22050,2,true],[32321,11025,1,true],[3219,11025,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,30);assert.equal(r.hit.frame,172);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.reverseHit.rect.width-.125)<1e-8);assert.equal(r.reverseMiss,null);assert(r.idleCels>=3&&r.walkCels>=5);assert.deepEqual(r.dashOpacity,[255,255,242,230,217,204,217,230,242,255,255]);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7);
 approx(r.area.x,11.465512084960938);approx(r.area.y,-48.23572692871093);approx(r.area.width,24.236909788241608);approx(r.area.height,48.985570600256324);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert(r.active[0][0]>1&&r.flipped[0][0]<-1);
 assert(r.dashDraw.every(n=>n===1)&&r.sharedVoice);assert.deepEqual(r.bodyMissing,[null,null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_PAIN_SHOT)await p.screenshot({path:process.env.BVN_PAIN_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","pain-m.png"],["FirstJ","j1","sound-43.wav"],["Reactions","reactions","sound-1.wav"],["Dash","dash","actor.png"]]){
  const match="**/assets/stock-pain-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-pain.mjs"))["loadOriginalPain"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
