// Source-only full Canvas/audio gate: ordinary #541, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-chad.mjs"),J=await import("./stock-chad-first-j.mjs"),F=await import("./stock-first-j.mjs"),H=await import("./stock-second-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all([M.loadOriginalChadMotion(),M.loadOriginalChadFirstJ(),M.loadOriginalChadReactions(),M.loadOriginalChadDash()]);
  if(![M.isOriginalChadMotion(motion),M.isOriginalChadFirstJ(j),M.isOriginalChadReactions(reactions),M.isOriginalChadDash(dash)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,165,90,1),flipped=pose(j,166,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,947,460,-1);pose(reactions,859,550,1);pose(reactions,872,650,-1,3);
  pose(reactions,1030,85,1,0,215);pose(reactions,1143,190,1,0,215);pose(reactions,835,300,-1,0,215);
  pose(motion,57,400,1,0,215);pose(reactions,923,510,1,0,215);pose(dash,33,610,1,0,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(165,0,0,1),mirror=j.attackArea(165,0,0,-1);
  let state=J.enterChadFirstJ({id:"chad",actorSymbol:541,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<165)state=J.stepChadFirstJ(state,{animation:true});
  const target={id:"naruto",actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const targetBody=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0});
  const touching=state.x+area.x+area.width-targetBody.left;
  const probe=d=>J.sampleChadFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const mirrorState0=J.enterChadFirstJ({id:"chad",actorSymbol:541,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true});
  let reverse=mirrorState0;while(reverse.frame<165)reverse=J.stepChadFirstJ(reverse,{animation:true});
  const reverseTarget=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0,facing:-1});
  const left=reverse.x+mirror.x-reverseTarget.right,reverseProbe=d=>J.sampleChadFirstJContact(j,reverse,{...target,x:left+d,facing:-1},{animationTick:true,opposingPair:true});
  const probeCtx=new OffscreenCanvas(180,150).getContext("2d",{willReadFrequently:true});
  const cell=(pack,f,t)=>{probeCtx.clearRect(0,0,180,150);pack.draw(probeCtx,f,90,100,1,t);
   const px=probeCtx.getImageData(0,0,180,150).data;let alpha=0,ink=0,hash=0;for(let i=3;i<px.length;i+=4){alpha=Math.max(alpha,px[i]);if(px[i])ink++;hash=(hash*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}return [alpha,ink,hash];};
  const idleCels=new Set(Array.from({length:12},(_,i)=>cell(motion,1,i)[2])).size,walkCels=new Set(Array.from({length:17},(_,i)=>cell(motion,10+i,0)[2])).size;
  const dashOpacity=Array.from({length:15},(_,i)=>cell(dash,32+i,i)[0]);
  const buffers=[j.sound(165),motion.sound(944),reactions.sound(1029),reactions.voice("hurt")];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={idleCels,walkCels,dashOpacity,reverseHit:reverseProbe(.125),reverseMiss:reverseProbe(-.001),active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[164,167].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   dashDraw:Array.from({length:15},(_,i)=>pose(dash,32+i,100,1,i).length),
   sourceVoices:reactions.voice("hurt")===reactions.voice("hurtFly")&&reactions.voice("die")===reactions.voice("hurt1"),
   bodyMissing:[reactions.bodyArea(872,0,0,1)],bodyRestored:[...Array.from({length:15},(_,i)=>dash.bodyArea(32+i,0,0,1)),reactions.bodyArea(859,0,0,1)],
   noBorrow:M.isOriginalChadFirstJ(motion)};
  for(const pack of [motion,j,reactions,dash])pack.dispose();
  return {...report,disposed:j.attackArea(165,0,0,1)===null&&!M.isOriginalChadFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[23040,44100,1,true],[112896,44100,1,true],[13824,44100,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,20);assert.equal(r.hit.frame,165);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.reverseHit.rect.width-.125)<1e-8);assert.equal(r.reverseMiss,null);assert.equal(r.idleCels,4);assert(r.walkCels>=8);assert(r.dashOpacity.every(v=>v>0));assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7);
 approx(r.area.x,-4.4);approx(r.area.y,-44.05);approx(r.area.width,36.92982635498047);approx(r.area.height,23.69524383544922);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert.equal(r.active[0][0],1);assert.equal(r.active[0][3],1);assert.equal(r.flipped[0][0],-1);
 assert(r.dashDraw.every(v=>v===1));assert(r.sourceVoices);assert.deepEqual(r.bodyMissing,[null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_CHAD_SHOT)await p.screenshot({path:process.env.BVN_CHAD_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","chad-m.png"],["FirstJ","j1","sound-114.wav"],["Reactions","reactions","sound-1.wav"],["Dash","dash","actor.png"]]){
  const match="**/assets/stock-chad-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-chad.mjs"))["loadOriginalChad"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
