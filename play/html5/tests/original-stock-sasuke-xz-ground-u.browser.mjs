// Original #602 F539–564 neutral U and detached #253 checker/hit source.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-ground-u.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const p=await S.loadOriginalSasukeXzGroundU();if(!S.isOriginalSasukeXzGroundU(p)||S.isOriginalSasukeXzGroundU({...p}))throw Error("unsigned #253");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let layers=[];
  ctx.drawImage=function(...args){layers.push({image:args[0],rect:args.slice(1,5),transform:this.getTransform()});return draw(...args);};
  const root=[];
  for(let f=539;f<=564;f++){layers=[];ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("missing source body");root.push([f,layers.length,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0)]);}
  const child=[];
  for(let f=1;f<=65;f++){layers=[];ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,450,1))throw Error("missing source child");
   let tint=null;if(f<=39&&layers.length){const fx=layers[0],o=new OffscreenCanvas(fx.rect[2],fx.rect[3]).getContext("2d");
    o.drawImage(fx.image,...fx.rect,0,0,fx.rect[2],fx.rect[3]);const pixels=o.getImageData(0,0,fx.rect[2],fx.rect[3]).data;
    tint=[pixels.some((v,i)=>i%4===3&&v>0),pixels.every((v,i)=>i%4===3||v===0)];}
   child.push([f,layers.length,tint,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0)]);
  }
  const snd=[];for(const f of [542,543]){const pcm=p.sound(f),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();
   const out=await ac.startRendering();snd.push([f,out.sampleRate,out.numberOfChannels,out.length,out.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  const a={id:"sasuke_xz",alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,facing:1,vecX:0},b={id:"ichigo",x:600,alive:true,hitGap:0};
  let s=U.enterSasukeXzGroundU(p,a,b,{skill:true},{animation:false});const rootRows=[s];let spawn=null;
  while(s.phase!=="idle"){s=U.stepSasukeXzGroundU(p,s,{animation:true});rootRows.push(s);if(s.spawn)spawn=U.spawnSasukeXzGroundUChild(p,s);}
  const opts={stage,camera:{zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:1000,height:600}},animation:true};
  let travel=spawn,missRows=[travel];while(travel){travel=U.stepSasukeXzGroundUChild(p,travel,null,opts);if(travel)missRows.push(travel);}
  const checker=p.detachedAttackArea(2,spawn.x,spawn.y,1,"zh10atm");
  const q=U.stepSasukeXzGroundUChild(p,spawn,null,{...opts,animation:false}),marker=p.detachedAttackArea(q.frame,q.x,q.y,1,"zh10atm");
  const edge={x:marker.x+marker.width-.125,y:marker.y+1,width:3,height:4},out={...edge,x:marker.x+marker.width+.001};
  // At the next source world, pay the old raw8 before target checking.
  const projected=U.stepSasukeXzGroundUChild(p,q,null,{...opts,animation:false}),check=p.detachedAttackArea(projected.frame,projected.x,projected.y,1,"zh10atm");
  const near={x:check.x+check.width-.125,y:check.y+1,width:3,height:4},far={...near,x:check.x+check.width+.001};
  let hit=U.stepSasukeXzGroundUChild(p,q,near,{...opts,animation:false}),wrong=U.stepSasukeXzGroundUChild(p,q,far,{...opts,animation:false}),hitRows=[hit];
  while(hit){hit=U.stepSasukeXzGroundUChild(p,hit,null,opts);if(hit)hitRows.push(hit);}
  const sample=(f)=>{const s=hitRows.find(r=>r.frame===f),name=f<45?"zh11atm":"zh1atm",m=p.detachedAttackArea(f,s.x,s.y,s.facing,name);const x={x:m.x+m.width-.125,y:m.y+1,width:4,height:3};return U.sampleSasukeXzGroundUChild(p,s,b,x,opts);};
  const denied=!U.enterSasukeXzGroundU(p,{...a,inAir:true},b,{skill:true},opts)&&!U.enterSasukeXzGroundU(p,a,b,{skill:true,up:true},opts)&&!U.enterSasukeXzGroundU({...p},a,b,{skill:true},opts);
  const result={root,child,snd,rootEvents:rootRows.filter(s=>s.qiDelta||s.soundFrame||s.spawn).map(s=>[s.frame,s.qiDelta,s.soundFrame,s.spawn]),birth:[spawn.frame,spawn.x,spawn.y,spawn.vecX,spawn.isApplyG],miss:[missRows.at(-1).frame,missRows.at(-1).phase],hit:[hitRows[0].frame,hitRows[0].phase,hitRows[0].dampingX,hitRows.at(-1).frame,hitRows.at(-1).phase],near:hitRows[0].frame,far:wrong.frame,
    checker,small:sample(38),big:sample(45),denied,body:p.bodyArea(539,400,570,1),reverse:p.detachedAttackArea(2,spawn.x,spawn.y,-1,"zh10atm")};
  p.dispose();return result;
 });
 assert.equal(r.root.length,26);assert(r.root.every(x=>x[1]===1&&x[2]));
 assert.equal(r.child.length,65);assert(r.child.filter(x=>x[0]<=39).every(x=>x[2]?.every(Boolean)));
 assert(r.child.filter(x=>x[0]>=54).every(x=>x[1]===0&&!x[3]));
 assert.deepEqual(r.snd,[[542,11025,1,6345,true],[543,11025,1,8732,true]]);
 assert.deepEqual(r.rootEvents,[[540,5,null,false],[542,0,542,false],[543,0,543,false],[544,0,null,true]]);
 assert.deepEqual(r.birth,[2,424.45,567.75,8,true]);assert.deepEqual(r.miss,[36,"travel"]);assert.deepEqual(r.hit,[38,"hit",10,64,"tail"]);assert.deepEqual([r.near,r.far],[38,2]);assert(r.denied);
 assert.deepEqual(r.small.hitVO,{id:"zh11",power:10,hitType:2,hitx:1,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
 assert.deepEqual(r.big.hitVO,{id:"zh1",power:100,hitType:7,hitx:7,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
 assert(Math.abs(r.small.rect.width-.125)<1e-6&&Math.abs(r.big.rect.width-.125)<1e-6);
 assert(Math.abs(r.checker.x+r.reverse.x+r.checker.width-2*r.birth[1])<1e-6);
 for(const path of ["stock-sasuke-xz-ground-u/actor.png","stock-sasuke-xz-air-j/sound-59.wav"]){const route="**/assets/"+path;await page.route(route,x=>x.abort());assert(await page.evaluate(async()=>!(await(await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzGroundU())));await page.unroute(route);}
 console.log(JSON.stringify({root:r.root.length,child:r.child.length,sounds:r.snd,birth:r.birth,miss:r.miss,hit:r.hit,small:r.small,big:r.big,events:r.rootEvents}));
}finally{await b.close();}
