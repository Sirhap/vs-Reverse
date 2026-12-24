// Source #1168 signed dash and independent ground world; actual RGB-offset art,
// common #386/#18, source raw velocity, stop/idle and fail-closed resources.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),Z=await import("./stock-ichigo-wanjie-dash.mjs"),H=await import("./stock-ground-dash-shadow.mjs");
  const pack=await D.loadOriginalArcadeCandidateDash({id:"ichigo_wanjie"});
  if(!D.isOriginalArcadeCandidateDash(pack,"ichigo_wanjie")||D.isOriginalArcadeCandidateDash({...pack},"ichigo_wanjie"))throw Error("Bankai source dash signature");
  const ctx=new OffscreenCanvas(330,300).getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  let sampled=null;ctx.drawImage=function(...a){sampled=a[0];const m=this.getTransform();calls.push([a[1],a[2],m.a,m.d]);return draw(...a);};
  const paint=(f,d=1,shadow=false,raw=false)=>{
   calls.length=0;ctx.clearRect(0,0,330,300);const a={frame:f,x:165,y:245,facing:d},ok=pack.draw(ctx,a,shadow),pixels=ctx.getImageData(0,0,330,300).data;
   const ink=pixels.filter((v,i)=>i%4===3&&v>0).length;
   return {f,ok,ink,body:pack.body(a),calls:calls.map(x=>x.slice()),...(raw?{pixels,image:sampled}:{} )};
  };
  const frames=Array.from({length:15},(_,i)=>paint(35+i)),mirror=paint(45,-1),normal=paint(36,1,false,true),dark=paint(36,1,true,true);
  const canvas=new OffscreenCanvas(normal.image.width,normal.image.height),ic=canvas.getContext("2d",{willReadFrequently:true});
  const pixels=im=>{ic.clearRect(0,0,canvas.width,canvas.height);ic.drawImage(im,0,0);return ic.getImageData(0,0,canvas.width,canvas.height).data;};
  const from=pixels(normal.image),to=pixels(dark.image);
  let verified=0,changed=0;
  for(let i=0;i<from.length;i+=4){
   if(from[i+3]!==to[i+3])throw Error("Shadow alpha changed");
   if(from[i+3]!==255)continue;
   for(let c=0;c<3;c++){
    if(to[i+c]!==Math.max(0,from[i+c]-200))throw Error("Source RGB offset mismatch");
    if(to[i+c]!==from[i+c])changed++;
   }
   verified++;
  }
  const dust=[0,1,2,18,19].map(age=>pack.dust(age)?.frame??null),d=pack.dust(1),c=d.cell;
  ctx.clearRect(0,0,330,300);ctx.drawImage(d.image,c.sx,c.sy,c.width,c.height,165+c.x,245+c.y,c.width,c.height);
  const dustInk=ctx.getImageData(0,0,330,300).data.some((n,i)=>i%4===3&&n>0);
  const pcm=pack.audio,ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();const audio=await ac.startRendering();
  const actor=(x,facing=1,energy=100,over=false)=>({id:"ichigo_wanjie",actorSymbol:1168,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,
   x,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyMax:100,energyOverLoad:over});
  const sim=(x,facing,withShadow=false)=>{
   const shadow=withShadow?H.createStockGroundDashShadow({candidatePack:pack,acceptReceipt:Z.isStockIchigoWanjieDashReceipt}):null;
   let {actor:s,receipt}=Z.enterIchigoWanjieDash(pack,actor(x,facing),{dash:true},{animation:false});const trace=[],events=[];
   const emit=()=>{events.push(...receipt.events);shadow?.consume(receipt);const a=s;trace.push({frame:a.frame,x:a.x,vec:a.vecX,damp:a.dampingX,action:a.actionState,hit:a.isAllowBeHit,cross:a.isCross,body:a.active==="dash"?!!pack.body(a):true,grant:a.bishaGranted,side:a.isTouchSide,energy:a.energy,cooldown:a.energyCooldown,shadow:shadow?.read().paintOrder??[]});};
   emit();
   for(let i=0;i<40&&s.active==="dash";i++){const animation=i%2===0;shadow?.advance(animation,s);({actor:s,receipt}=Z.stepIchigoWanjieDash(pack,s,{animation}));emit();}
   const last=shadow?.read(),retained=last?.paintOrder.length??0;
   if(shadow){for(let i=0;i<25;i++)shadow.advance(true,s);}
   return {trace,events,end:trace.at(-1),shadows:trace.flatMap(t=>t.shadow).map(z=>[z.frame,z.alpha,z.rgbOffset]),retained,cleared:shadow?!shadow.read().retained&&!shadow.read().paintOrder.length:null};
  };
  const near=sim(400,1,true),reverse=sim(600,-1),wall=sim(995,1);
  const over=Z.enterIchigoWanjieDash(pack,actor(400,1,10,false),{dash:true},{animation:false});
  const refused=Z.enterIchigoWanjieDash(pack,actor(400,1,19,true),{dash:true},{animation:false})===null&&Z.enterIchigoWanjieDash(pack,actor(400),{dash:true,attack:true},{animation:false})===null;
  const fromWalk=Z.enterIchigoWanjieDash(pack,{...actor(400),pose:"walk",frame:12,vecX:12},{dash:true,left:true},{animation:false});
  const frozen=Z.stepIchigoWanjieDash(pack,fromWalk.actor,{worldRan:false})?.actor===fromWalk.actor;
  const outside=paint(50);pack.dispose();const retired=!D.isOriginalArcadeCandidateDash(pack)&&!paint(36).ok&&!paint(36).body;
  return {timing:[pack.first,pack.launch,pack.brake,pack.idle],rawSpeed:pack.rawSpeed,offset:pack.offset,frames,mirror,verified,changed,dust,dustInk,pcm:[audio.sampleRate,audio.numberOfChannels,audio.length,audio.getChannelData(0).some(x=>Math.abs(x)>.005)],
   near,reverse,wall,over:[over.actor.energy,over.actor.energyOverLoad],refused,fromWalk:[fromWalk.actor.x,fromWalk.actor.facing,fromWalk.actor.vecX],frozen,outside,retired};
 });
 assert.deepEqual(r.timing,[35,36,45,50]);assert.deepEqual(r.offset,[-200,-200,-200]);assert.equal(r.rawSpeed,12*2.3);
 assert(r.frames.every(x=>x.ok&&x.ink>0&&!!x.body===(x.f>=45)));assert.equal(new Set(r.frames.map(x=>x.calls[0].slice(0,2).join())).size,6);assert.deepEqual(r.frames[10].body,r.frames[14].body);
 assert(Math.abs(r.frames[10].body.x+r.mirror.body.x+r.frames[10].body.width-330)<1e-8);assert(r.mirror.calls[0][2]<0&&r.verified>100&&r.changed>100&&r.retired&&!r.outside.ok);
 assert.deepEqual(r.dust,[1,1,2,18,null]);assert(r.dustInk);assert.deepEqual(r.pcm,[22050,1,17952,true]);
 const start=r.near.trace[0],launch=r.near.trace.find(t=>t.frame===36),next=r.near.trace[r.near.trace.indexOf(launch)+1],brake=r.near.trace.find(t=>t.frame===45);
 assert.deepEqual([start.x,start.vec,start.hit,start.cross,start.energy],[400,0,false,false,80]);
 assert.deepEqual([launch.x,launch.vec,launch.damp,launch.hit,launch.cross,launch.grant],[400,12*2.3,0,false,true,true]);assert(Math.abs(next.x-413.8)<1e-8);
 assert.deepEqual([brake.vec,brake.damp,brake.action,brake.hit,brake.cross,brake.grant],[12*2.3,12*2.3*.5,0,true,false,false]);
 assert(r.near.trace.every(t=>t.body===(t.frame===1||t.frame>=45)));assert(Math.abs(r.near.end.x-669.1)<1e-8);assert(Math.abs(r.reverse.end.x-330.9)<1e-8);
 assert.equal(r.near.end.frame,1);assert.equal(r.near.end.cooldown,9);assert.equal(r.near.end.vec,0);assert(r.near.end.hit&&!r.near.end.cross);
 assert.deepEqual(r.near.events.map(e=>[e.type,e.frame]),[["dash-enter",35],["dash-launch",36],["dash-stop",45],["dash-idle",50]]);
 assert(r.near.shadows.length>0&&r.near.retained>0&&r.near.cleared);assert(r.near.shadows.every(x=>x[0]>=36&&x[0]<50&&x[1]>0&&x[1]<.8&&x[2].join()==="-200,-200,-200"));
 assert(r.wall.trace.some(t=>t.side&&Math.abs(t.x-1003.8)<1e-8)&&r.wall.end.x===990);assert.deepEqual(r.over,[0,true]);assert(r.refused&&r.frozen);assert.deepEqual(r.fromWalk,[406,-1,0]);
 for(const file of ["stock-ichigo-wanjie-dash/manifest.json","stock-ichigo-wanjie-dash/actor.png","stock-ground-dash-fx/dust.png","stock-ground-dash-fx/dash.wav"]){
  const path="**/assets/"+file;await page.route(path,x=>x.abort());assert(await page.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"ichigo_wanjie"}))));await page.unroute(path);
 }
 console.log(JSON.stringify({...r,missingRefused:4}));
}finally{await b.close();}
