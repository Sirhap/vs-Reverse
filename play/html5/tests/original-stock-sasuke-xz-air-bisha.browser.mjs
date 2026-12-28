// True #602 F1065–1121 airborne Bisha source, exact original black fire and no borrowed face.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),B=await import("./stock-sasuke-xz-air-bisha.mjs"),{createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const p=await S.loadOriginalSasukeXzAirBisha();if(!S.isOriginalSasukeXzAirBisha(p)||S.isOriginalSasukeXzAirBisha({...p}))throw Error("unsigned air Bisha");
  const cv=new OffscreenCanvas(850,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let layers=[];
  ctx.drawImage=function(...args){const m=this.getTransform();layers.push({image:args[0],rect:args.slice(1,5),matrix:[m.a,m.b,m.c,m.d]});return draw(...args);};
  const art=[];
  for(let f=1065;f<1121;f++){
   layers=[];ctx.clearRect(0,0,850,650);if(!p.draw(ctx,f,400,450,1))throw Error("missing source art");
   const fx=layers[1],black=fx&&new OffscreenCanvas(fx.rect[2],fx.rect[3]).getContext("2d");let tint=null;
   if(black){black.drawImage(fx.image,...fx.rect,0,0,fx.rect[2],fx.rect[3]);const pixels=black.getImageData(0,0,fx.rect[2],fx.rect[3]).data;
    tint=[pixels.some((v,i)=>i%4===3&&v>0),pixels.every((v,i)=>i%4===3||v===0),fx.matrix];}
   art.push([f,layers.length,tint,ctx.getImageData(0,0,850,650).data.some((v,i)=>i%4===3&&v>0)]);
  }
  const sounds=[];
  for(const f of [1087,1089]){const pcm=p.sound(f),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();
   const out=await ac.startRendering();sounds.push([f,out.sampleRate,out.numberOfChannels,out.length,out.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  const opts={stage,camera:{zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:1000,height:600}},animation:true};
  const actor=(qi=100,y=400)=>({id:"sasuke_xz",alive:true,active:"move",x:400,y,facing:1,qi,move:{jumpState:createStockJump("sasuke_xz",{x:400,y,facing:1,phase:"rise",frame:40,inAir:true,controllerOnFloor:false,jumping:true,vecY:-4,dampingY:.5})}});
  let s=B.enterSasukeXzAirBisha(p,actor(),{super:true},{...opts,animation:false});const entry=s,rows=[s];let held=null;
  for(let i=0;i<100&&s.phase==="air-bisha";i++){if(s.casterOnly){const frozen=B.stepSasukeXzAirBisha(p,s,{...opts,worldRan:false,paused:true});if(frozen!==s)throw Error("manual pause advanced");}
   const prior=s;s=B.stepSasukeXzAirBisha(p,s,{...opts,worldRan:!s.casterOnly});rows.push(s);if(prior.casterOnly&&prior.frame===1067)held=[prior.y,s.y];}
  const marker=p.attackArea(1093,400,400,1),mirror=p.attackArea(1093,400,400,-1),hitState=rows.find(s=>s.frame===1093),a={id:"sasuke_xz",cachedBodyFrame:1093,x:hitState.x,y:hitState.y,facing:1},target={id:"ichigo",alive:true,hitGap:0},q=p.attackArea(1093,a.x,a.y,1);
  const edge={x:q.x+q.width-.125,y:q.y+1,width:4,height:3},miss={...edge,x:q.x+q.width+.001};
  const positive=B.sampleSasukeXzAirBisha(p,hitState,a,target,edge,opts),negative=B.sampleSasukeXzAirBisha(p,hitState,a,target,miss,opts);
  const denied=!B.enterSasukeXzAirBisha(p,actor(99.999),{super:true},opts)&&!B.enterSasukeXzAirBisha(p,actor(),{super:true,skill:true},opts)&&!B.enterSasukeXzAirBisha(p,{...actor(),xzAirJSpent:true},{super:true},opts);
  const result={art,sounds,entry:[entry.frame,entry.qi,entry.actionState,entry.jumpTimes,entry.airHitTimes],held,events:rows.filter(s=>s.bishaEvent).map(s=>[s.frame,s.bishaEvent,s.casterOnly]),cues:rows.filter(s=>s.cues.length).map(s=>[s.frame,s.cues]),
   motion:rows.filter(s=>s.frame===1089).map(s=>[s.vecX,s.vecY,s.dampingX,s.dampingY,s.shine]),end:[s.frame,s.phase,s.actionState],marker,mirror,positive,negative,denied,
   body:[1065,1086,1087,1120].map(f=>!!p.bodyArea(f,400,400,1)),attack:[1088,1089,1096,1097].map(f=>!!p.attackArea(f,400,400,1)),face:p.face("佐助1")};
  p.dispose();return result;
 });
 assert.equal(r.art.length,56);assert(r.art.every(f=>f[3]));
 assert(r.art.filter(f=>f[2]).every(f=>f[2][0]&&f[2][1]&&Math.abs(f[2][2][1])>0&&Math.abs(f[2][2][2])>0));
 assert.deepEqual(r.sounds,[[1087,11025,1,14288,true],[1089,11025,1,15752,true]]);
 assert.deepEqual(r.entry,[1065,0,12,0,0]);assert.equal(r.held[0],r.held[1]);assert.deepEqual(r.events,[[1067,"start-no-face",true],[1087,"end",false]]);
 assert.deepEqual(r.cues,[[1067,[8]],[1087,[278]],[1089,[320]]]);assert.deepEqual(r.motion,[[-5,-10,.3,.3,15663104]]);assert.equal(r.end[2],0);
 const close=(a,b)=>assert(Math.abs(a-b)<1e-6);close(r.marker.width,147.07728424072266);close(r.marker.height,240.28908149464988);close(r.marker.x+r.mirror.x+r.marker.width,800);
 assert.deepEqual(r.positive.hitVO,{id:"kbs",power:260,hitType:7,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});close(r.positive.rect.width,.125);assert.equal(r.negative,null);
 assert(r.denied);assert.deepEqual(r.body,[false,false,true,true]);assert.deepEqual(r.attack,[false,true,true,false]);assert.equal(r.face,null);
 for(const file of ["actor.png","sound-320.wav"]){const path="**/assets/stock-sasuke-xz-air-bisha/"+file;await page.route(path,x=>x.abort());assert(await page.evaluate(async()=>!(await(await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzAirBisha())));await page.unroute(path);}
 console.log(JSON.stringify({frames:r.art.length,black:r.art.filter(f=>f[2]).length,events:r.events,cues:r.cues,source:r.motion,positive:r.positive,end:r.end,sounds:r.sounds,face:r.face}));
}finally{await b.close();}
