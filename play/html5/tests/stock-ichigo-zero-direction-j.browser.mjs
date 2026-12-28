import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-direction-j.mjs"),pack=await S.loadOriginalIchigoZeroDirectionJ();
  if(!S.isOriginalIchigoZeroDirectionJ(pack)||S.isOriginalIchigoZeroDirectionJ({...pack}))throw Error("direction pin");
  const ctx=new OffscreenCanvas(400,350).getContext("2d"),draws=[],marks=[],clips=[],paths=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_zero",actorSymbol:270,active:"move",actionState:0,pose:"idle",frame:1,x:180,y:260,facing,alive:true,grounded:true};
   if(J.enterIchigoZeroDirectionJ(pack,{...a,pose:"walk",frame:12},{down:true,attack:true})||J.enterIchigoZeroDirectionJ({...pack},a,{down:true,attack:true}))throw Error("wrong lower entry");
   for(const f of [...Array.from({length:25},(_,i)=>157+i),...Array.from({length:25},(_,i)=>197+i)]){
    ctx.clearRect(0,0,400,350);if(!pack.draw(ctx,f,180,260,facing))throw Error("actor frame");const pix=ctx.getImageData(0,0,400,350).data;let ink=0;for(let i=3;i<pix.length;i+=4)if(pix[i])ink++;if(!ink)throw Error("blank");draws.push(ink);
    const m=pack.attackArea(f,180,260,facing),c=pack.checkerArea(f,180,260,facing);if(m||c)marks.push([facing,f,Boolean(m),Boolean(c)]);
   }
   let s=J.enterIchigoZeroDirectionJ(pack,a,{down:true,attack:true});if(s.vecX!==21*facing)throw Error("F157 raw");
   s=J.stepIchigoZeroDirectionJ(pack,s,{animation:true,constrainedX:180});if(s.frame!==158||s.qiDelta!==10||!s.dashCue)throw Error("F158 cues");
   const mark=pack.checkerArea(158,180+21*facing*.5,260,facing);
   s=J.stepIchigoZeroDirectionJ(pack,s,{animation:false,constrainedX:180,targetBody:mark});
   if(!s.triggered||s.frame!==163||s.vecX!==21*facing||s.dampingX!==4.2||s.soundFrame!==163)throw Error("original checker label");
   let n=J.enterIchigoZeroDirectionJ(pack,a,{down:true,attack:true});while(n.frame<163)n=J.stepIchigoZeroDirectionJ(pack,n,{animation:true,constrainedX:180});
   if(n.triggered||n.frame!==163||n.soundFrame!==163)throw Error("natural branch");
   while(s.frame<167)s=J.stepIchigoZeroDirectionJ(pack,s,{animation:true,constrainedX:180});
   if(!["招1","招2","必杀"].every(l=>J.hasIchigoZeroDirectionJGrant(pack,s,l)))throw Error("down grants");
   while(s.frame<173)s=J.stepIchigoZeroDirectionJ(pack,s,{animation:true,constrainedX:180});if(J.hasIchigoZeroDirectionJGrant(pack,s,"招2"))throw Error("late grant");
   let u=J.enterIchigoZeroDirectionJ(pack,{...a,pose:"walk",frame:12},{up:true,attack:true});if(!u)throw Error("walking upper source");
   while(u.frame<203)u=J.stepIchigoZeroDirectionJ(pack,u,{animation:true,constrainedX:180});if(u.vecX!==7*facing||u.dampingX!==.7)throw Error("F203 raw");
   while(u.frame<206)u=J.stepIchigoZeroDirectionJ(pack,u,{animation:true,constrainedX:180});const vo=J.readIchigoZeroDirectionJHitVO(pack,u);if(u.shine!==9697014||vo.power!==80||!vo.isBreakDef||vo.hity!==-7||vo.hurtType!==0)throw Error("upper source");
   while(u.frame<211)u=J.stepIchigoZeroDirectionJ(pack,u,{animation:true,constrainedX:180});if(!J.hasIchigoZeroDirectionJGrant(pack,u,"上必杀")||!J.hasIchigoZeroDirectionJGrant(pack,u,"招3"))throw Error("upper grants");
   paths.push([facing,n.triggered,s.actionState,u.frame]);
  }
  for(const f of [163,164,199,205]){const pcm=pack.sound(f),ac=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();const r=await ac.startRendering();if(!r.getChannelData(0).some(v=>Math.abs(v)>.005))throw Error("silent");clips.push([f,r.sampleRate,r.numberOfChannels,r.length]);}
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),marks,clips,paths};
 });
 assert.equal(result.draws,100);assert.deepEqual(result.marks,[-1,1].flatMap(d=>[158,159,160,161,162,163,164,165,205,206].map(f=>[d,f,f>=163,f<163])));
 assert.deepEqual(result.clips,[[163,22050,1,11742],[164,22050,2,8261],[199,22050,1,14390],[205,22050,2,8261]]);
 let missing=0;for(const path of ["stock-ichigo-zero-direction-j/manifest.json","stock-ichigo-zero-direction-j/actor.png","stock-ichigo-zero-direction-j/sound-81.wav","stock-ichigo-zero-direction-j/sound-82.wav","stock-sasuke-third-j/sound-118.wav"]){
  const route="**/assets/"+path;await page.route(route,r=>r.abort());assert(await page.evaluate(async()=>!await(await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroDirectionJ()));await page.unroute(route);missing++;
 }console.log(JSON.stringify({...result,missing}));
}finally{await b.close();}
