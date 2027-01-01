// Source-only full Canvas/audio gate: ordinary #640, not assist or title selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}), external=[],url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),J=await import("./stock-byakuya-first-j.mjs"),F=await import("./stock-first-j.mjs"),H=await import("./stock-second-j.mjs");
  const [motion,j,reactions]=await Promise.all([M.loadOriginalByakuyaMotion(),M.loadOriginalByakuyaFirstJ(),M.loadOriginalByakuyaReactions()]);
  if(![M.isOriginalByakuyaMotion(motion),M.isOriginalByakuyaFirstJ(j),M.isOriginalByakuyaReactions(reactions)].every(Boolean))throw Error("signed source packs");
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=230;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.b,a.c,a.d,a.e,a.f]);return draw(...v);};
  function pose(pack,f,x,dir,child=0,y=108){calls.length=0;pack.draw(ctx,f,x,y,dir,child);return calls.slice();}
  const active=pose(j,133,90,1),flipped=pose(j,134,200,-1);
  const walk=pose(motion,10,280,1,5),idle=pose(motion,1,370,1,7);
  pose(motion,968,460,-1,5);pose(reactions,878,550,1);pose(reactions,891,650,-1,3);
  pose(reactions,1061,85,1,0,215);pose(reactions,1082,190,1,0,215);pose(reactions,854,300,-1,0,215);
  pose(motion,51,400,1,0,215);pose(reactions,942,510,1,0,215);pose(motion,66,610,1,0,215);
  const pixels=ctx.getImageData(0,0,720,230).data;let visible=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  // #640 bdmn is unchanged between the jump, landing and the first J.
  // Verify the raw outer placement and local scale in both directions.
  for(const dir of [-1,1])for(const f of [46,51,56,61,66,67,68,69,70,131,132,133,134]){
   const pack=f<131?motion:j,q=pack.bodyArea(f,0,0,dir),width=22499/65536*65.95;
   const expected=[dir===1?-14.25:14.25-width,-55.6,width,87043/65536*40.5];
   if(!q||[q.x,q.y,q.width,q.height].some((v,i)=>Math.abs(v-expected[i])>1e-7)||
    !!pack.attackArea(f,0,0,dir)!==(f===133||f===134))throw Error("landing body F"+f);
  }
  const area=j.attackArea(133,0,0,1),mirror=j.attackArea(133,0,0,-1);
  let state=J.enterByakuyaFirstJ({id:"byakuya",actorSymbol:640,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  while(state.frame<133)state=J.stepByakuyaFirstJ(state,{animation:true});
  const target={id:"naruto",actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const targetBody=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0});
  const touching=state.x+area.x+area.width-targetBody.left;
  const probe=d=>J.sampleByakuyaFirstJContact(j,state,{...target,x:touching+d},{animationTick:true,opposingPair:true});
  const mirrorState0=J.enterByakuyaFirstJ({id:"byakuya",actorSymbol:640,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true});
  let reverse=mirrorState0;while(reverse.frame<133)reverse=J.stepByakuyaFirstJ(reverse,{animation:true});
  const reverseTarget=H.stockSecondJWorldRect(F.readStockFirstJFrame("naruto",1).body,{...target,x:0,facing:-1});
  const left=reverse.x+mirror.x-reverseTarget.right,reverseProbe=d=>J.sampleByakuyaFirstJContact(j,reverse,{...target,x:left+d,facing:-1},{animationTick:true,opposingPair:true});
  const probeCtx=new OffscreenCanvas(180,150).getContext("2d",{willReadFrequently:true});
  const cell=(pack,f,t)=>{probeCtx.clearRect(0,0,180,150);pack.draw(probeCtx,f,90,100,1,t);
   const px=probeCtx.getImageData(0,0,180,150).data;let alpha=0,ink=0,hash=0;for(let i=3;i<px.length;i+=4){alpha=Math.max(alpha,px[i]);if(px[i])ink++;hash=(hash*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}return [alpha,ink,hash];};
  const idleCels=new Set(Array.from({length:16},(_,i)=>cell(motion,1,i)[2])).size,walkCels=new Set(Array.from({length:17},(_,i)=>cell(motion,10+i,0)[2])).size;
  const openingCells=Array.from({length:75},(_,i)=>cell(motion,963,i)[2]);
  const buffers=[j.sound(135),reactions.sound(939),reactions.sound(949),reactions.sound(1061),motion.sound(968)];
  const pcm=await Promise.all(buffers.map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   const audible=Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(x=>Math.abs(x)>.005)).every(Boolean);
   if(out.numberOfChannels===2&&!out.getChannelData(0).some((v,i)=>v!==out.getChannelData(1)[i]))throw Error("source stereo difference missing");
   return [out.length,out.sampleRate,out.numberOfChannels,audible];
  }));
  const report={openCues:Array.from({length:38},(_,i)=>motion.sound(963+i)?963+i:null).filter(Boolean),idleCels,walkCels,openingCells,reverseHit:reverseProbe(.125),reverseMiss:reverseProbe(-.001),active,flipped,walk,idle,visible,area,mirror,pcm,hit:probe(-.125),miss:probe(.001),
   noOtherHits:[132,135].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   sourceVoices:["hurt","hurtFly","die","hurt1"].map(k=>reactions.voice(k)),
   bodyMissing:[reactions.bodyArea(891,0,0,1)],bodyRestored:[reactions.bodyArea(878,0,0,1)],
   noBorrow:M.isOriginalByakuyaFirstJ(motion)};
  for(const pack of [motion,j,reactions])pack.dispose();
  return {...report,disposed:j.attackArea(133,0,0,1)===null&&!M.isOriginalByakuyaFirstJ(j)};
 });
 assert(r.visible>2000&&r.disposed&&!r.noBorrow);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[8064,11025,2,true],[4700,22050,2,true],[15981,22050,1,true],[18609,22050,1,true]]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.equal(r.hit.hitVO.power,30);assert.equal(r.hit.frame,133);
 assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.reverseHit.rect.width-.125)<1e-8);assert.equal(r.reverseMiss,null);assert.deepEqual(r.openCues,[968]);assert.equal(r.idleCels,4);assert(r.walkCels>=8);assert.equal(new Set(r.openingCells).size,4);assert.equal(r.openingCells[0],r.openingCells[74]);assert.equal(r.openingCells[2],r.openingCells[8]);assert.notEqual(r.openingCells[2],r.openingCells[4]);assert.deepEqual(r.noOtherHits,[null,null]);
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-7, `${a} vs ${b}`);
 approx(r.area.x,-8.15);approx(r.area.y,-56.15);approx(r.area.width,54985/65536*65.95);approx(r.area.height,79222/65536*40.5);
 approx(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.active.length,1);assert.equal(r.active[0][0],1);assert.equal(r.active[0][3],1);assert.equal(r.flipped[0][0],-1);
 assert.deepEqual(r.sourceVoices,[null,null,null,null]);assert.deepEqual(r.bodyMissing,[null]);assert(r.bodyRestored.every(Boolean));
 if(process.env.BVN_BYAKUYA_SHOT)await p.screenshot({path:process.env.BVN_BYAKUYA_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","byakuya-m.png"],["FirstJ","j1","sound-124.wav"],["Reactions","reactions","sound-344.wav"],["Motion","motion","sound-629.wav"]]){
  const match="**/assets/stock-byakuya-"+group+"/"+file;await p.route(match,route=>route.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-byakuya.mjs"))["loadOriginalByakuya"+name]()),name));
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
