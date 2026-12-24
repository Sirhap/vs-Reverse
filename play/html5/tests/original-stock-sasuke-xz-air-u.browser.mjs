// #602 source frames, exact source rotation, black child/touch-floor route and PCM.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-air-u.mjs"),J=await import("./stock-sasuke-xz-air-j.mjs");
  const {createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await S.loadOriginalSasukeXzAirU(),jpack=await S.loadOriginalSasukeXzAirJ();
  if(!S.isOriginalSasukeXzAirU(pack)||S.isOriginalSasukeXzAirU({...pack})||!jpack)throw Error("unsigned original #602");
  const ctx=new OffscreenCanvas(750,650).getContext("2d"),draw=ctx.drawImage.bind(ctx),layers=[];
  ctx.drawImage=function(...args){layers.push({image:args[0],rect:args.slice(1,5),alpha:this.globalAlpha});return draw(...args);};
  const art=[],check=f=>{
   layers.length=0;ctx.clearRect(0,0,750,650);if(!pack.draw(ctx,f,350,450,1,Math.max(0,f-138)))throw Error("source paint");
   const black=layers.find(x=>x.image!==layers[0].image),z=black&&new OffscreenCanvas(black.rect[2],black.rect[3]).getContext("2d");
   let blackPixels=null;if(z){z.drawImage(black.image,...black.rect,0,0,black.rect[2],black.rect[3]);const v=z.getImageData(0,0,black.rect[2],black.rect[3]).data;
    blackPixels=[v.some((n,i)=>i%4===3&&n>0),v.every((n,i)=>i%4===3||n===0),black.rect[0],black.rect[1]];}
   art.push([f,layers.map(x=>x.alpha),ctx.getImageData(0,0,750,650).data.some((v,i)=>i%4===3&&v>0),blackPixels]);};
  for(let f=98;f<=128;f++)check(f);for(let f=139;f<159;f++)check(f);
  const sound=[];for(const f of [100,103,140]){
   const pcm=pack.sound(f),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();const audio=await ac.startRendering();
   sound.push([f,audio.sampleRate,audio.numberOfChannels,audio.length,audio.getChannelData(0).some(x=>Math.abs(x)>.005)]);
  }
  const actor=y=>({id:"sasuke_xz",alive:true,active:"move",pose:"jump",x:400,y,facing:1,move:{jumpState:createStockJump("sasuke_xz",{x:400,y,facing:1,frame:40,phase:"rise",inAir:true,controllerOnFloor:false,jumping:true,vecY:-4,dampingY:.5})}});
  const camera={zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:1000,height:600}},opts={stage,camera,animation:true};
  const collect=y=>{
   let s=U.enterSasukeXzAirU(pack,actor(y),{skill:true}, {...opts,animation:false}),rows=[];
   if(!s)throw Error("source U not entered");rows.push(s);
   for(let i=0;i<160&&s.phase!=="idle";i++){s=U.stepSasukeXzAirU(pack,s,opts);rows.push(s);}
   if(s.phase!=="idle")throw Error("source U did not recover");return rows;};
  const far=collect(60),near=collect(555),entry=far[0],start=far.find(s=>s.frame===106);
  const marker=pack.attackArea(108,400,400,1),mirror=pack.attackArea(108,400,400,-1),floor=pack.attackArea(139,400,400,1);
  const h=far.find(s=>s.frame===108),a={...actor(h.y),cachedBodyFrame:108};
  const m=pack.attackArea(108,a.x,a.y,a.facing),right=m.x+m.width,target={id:"ichigo",alive:true,canBeHit:true,hitGap:0};
  const edge={x:right-.125,y:m.y+1,width:3,height:4},nearMiss={...edge,x:right+.001};
  const positive=U.sampleSasukeXzAirU(pack,h,a,target,edge,{animation:true}),miss=U.sampleSasukeXzAirU(pack,h,a,target,nearMiss,{animation:true});
  let j=J.enterSasukeXzAirJ(jpack,actor(500),{attack:true},{...opts,animation:false});while(j.frame<82)j=J.stepSasukeXzAirJ(jpack,j,{},opts);
  const chainActor={...actor(j.y),active:"xz-air-j",xzAirJ:j,xzAirJSpent:true,x:j.x,y:j.y};
  const transition=U.enterSasukeXzAirU(pack,chainActor,{skill:true},{...opts,animation:false});
  const denied=(!U.enterSasukeXzAirU(pack,{...actor(400),active:"hurt"},{skill:true},opts)&&
   !U.enterSasukeXzAirU(pack,actor(400),{skill:true,attack:true},opts)&&!U.enterSasukeXzAirU(pack,{...actor(400),xzAirJSpent:true},{skill:true},opts));
  const summarize=rows=>({loop:rows.filter(s=>s.looped).length,shine:rows.filter(s=>s.shine!==null).map(s=>[s.frame,s.shine]),
   shadow:rows.filter(s=>s.shadowEvent).map(s=>[s.frame,s.shadowEvent]),floor:rows.filter(s=>s.touchFloor).map(s=>[s.frame,s.childTick,s.y,s.vecY,s.inAir,s.airHitTimes,s.jumpTimes]),
   end:rows.slice(-1).map(s=>[s.frame,s.phase,s.y,s.actionState]),cancel:rows.find(s=>s.frame===147)?.actionState,
   sounds:rows.filter(s=>s.soundFrame!==null).map(s=>s.soundFrame),child:rows.filter(s=>[139,140,154,155,158].includes(s.frame)).map(s=>[s.frame,s.childTick])});
  const worldOnly=U.stepSasukeXzAirU(pack,start,{...opts,animation:false});const frozen=U.stepSasukeXzAirU(pack,start,{...opts,worldRan:false});
  const result={art,sound,marker,mirror,floor,positive,miss,far:summarize(far),near:summarize(near),
   entry:[entry.frame,entry.y,entry.vecY,entry.actionState,entry.airHitTimes,entry.jumpTimes],
   start:[start.frame,start.vecY,start.shadowActive,start.floorGrant],
   worldOnly:[worldOnly.frame,worldOnly.y>start.y,worldOnly.soundFrame],frozen:frozen===start,
   windows:[105,106,108,110,112,128,139,140,141,158].map(f=>[f,!!pack.attackArea(f,400,400,1)]),
   transition:transition&&[transition.frame,transition.actionState,transition.vecY],denied};
  pack.dispose();jpack.dispose();return result;
 });
 assert.equal(r.art.length,51);assert(r.art.every(x=>x[2]));assert.deepEqual(r.art.find(x=>x[0]===100)[1],[1,230/256]);assert.deepEqual(r.art.find(x=>x[0]===139)[1],[1,230/256,230/256,1]);
 const x=r.art.find(x=>x[0]===139)[3],y=r.art.find(x=>x[0]===141)[3];assert(x[0]&&x[1]&&y[0]&&y[1]&&(x[2]!==y[2]||x[3]!==y[3]));assert.equal(r.art.find(x=>x[0]===155)[3],null);
 assert.deepEqual(r.sound,[[100,11025,1,4718,true],[103,11025,1,4130,true],[140,11025,1,9216,true]]);
 assert.deepEqual(r.entry,[98,58,-5,11,0,0]);assert.deepEqual(r.start,[106,12,true,false]);assert.deepEqual(r.worldOnly,[106,true,null]);assert(r.frozen&&r.denied);
 assert.deepEqual(r.transition,[98,11,-5]);assert.deepEqual(r.windows,[[105,false],[106,true],[108,true],[110,true],[112,true],[128,true],[139,true],[140,true],[141,false],[158,false]]);
 const close=(n,m)=>assert(Math.abs(n-m)<1e-6);close(r.marker.x,341.730632019);close(r.marker.y,140.473886718);close(r.marker.width,221.919367981);close(r.marker.height,230.821170447);close(r.marker.x+r.mirror.x+r.marker.width,800);close(r.floor.width,129.078543091);
 assert.deepEqual(r.positive.hitVO,{id:"tz",power:130,hitType:7,hitx:5,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});close(r.positive.rect.width,.125);assert.equal(r.miss,null);
 assert(r.far.loop>0);assert.equal(r.near.loop,0);
 for(const s of [r.near,r.far]){
  assert.deepEqual(s.shine,[[110,0x52bdf7]]);assert.deepEqual(s.shadow,[[106,"start"],[140,"end"]]);assert.deepEqual(s.sounds,[100,103,140]);
  assert.equal(s.floor.length,1);assert.deepEqual(s.floor[0].slice(0,2),[140,2]);assert.deepEqual(s.floor[0].slice(3),[0,false,1,2]);
  assert.deepEqual(s.end,[[1,"idle",570,0]]);assert.equal(s.cancel,40);
 }
 for(const file of ["actor.png","sound-102.wav"]){const path="**/assets/stock-sasuke-xz-air-u/"+file;await p.route(path,x=>x.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzAirU())));await p.unroute(path);}
 console.log(JSON.stringify(r));
}finally{await b.close();}
