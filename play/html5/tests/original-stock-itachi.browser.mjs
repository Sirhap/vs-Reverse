// Source-only full Canvas/audio gate: ordinary #566, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),J=await import("./stock-itachi-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all([M.loadOriginalItachiMotion(),M.loadOriginalItachiFirstJ(),M.loadOriginalItachiReactions(),M.loadOriginalItachiDash()]);
  if(![M.isOriginalItachiMotion(motion),M.isOriginalItachiFirstJ(j),M.isOriginalItachiReactions(reactions),M.isOriginalItachiDash(dash)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,139,90,1),flipped=pose(j,140,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,1066,460,-1);pose(reactions,968,550,1);pose(reactions,981,650,-1,3);
  pose(reactions,1144,85,1,0,215);pose(reactions,1172,190,1,0,215);pose(reactions,950,300,-1,0,215);
  pose(motion,46,400,1,0,215);pose(reactions,1037,510,1,0,215);pose(dash,27,610,1,0,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(139,0,0,1),mirror=j.attackArea(139,0,0,-1);
  let state=J.enterItachiFirstJ({id:"itachi",actorSymbol:566,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<139)state=J.stepItachiFirstJ(state,{animation:true});
  const touching=state.x+area.x+area.width+10.55,target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const probe=d=>J.sampleItachiFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const buffers=[j.sound(140),motion.sound(1065),reactions.sound(1035),reactions.sound(1045),reactions.sound(1143),reactions.voice("hurt1"),reactions.voice("hurt2"),reactions.voice("die")];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[138,141].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   hidden:[pose(dash,29,100,1).length,pose(reactions,1035,100,1).length,pose(reactions,1162,100,1).length],
   bodyMissing:[dash.bodyArea(26,0,0,1),reactions.bodyArea(981,0,0,1)],bodyRestored:[dash.bodyArea(34,0,0,1),reactions.bodyArea(968,0,0,1)],
   noBorrow:M.isOriginalItachiFirstJ(motion)};
  for(const pack of [motion,j,reactions,dash])pack.dispose();
  return {...report,disposed:j.attackArea(139,0,0,1)===null&&!M.isOriginalItachiFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[10656,11025,1,true],[8064,11025,2,true],[4700,22050,2,true],[34560,11025,1,true],[6048,11025,1,true],[6624,11025,1,true],[26784,11025,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,30);assert.equal(r.hit.frame,139);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7);
 approx(r.area.x,6.108001708984375);approx(r.area.y,-49.53684997558594);approx(r.area.width,52.980387310590594);approx(r.area.height,18.93738245917484);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert(r.active[0][0]>1&&r.flipped[0][0]<-1);
 assert.deepEqual(r.hidden,[0,0,0]);assert.deepEqual(r.bodyMissing,[null,null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_ITACHI_SHOT)await p.screenshot({path:process.env.BVN_ITACHI_SHOT});
 for(const [name,group,file] of [["Motion","motion","itachi-m.png"],["FirstJ","j1","sound-88.wav"],["Reactions","reactions","sound-2.wav"],["Dash","dash","actor.png"]]){
  const match="**/assets/stock-itachi-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-itachi.mjs"))["loadOriginalItachi"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
