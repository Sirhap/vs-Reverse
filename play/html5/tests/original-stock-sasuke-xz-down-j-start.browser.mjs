import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs"),U=await import("./stock-sasuke-xz-down-j-start.mjs"),[p,chain]=await Promise.all([S.loadOriginalSasukeXzDownJStart(),S.loadOriginalSasukeXzChain()]);
  if(!S.isOriginalSasukeXzDownJStart(p)||S.isOriginalSasukeXzDownJStart({...p})||!S.isOriginalSasukeXzChain(chain))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=function(...args){count++;return draw(...args);};
  const paint=[];for(const f of [...Array.from({length:23},(_,i)=>359+i),...Array.from({length:23},(_,i)=>388+i)]){
   count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("source");paint.push([f,count,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0),!!p.bodyArea(f,400,450,1),!!p.checkerArea(f,400,450,1),!!p.attackArea(f,400,450,1)]);
  }
  const pcm=[];for(const f of [360,389]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const actor={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0};
  function run(facing,mode){
   let a=U.enterSasukeXzDownJStart(p,{...actor,facing},{attack:true,down:true}),rows=[],hit=null;
   while(a.phase!=="idle"&&rows.length<55){
    rows.push(a);let body=null,r=p.checkerArea(a.frame,a.x+a.vecX*.5,a.y,a.facing);
    if(r)body={x:r.x+r.width-.125+(mode==="miss"?.126:0),y:r.y+r.height-.125,width:1,height:1};
    const h=p.attackArea(a.frame,a.x,a.y,a.facing);if(h&&!hit)hit=U.sampleSasukeXzDownJStart(p,a,target,{x:h.x+h.width-.125,y:h.y+h.height-.125,width:1,height:1},{animation:true,x:a.x});
    a=U.stepSasukeXzDownJStart(p,a,{animation:true,targetBody:body});
   }
   return {rows,hit,done:a.frame};
  }
  let j=J.enterSasukeXzFirstJ({...actor,facing:1,frame:1},{attack:true},{alive:true,grounded:true});
  while(j.frame!==213)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain});
  const comboA={...actor,facing:1,active:"candidate-j",candidateJ:j,x:j.x,vecX:j.vecX,actionState:10},combo=U.enterSasukeXzDownJStart(p,comboA,{attack:true,down:true},{chainPack:chain}),fake=U.enterSasukeXzDownJStart(p,{...comboA,candidateJ:{...j}},{attack:true,down:true},{chainPack:chain});
  return {paint,pcm,hit:run(1,"hit"),left:run(-1,"hit"),miss:run(1,"miss"),combo,fake};
 });
 assert.equal(result.paint.length,46);assert(result.paint.every(r=>r[1]===1&&r[2]));assert.deepEqual(result.paint.filter(r=>!r[3]).map(r=>r[0]),Array.from({length:13},(_,i)=>360+i));assert.deepEqual(result.paint.filter(r=>r[4]).map(r=>r[0]),Array.from({length:9},(_,i)=>360+i));assert.deepEqual(result.paint.filter(r=>r[5]).map(r=>r[0]),[390,391]);
 assert.deepEqual(result.pcm,[[360,11025,1,8732,true],[389,11025,2,4130,true]]);
 for(const [d,facing] of [[result.hit,1],[result.left,-1]]){assert.equal(d.rows[0].vecX,24*facing);assert(d.rows[0].shadow);assert.equal(d.rows.reduce((s,r)=>s+r.qiDelta,0),10);const checker=d.rows.find(r=>r.checkerHit);assert(checker&&checker.moveOnce===100*facing&&!checker.shadow&&checker.vecX===0);assert.equal(d.hit.sourceFrame,390);assert.equal(d.hit.hitVO.power,40);assert.equal(d.hit.hitVO.hitType,9);assert(d.rows.some(r=>r.frame===394&&r.grants.join()==="砍技12,招30,招1,必杀"));assert(d.rows.some(r=>r.frame===402&&r.actionState===40&&!r.grants.length));assert.equal(d.done,1);}
 assert(!result.miss.hit);assert(result.miss.rows.some(r=>r.frame===369&&r.dampingX===2.4));assert(result.miss.rows.some(r=>r.frame===376&&!r.shadow));assert.equal(result.miss.rows.at(-1).frame,381);assert.equal(result.miss.done,1);
 assert.equal(result.combo.frame,363);assert.equal(result.combo.vecX,0);assert(!result.combo.shadow&&result.combo.checker&&!result.combo.qiDelta&&!result.combo.dash);assert.equal(result.fake,null);
 for(const missing of ["stock-sasuke-xz-down-j-start/actor.png","stock-sasuke-xz-down-j-start/sound-176.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzDownJStart()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({paint:result.paint.length,pcm:result.pcm,hit:result.hit.hit,left:result.left.hit,miss:result.miss.rows.map(r=>r.frame),combo:result.combo,missing:2}));
}finally{await b.close();}
