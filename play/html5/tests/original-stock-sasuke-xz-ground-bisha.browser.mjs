import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-ground-bisha.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const p=await S.loadOriginalSasukeXzGroundBisha();if(!S.isOriginalSasukeXzGroundBisha(p)||S.isOriginalSasukeXzGroundBisha({...p}))throw Error("unsigned neutral I");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0,scales=[];ctx.drawImage=function(...args){count++;scales.push(ctx.getTransform().d);return draw(...args);};
  const root=[];for(let f=833;f<=890;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("root");root.push([f,count,!!p.bodyArea(f,400,450,1)]);}
  const child=[];for(let f=1;f<=43;f++){count=0;scales=[];ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,450,1))throw Error("child");child.push([f,count,scales]);}
  const face=p.face("face1");ctx.clearRect(0,0,800,650);ctx.drawImage(face,0,0);const faceProof=[face.width,face.height,ctx.getImageData(0,0,169,120).data.some((v,i)=>i%4===3&&v>0)];
  const pcm=[];for(const f of [845,865]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0,facing:1,qi:100},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0,x:500,y:570};
  let q=U.enterSasukeXzGroundBisha(p,a,{super:true},{target}),rows=[],spawn=null;while(q.phase!=="idle"){rows.push(q);if(q.spawn)spawn=U.spawnSasukeXzGroundBishaChild(p,q);q=U.stepSasukeXzGroundBisha(p,q,{animation:true,target,worldRan:!q.casterOnly});}
  let hit=spawn,miss=spawn;const checker=p.detachedAttackArea(2,spawn.x+6.5,spawn.y,1,"mian"),body={x:checker.x+checker.width-.125,y:checker.y+checker.height-.125,width:1,height:1};
  hit=U.stepSasukeXzGroundBishaChild(p,hit,body,{animation:false,stage});const actual=p.detachedAttackArea(25,hit.x,hit.y,1,"bsatm"),h=U.sampleSasukeXzGroundBishaChild(p,hit,target,{x:actual.x+actual.width-.125,y:actual.y+actual.height-.125,width:1,height:1},{animation:true});
  const noHit=U.sampleSasukeXzGroundBishaChild(p,hit,target,{x:actual.x+actual.width+.001,y:actual.y,width:1,height:1},{animation:true});
  const m=[];while(miss){m.push(miss.frame);miss=U.stepSasukeXzGroundBishaChild(p,miss,null,{animation:true,stage});}
  const last=[];while(hit){last.push(hit.frame);hit=U.stepSasukeXzGroundBishaChild(p,hit,null,{animation:true,stage});}
  return {root,child,faceProof,pcm,rows,spawn,hit:h,noHit,miss:m,last,less:U.enterSasukeXzGroundBisha(p,{...a,qi:99.99},{super:true}),wrong:U.enterSasukeXzGroundBisha(p,{...a,actorSymbol:966},{super:true})};
 });
 assert.equal(result.root.length,58);assert.deepEqual(result.root.filter(r=>!r[2]).map(r=>r[0]),Array.from({length:29},(_,i)=>835+i));assert.equal(result.child.filter(r=>r[1]).length,40);
 assert.deepEqual(result.faceProof,[169,120,true]);assert.deepEqual(result.pcm,[[845,11025,1,30958,true],[865,11025,1,15752,true]]);
 assert(result.rows[0].qi===0&&result.rows.filter(r=>r.casterOnly).length===29);assert.equal(result.rows.find(r=>r.frame===835).bishaEvent,"start");assert.equal(result.rows.find(r=>r.frame===864).bishaEvent,"end");assert.equal(result.spawn.vecX,13);assert.equal(result.spawn.symbol,319);assert.equal(result.spawn.isApplyG,false);assert.equal(result.hit.hitVO.power,280);assert.equal(result.hit.hitVO.hitType,7);assert.equal(result.hit.sourceFrame,25);assert.equal(result.noHit,null);assert.equal(result.miss.at(-1),23);assert.equal(result.last.at(-1),43);assert.equal(result.less,null);assert.equal(result.wrong,null);
 for(const missing of ["actor.png","sound-303.wav","face.png"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/stock-sasuke-xz-ground-bisha/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzGroundBisha()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,child:result.child.length,face:result.faceProof,pcm:result.pcm,source:result.hit,miss:result.miss.at(-1),end:result.last.at(-1),missing:3}));
}finally{await b.close();}
