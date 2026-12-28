import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-up-j.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs"),W=await import("./stock-sasuke-xz-up-u.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [p,chain,j4,upU]=await Promise.all([S.loadOriginalSasukeXzUpJ(),S.loadOriginalSasukeXzChain(),S.loadOriginalSasukeXzJ4(),S.loadOriginalSasukeXzUpU()]);
  if(!S.isOriginalSasukeXzUpJ(p)||S.isOriginalSasukeXzUpJ({...p}))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0,wh=[];ctx.drawImage=function(...args){count++;wh.push(args.slice(3,5));return draw(...args);};
  const root=[];for(let f=474;f<=510;f++){count=0;wh=[];ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("root source");root.push([f,count,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0),!!p.bodyArea(f,400,450,1),wh,p.row(f).filter??null]);}
  const child=[];for(let f=1;f<=33;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,450,1))throw Error("child source");child.push([f,count]);}
  const pcm=[];for(const f of [475,485]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const actor={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0,x:500,y:570};
  function run(facing,tx){
   let a=U.enterSasukeXzUpJ(p,{...actor,facing},{...target,x:tx},{attack:true,up:true},{stage}),shot=null,rows=[],hits=[];
   for(let t=0;t<60;t++){
    if(shot){shot=U.stepSasukeXzUpJChild(p,shot,{animation:true});if(shot){
     const key=shot.frame<13?"kj21atm":"kj2atm",r=p.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing,key);
     if(r){const body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1},h=U.sampleSasukeXzUpJChild(p,shot,target,body,{animation:true}),miss=U.sampleSasukeXzUpJChild(p,shot,target,{...body,x:r.x+r.width+.001},{animation:true});if(miss)throw Error("phantom hit");hits.push([shot.frame,h.hitVO.id,h.hitVO.power,h.rect]);}
    }}
    if(a.spawn&&!rows.some(r=>r.spawn))shot=U.spawnSasukeXzUpJChild(p,a,t);
    rows.push({...a,shot:shot?{...shot}:null});
    if(a.phase==="up-j")a=U.stepSasukeXzUpJ(p,a,{animation:true,stage,target:{...target,x:tx}});
    else if(!shot)break;
   }
   return {rows,hits};
  }
  let j=J.enterSasukeXzFirstJ({...actor,facing:1,frame:1},{attack:true},{alive:true,grounded:true});while(j.frame!==283)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain,j4Pack:j4});
  const derivedJ=U.enterSasukeXzUpJ(p,{...actor,facing:1,active:"candidate-j",candidateJ:j,x:j.x,vecX:j.vecX,actionState:10},target,{attack:true,up:true},{stage,j4Pack:j4});
  let u=W.enterSasukeXzUpU(upU,{...actor,facing:1},{skill:true,up:true});while(u.frame!==719)u=W.stepSasukeXzUpU(upU,u,{animation:true});
  const derivedU=U.enterSasukeXzUpJ(p,{...actor,...u,active:"xz-up-u",xzUpU:u},target,{attack:true,up:true},{stage,upUPack:upU});
  const fake=U.enterSasukeXzUpJ(p,{...actor,...u,active:"xz-up-u",xzUpU:{...u}},target,{attack:true,up:true},{stage,upUPack:upU});
  return {root,child,pcm,right:run(1,500),left:run(-1,500),leftWall:run(-1,20),rightWall:run(1,980),derivedJ,derivedU,fake};
 });
 assert.equal(result.root.length,37);assert.deepEqual(result.root.filter(r=>!r[2]).map(r=>r[0]),[477,478,479]);assert.deepEqual(result.root.filter(r=>!r[3]).map(r=>r[0]),[477,478,479,480,481]);
 const blur=result.root.find(r=>r[0]===480);assert.deepEqual(blur[4],[[89,90]]);assert.equal(blur[5].blurX,12);assert.equal(blur[5].blurY,0);assert.equal(blur[5].quality,3);
 assert.equal(result.child.filter(r=>r[1]>0).length,30);assert.deepEqual(result.pcm,[[475,11025,1,8722,true],[485,11025,2,4130,true]]);
 for(const [d,x,facing] of [[result.right,550,-1],[result.left,450,1],[result.leftWall,70,-1],[result.rightWall,930,1]]){
  const a=d.rows.find(r=>r.frame===479);assert.deepEqual([a.x,a.y,a.facing,a.slow.factor,a.slow.durationMs],[x,540,facing,1.5,500]);
  assert(d.rows.some(r=>r.frame===475&&r.qiDelta===10&&!r.isApplyG)&&d.rows.some(r=>r.frame===477&&r.dash));
  const f482=d.rows.find(r=>r.frame===482),f485=d.rows.find(r=>r.frame===485);assert.deepEqual([f482.vecX,f482.vecY,f482.dampingX,f482.dampingY],[-3*facing,-3,.3,.3]);assert.deepEqual([f485.vecX,f485.vecY,f485.dampingX,f485.dampingY],[-7*facing,-7,.3,.3]);
  const born=f485.shot,last=d.rows.filter(r=>r.shot).at(-1).shot;assert(Math.abs(born.x-(f485.x+50.7*facing-.55))<1e-8);assert(Math.abs(born.y-(f485.y+17.65))<1e-8);assert.equal(born.frame,2);assert.equal(last.frame,33);assert.equal(last.x,born.x);assert.equal(last.y,born.y);assert(!born.isApplyG);
  assert.deepEqual(d.hits.map(h=>h.slice(0,3)),[...Array.from({length:10},(_,i)=>[i+3,"kj21",30]),...Array.from({length:5},(_,i)=>[i+13,"kj2",30])]);assert(d.hits.every(h=>Math.abs(h[3].width-.125)<1e-9));assert(d.rows.some(r=>r.frame===493&&r.actionState===40));assert(d.rows.some(r=>r.frame===497&&r.isApplyG));assert(d.rows.some(r=>r.frame===50||r.frame===1));
 }
 assert.equal(result.derivedJ.frame,474);assert.equal(result.derivedU.frame,474);assert.equal(result.fake,null);
 for(const missing of ["stock-sasuke-xz-up-j/actor.png","stock-sasuke-xz-up-j/sound-206.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzUpJ()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,blur,child:result.child,pcm:result.pcm,teleports:[result.right,result.left,result.leftWall,result.rightWall].map(d=>d.rows.find(r=>r.frame===479)),hits:result.right.hits,missing:2}));
}finally{await b.close();}
