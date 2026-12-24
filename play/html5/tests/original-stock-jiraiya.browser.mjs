// The mask is essential source gameplay art, not a rectangular screenshot crop.
// Compare true Canvas clip path behavior, body/attack geometry, and original audio.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[];
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-jiraiya.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-jiraiya.mjs"),J=await import("./stock-jiraiya-first-j.mjs"),F=await import("./stock-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all([M.loadOriginalJiraiyaMotion(),M.loadOriginalJiraiyaFirstJ(),M.loadOriginalJiraiyaReactions(),M.loadOriginalJiraiyaDash()]);
  if(![M.isOriginalJiraiyaMotion(motion),M.isOriginalJiraiyaFirstJ(j),M.isOriginalJiraiyaReactions(reactions),M.isOriginalJiraiyaDash(dash)].every(Boolean))throw Error("signed ordinary source");
  const canvas=document.createElement("canvas");canvas.width=760;canvas.height=240;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),clip=ctx.clip.bind(ctx),calls=[],clips=[];
  ctx.drawImage=function(...v){const a=this.getTransform();calls.push([a.a,a.d,a.e,a.f,this.globalAlpha,v[3],v[4]]);return draw(...v);};
  ctx.clip=function(path,mode){const a=this.getTransform();clips.push([a.a,a.d,a.e,a.f,mode]);return clip(path,mode);};
  function pose(pack,f,x,dir,child=0,y=108){
   calls.length=clips.length=0;const ok=pack.draw(ctx,f,x,y,dir,child);return {ok,calls:calls.slice(),clips:clips.slice()};
  }
  const attack=pose(j,134,80,1),reverse=pose(j,135,170,-1),jump=pose(motion,45,260,1),jumpBack=pose(motion,65,350,-1);
  const intro=pose(motion,1097,440,1),hurt=pose(reactions,1001,530,1),rise=pose(reactions,1047,650,-1);
  pose(motion,1,90,1,8,215);pose(motion,14,175,1,0,215);pose(reactions,986,260,1,0,215);pose(reactions,1204,350,-1,0,215);
  pose(reactions,1228,440,1,0,215);pose(dash,32,530,1,0,215);pose(dash,35,650,1,0,215);
  function count(c){const data=c.getImageData(0,0,c.canvas.width,c.canvas.height).data;let n=0,max=0;for(let i=3;i<data.length;i+=4){if(data[i])n++;max=Math.max(max,data[i]);}return {n,max};}
  const montage=count(ctx);
  // Use the exact SWF #32 crop with the full source sheet; disabling actual
  // clip() must visibly leak unrelated cels, not pass a fake crop witness.
  const m=new OffscreenCanvas(800,700).getContext("2d",{willReadFrequently:true});
  motion.draw(m,45,400,450,1);const masked=count(m);m.clearRect(0,0,800,700);m.clip=()=>{};
  motion.draw(m,45,400,450,1);const exposed=count(m);
  const alpha=new OffscreenCanvas(200,200).getContext("2d",{willReadFrequently:true});
  dash.draw(alpha,32,100,100,1);const ghost=count(alpha);
  // Independent FFDec reference clip at F1047: left top (-70.34,-47.05),
  // right top (4.66,-44.85). A point inside the bounding rectangle but
  // above its sloped top must be rejected by the actual Path2D.
  const slant=new OffscreenCanvas(800,700).getContext("2d");const originalClip=slant.clip.bind(slant);let slantProbe=null;
  const ox=47114/65536,oy=49323/65536,
        right=400+4.66*ox-.65,leftTop=450-47.05*oy-16.9,rightTop=450-44.85*oy-16.9;
  slant.clip=function(path,mode){slantProbe=[this.isPointInPath(path,right-2,leftTop+.2,mode),this.isPointInPath(path,right-2,rightTop+3,mode)];return originalClip(path,mode);};
  reactions.draw(slant,1047,400,450,1);
  const dashFrames=[],dashCtx=new OffscreenCanvas(200,200).getContext("2d"),dashDraw=dashCtx.drawImage.bind(dashCtx);let n=0;
  dashCtx.drawImage=function(...args){n++;return dashDraw(...args);};
  for(let f=25;f<40;f++){n=0;dash.draw(dashCtx,f,100,100,1);dashFrames.push([f,n,!!dash.bodyArea(f,0,0,1)]);}
  const area=j.attackArea(134,0,0,1),mirror=j.attackArea(134,0,0,-1);
  let state=J.enterJiraiyaFirstJ({id:"jiraiya",actorSymbol:371,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:1},{attack:true},{alive:true,grounded:true});
  state=J.stepJiraiyaFirstJ(state,{animation:true});
  const target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570},local=F.readStockFirstJFrame("ichigo",1).body;
  const edge=state.x+area.x+area.width-local.x;
  const probe=d=>J.sampleJiraiyaFirstJContact(j,state,{...target,x:edge+d},{animationTick:true,opposingPair:true});
  let opposite=J.stepJiraiyaFirstJ(J.enterJiraiyaFirstJ({id:"jiraiya",actorSymbol:371,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:-1},{attack:true},{alive:true,grounded:true}),{animation:true});
  const leftEdge=opposite.x+mirror.x-local.x-local.width;
  const oppositeProbe=d=>J.sampleJiraiyaFirstJContact(j,opposite,{...target,x:leftEdge+d},{animationTick:true,opposingPair:true});
  const buffers=[j.sound(134),motion.sound(1097),reactions.sound(1200),reactions.voice("hurt")];
  const pcm=await Promise.all(buffers.map(async v=>{
   const a=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=a.createBufferSource();n.buffer=v;n.connect(a.destination);n.start();const o=await a.startRendering();
   return [o.length,o.sampleRate,o.numberOfChannels,o.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const report={attack,reverse,jump,jumpBack,intro,hurt,rise,montage,masked,exposed,ghost,slantProbe,dashFrames,area,mirror,
   hit:probe(-.125),miss:probe(.001),reverseHit:oppositeProbe(.125),reverseMiss:oppositeProbe(-.001),
   noOtherHits:[133,136].map(f=>j.attackArea(f,0,0,1)),faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   sameVoice:reactions.voice("hurtFly")===reactions.voice("hurt")&&reactions.voice("die")===reactions.voice("hurt"),pcm};
  for(const pack of [motion,j,reactions,dash])pack.dispose();
  return {...report,disposed:!M.isOriginalJiraiyaFirstJ(j)&&j.attackArea(134,0,0,1)===null};
 });
 assert(r.disposed&&r.sameVoice);assert(r.montage.n>4000);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.deepEqual(r.pcm,[[8064,44100,1,true],[29748,11025,1,true],[32978,11025,1,true],[4979,11025,1,true]]);
 assert(r.attack.calls.length===1&&r.attack.clips.length===0&&r.reverse.calls[0][0]<0);
 assert([r.jump,r.jumpBack,r.intro,r.hurt,r.rise].every(p=>p.ok&&p.calls.length===1&&p.clips.length===1&&p.clips[0][4]==="evenodd"));
 assert(r.masked.n>300&&r.exposed.n>r.masked.n*5,"full source sheet escaped vector mask");
 assert(r.ghost.max>=68&&r.ghost.max<=80,"masked source alpha 79/256 was changed");
 assert.deepEqual(r.slantProbe,[false,true]);
 assert.deepEqual(r.dashFrames.filter(a=>a[1]===0).map(a=>a[0]),[28,29,30,31]);
 assert.deepEqual(r.dashFrames.filter(a=>a[2]).map(a=>a[0]),[35,36,37,38,39]);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
 near(r.area.x,15.956649780273438);near(r.area.y,-40.83297424316406);near(r.area.width,27.629773065820338);near(r.area.height,18.802059283247218);
 near(r.mirror.x,-r.area.x-r.area.width);assert.equal(r.hit.frame,134);assert.equal(r.hit.hitVO.power,20);
 near(r.hit.rect.width,.125);near(r.reverseHit.rect.width,.125);assert.equal(r.miss,null);assert.equal(r.reverseMiss,null);assert.deepEqual(r.noOtherHits,[null,null]);
 if(process.env.BVN_JIRAIYA_SHOT)await p.screenshot({path:process.env.BVN_JIRAIYA_SHOT});
 for(const [name,group,file] of [["Motion","motion","actor.png"],["Motion","motion","jiraiya-m.png"],["FirstJ","j1","sound-37.wav"],["Reactions","reactions","sound-1.wav"],["Dash","dash","manifest.json"]]){
  const match="**/assets/stock-jiraiya-"+group+"/"+file;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async name=>!(await (await import("./original-stock-jiraiya.mjs"))["loadOriginalJiraiya"+name]()),name));await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(r));
}finally{await b.close();}
