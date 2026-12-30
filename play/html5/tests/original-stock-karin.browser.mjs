// Original source signed actor component; no default battle or Arcade completion implied.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-karin.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-karin.mjs"),J=await import("./stock-karin-first-j.mjs");
  const [motion,j,reactions]=await Promise.all([M.loadOriginalKarinMotion(),M.loadOriginalKarinFirstJ(),M.loadOriginalKarinReactions()]);
  if(![M.isOriginalKarinMotion(motion),M.isOriginalKarinFirstJ(j),M.isOriginalKarinReactions(reactions)].every(Boolean))throw Error("signed packs");
  const canvas=document.createElement("canvas");canvas.width=560;canvas.height=160;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f,this.globalAlpha]);return draw(...v);};
  function snapshot(pack,f,x,dir,child=0){calls.length=0;pack.draw(ctx,f,x,120,dir,child);return calls.slice();}
  const active=snapshot(j,167,90,1),flipped=snapshot(j,167,165,-1);snapshot(motion,1110,245,1,2);
  const victorious=snapshot(reactions,1194,325,1);snapshot(reactions,989,425,-1);snapshot(motion,1,500,1,11);
  const pixels=ctx.getImageData(0,0,560,160).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  const area=j.attackArea(167,0,0,1),mirror=j.attackArea(167,0,0,-1);
  let state=J.enterKarinFirstJ({id:"karin",actorSymbol:425,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<167)state=J.stepKarinFirstJ(state,{animation:true});
  const touching=state.x+area.x+area.width+10.55, target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const probe=d=>J.sampleKarinFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const buffers=[j.sound(167),motion.sound(1080),motion.sound(1110),reactions.sound(1053),reactions.sound(1183)];
  const pcm=await Promise.all(buffers.map(async src=>{
   const context=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=context.createBufferSource();
   node.buffer=src;node.connect(context.destination);node.start();const out=await context.startRendering();
   return [out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={active,flipped,victorious,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[166,169].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   noVoice:reactions.voice("hurt"),noBorrow:M.isOriginalKarinFirstJ(motion)};
  for(const pack of [motion,j,reactions])pack.dispose();
  return {...report,disposed:j.attackArea(167,0,0,1)===null&&!M.isOriginalKarinFirstJ(j)};
 });
 assert(r.visible>1000&&r.disposed&&!r.noBorrow&&r.noVoice===null);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[21376,22050,1,true],[19121,22050,1,true],[8064,11025,2,true],[24203,22050,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,20);assert.equal(r.hit.frame,167);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7);
 approx(r.area.x,4.048843383789063);approx(r.area.y,-41.151876049349084);approx(r.area.width,25.83826743904501);approx(r.area.height,17.612798290560022);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert(r.active[0][1]<0&&r.active[0][2]>0&&r.flipped[0][2]<0);
 assert.equal(r.victorious.length,3);approx(r.victorious[2][6],213/256);
 if(process.env.BVN_KARIN_SHOT)await p.screenshot({path:process.env.BVN_KARIN_SHOT});
 for(const [name,group,file] of [["Motion","motion","karin-m.png"],["FirstJ","j1","sound-44.wav"],["Reactions","reactions","actor.png"]]){
  const match="**/assets/stock-karin-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-karin.mjs"))["loadOriginalKarin"+name]()),name));
  await p.unroute(match);
 }
 // Optional signed groups fail independently; the ordinary fighter is not a
 // substitute for the missing training art. Dispose revokes its admission.
 for(const [group,expected] of [["chain",[false,false,false]],["down-j",[true,false,true]],["projectiles",[true,true,false]]]){
  const match="**/assets/stock-karin-"+group+"/actor.png";let blocked=0;
  await p.route(match,route=>{blocked++;return route.abort();});
  const gates=await p.evaluate(async()=>{
   const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
   const {isTrainingCandidateEntry}=await import("./stock-training-candidate-lane.mjs");
   const entry=await loadOriginalArcadeSecondFighter({id:"karin",seat:2,training:true});
   if(!isTrainingCandidateEntry(entry))throw Error("missing signed base fighter");
   const fields=[!!entry.karinChain,!!entry.karinDirections?.["down-j"],!!entry.karinProjectiles];
   entry.dispose();return {fields,revoked:!isTrainingCandidateEntry(entry)};
  });
  assert(blocked>0);assert.deepEqual(gates,{fields:expected,revoked:true});
  await p.unroute(match);
 }
 // Non-training CPU admission requests no training groups and retains ordinary J.
 const chainURL="**/assets/stock-karin-chain/**";let trainingRequests=0;
 await p.route(chainURL,route=>{trainingRequests++;return route.abort();});
 const ordinary=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {isTrainingCandidateEntry,candidateJAudio}=await import("./stock-training-candidate-lane.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"karin",seat:2,training:false});
  if(!isTrainingCandidateEntry(e))throw Error("missing signed non-training fighter");
  const result=[!!e.karinChain,!!e.karinDirections,candidateJAudio(e).ids];e.dispose();return result;
 });
 assert.deepEqual(ordinary,[false,false,[167]]);assert.equal(trainingRequests,0);await p.unroute(chainURL);
 console.log(JSON.stringify(r));
}finally{await b.close();}
