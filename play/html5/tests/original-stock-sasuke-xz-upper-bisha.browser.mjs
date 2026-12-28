import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-upper-bisha.mjs"),W=await import("./stock-sasuke-xz-up-u.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs");
  const [p,upU,chain,j4,j5]=await Promise.all([S.loadOriginalSasukeXzUpperBisha(),S.loadOriginalSasukeXzUpU(),S.loadOriginalSasukeXzChain(),S.loadOriginalSasukeXzJ4(),S.loadOriginalSasukeXzJ5()]);
  if(!S.isOriginalSasukeXzUpperBisha(p)||S.isOriginalSasukeXzUpperBisha({...p}))throw Error("unsigned W+I");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=(...args)=>{count++;return draw(...args);};
  const root=[];for(let f=944;f<1016;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,570,1,f-944))throw Error("source root");root.push([f,count,!!p.bodyArea(f,400,570,1)]);}
  const child=[];for(let f=1;f<87;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,570,1))throw Error("source child");child.push([f,count]);}
  const face=p.face("face2");ctx.clearRect(0,0,800,650);ctx.drawImage(face,0,0);const faceProof=[face.width,face.height,ctx.getImageData(0,0,169,120).data.some((v,i)=>i%4===3&&v>0)];
  const pcm=[];for(const f of [948,980]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:500,y:570,vecX:0,vecY:0,facing:1,qi:100,frame:1},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0,x:600,y:570};
  function run(facing,x){let s=U.enterSasukeXzUpperBisha(p,{...a,facing},{up:true,super:true},{target:{...target,x}}),rows=[],shot=null;while(s.phase!=="idle"){rows.push(s);if(s.spawn)shot=U.spawnSasukeXzUpperBishaChild(p,s);s=U.stepSasukeXzUpperBisha(p,s,{animation:true,target:{...target,x},worldRan:!s.casterOnly});}
   const shots=[],hits=[];while(shot){shots.push(shot);const r=p.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing,"sbsatm");if(r){const h=U.sampleSasukeXzUpperBishaChild(p,shot,target,{x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1},{animation:true}),m=U.sampleSasukeXzUpperBishaChild(p,shot,target,{x:r.x+r.width+.001,y:r.y,width:1,height:1},{animation:true});if(m)throw Error("phantom hit");hits.push([h.sourceFrame,h.hitVO.power,h.rect.width]);}shot=U.stepSasukeXzUpperBishaChild(p,shot,{animation:true});}
   return {rows,shots,hits};
  }
  let u=W.enterSasukeXzUpU(upU,a,{skill:true,up:true});while(u.frame!==719)u=W.stepSasukeXzUpU(upU,u,{animation:true});
  const du=U.enterSasukeXzUpperBisha(p,{...a,...u,active:"xz-up-u",xzUpU:u},{up:true,super:true},{upUPack:upU}),fake=U.enterSasukeXzUpperBisha(p,{...a,...u,active:"xz-up-u",xzUpU:{...u}},{up:true,super:true},{upUPack:upU});
  let j=J.enterSasukeXzFirstJ(a,{attack:true},{alive:true,grounded:true});while(j.frame!==283)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain,j4Pack:j4});
  const dj=U.enterSasukeXzUpperBisha(p,{...a,...j,active:"candidate-j",candidateJ:j},{up:true,super:true},{j4Pack:j4});
  while(j.frame!==332)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain,j4Pack:j4,j5Pack:j5});
  const d5=U.enterSasukeXzUpperBisha(p,{...a,...j,active:"candidate-j",candidateJ:j},{up:true,super:true},{j5Pack:j5});
  return {root,child,faceProof,pcm,right:run(1,600),left:run(-1,400),near:run(1,510),far:run(-1,100),reverse:run(1,300),du,dj,d5,fake,low:U.enterSasukeXzUpperBisha(p,{...a,qi:99.99},{up:true,super:true})};
 });
 assert.equal(result.root.length,72);assert.deepEqual(result.root.filter(r=>!r[2]).map(r=>r[0]),Array.from({length:34},(_,i)=>944+i));assert.equal(result.child.filter(r=>r[1]).length,37);
 assert.deepEqual(result.faceProof,[169,120,true]);assert.deepEqual(result.pcm,[[948,11025,1,15920,true],[980,11025,1,15752,true]]);
 for(const [q,x] of [[result.right,600],[result.left,400],[result.near,550],[result.far,200],[result.reverse,550]]){assert.equal(q.rows[0].qi,0);assert.equal(q.rows.filter(r=>r.casterOnly).length,29);assert(q.rows.some(r=>r.frame===978&&r.steelBody&&r.bishaEvent==="end"));assert(q.rows.some(r=>r.frame===981&&r.shine===0));assert.equal(q.shots[0].x,x);assert(q.shots.every(s=>s.x===x&&s.y===568.9&&!s.isApplyG));assert.equal(q.shots.at(-1).frame,86);assert.deepEqual(q.hits.map(h=>h.slice(0,2)),Array.from({length:14},(_,i)=>[4+i,260]));assert(q.hits.every(h=>Math.abs(h[2]-.125)<1e-7));}
 assert.equal(result.du.frame,947);assert.equal(result.dj.frame,944);assert.equal(result.d5.frame,944);assert.equal(result.fake,null);assert.equal(result.low,null);
 for(const path of ["actor.png","sound-330.wav","face.png"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/stock-sasuke-xz-upper-bisha/"+path,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzUpperBisha()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,child:result.child.length,face:result.faceProof,pcm:result.pcm,x:[result.right,result.left,result.near,result.far,result.reverse].map(q=>q.shots[0].x),hit:result.right.hits,missing:3}));
}finally{await b.close();}
