import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-down-j-end.mjs"),J=await import("./stock-sasuke-xz-down-j-start.mjs"),[p,start]=await Promise.all([S.loadOriginalSasukeXzDownJEnd(),S.loadOriginalSasukeXzDownJStart()]);
  if(!S.isOriginalSasukeXzDownJEnd(p)||S.isOriginalSasukeXzDownJEnd({...p})||!S.isOriginalSasukeXzDownJStart(start))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=function(...args){count++;return draw(...args);};
  const root=[];for(let f=417;f<=440;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("root source");root.push([f,count,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0)]);}
  const child=[];for(let f=1;f<=27;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,450,1))throw Error("child source");child.push([f,count]);}
  const pcm=[];for(const f of [418,422]){const v=p.sound(f),o=new OfflineAudioContext(1,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const actor={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0,facing:1},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0,x:200};
  let a=J.enterSasukeXzDownJStart(start,actor,{attack:true,down:true});
  while(a.frame!==394){let body=null,r=start.checkerArea(a.frame,a.x+a.vecX*.5,a.y,a.facing);if(r)body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1};a=J.stepSasukeXzDownJStart(start,a,{animation:true,targetBody:body});}
  const from={...actor,...a,active:"xz-down-j-start",xzDownJStart:a},q=U.enterSasukeXzDownJEnd(p,start,from,target,{attack:true});
  const forged=U.enterSasukeXzDownJEnd(p,start,{...from,xzDownJStart:{...a}},target,{attack:true});
  let expired=a;while(expired.frame!==402)expired=J.stepSasukeXzDownJStart(start,expired,{animation:true});const late=U.enterSasukeXzDownJEnd(p,start,{...from,xzDownJStart:expired},target,{attack:true});
  let s=q,shot=null,rows=[],hits=[];
  for(let t=0;t<34;t++){
   if(shot){shot=U.stepSasukeXzDownJEndChild(p,shot,{animation:true});if(shot){
     const r=p.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing,"kj12atm");
     if(r){const body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1},h=U.sampleSasukeXzDownJEndChild(p,shot,target,body,{animation:true}),miss=U.sampleSasukeXzDownJEndChild(p,shot,target,{...body,x:r.x+r.width+.001},{animation:true});if(miss)throw Error("phantom contact");hits.push([shot.frame,h.hitVO.id,h.hitVO.power,h.rect]);}
   }}
   if(s.spawn)shot=U.spawnSasukeXzDownJEndChild(p,s,t);
   rows.push({frame:s.frame,state:s.actionState,shot:shot?{...shot}:null});
   if(s.phase!=="idle")s=U.stepSasukeXzDownJEnd(p,s,{animation:true,x:400+t,targetX:200+t*3});
  }
  return {root,child,pcm,rows,hits,facing:q.facing,forged,late};
 });
 assert.equal(result.root.length,24);assert(result.root.every(r=>r[1]===1&&r[2]));assert.deepEqual(result.child.map(r=>r[1]),[...Array(25).fill(1),0,0]);
 assert.deepEqual(result.pcm,[[418,44100,71289,true],[422,11025,8732,true]]);
 assert.deepEqual(result.hits.map(h=>h.slice(0,3)),[[8,"kj12",80],[9,"kj12",80],[10,"kj12",80]]);assert(result.hits.every(h=>Math.abs(h[3].width-.125)<1e-9));assert.equal(result.facing,-1);assert.equal(result.forged,null);assert.equal(result.late,null);
 const born=result.rows.find(r=>r.frame===422).shot,last=result.rows.filter(r=>r.shot).at(-1).shot;assert.equal(born.x,212);assert.equal(born.y,567.2);assert.equal(born.frame,2);assert.equal(last.frame,27);assert.equal(last.x,born.x);assert.equal(last.y,born.y);assert(!born.isApplyG);assert(result.rows.some(r=>r.frame===434&&r.state===40));assert(result.rows.some(r=>r.frame===1&&r.shot));
 for(const missing of ["stock-sasuke-xz-down-j-end/actor.png","stock-sasuke-xz-down-j-end/sound-185.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzDownJEnd()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,child:result.child,pcm:result.pcm,born,last,hits:result.hits,missing:2}));
}finally{await b.close();}
