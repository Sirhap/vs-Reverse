import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-throw1.mjs"),p=await S.loadOriginalSasukeXzThrow1();if(!S.isOriginalSasukeXzThrow1(p)||S.isOriginalSasukeXzThrow1({...p}))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=(...args)=>{count++;return draw(...args);};
  const root=[];for(let f=749;f<=764;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,570,1,f-749))throw Error("source draw");root.push([f,count,!!p.bodyArea(f,400,570,1)]);}
  const pcm=[];for(const f of [756,757]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0,facing:1,qi:0},target={id:"ichigo",alive:true,x:420,y:570,actionState:0};
  function run(facing){const attackerBody={x:390,y:525,width:20,height:45},targetBody={x:facing===1?411:369,y:525,width:20,height:45},opts={catchBuffered:true,target,attackerBody,targetBody};
   let s=U.enterSasukeXzThrow1(p,{...a,facing},{left:facing===-1,right:facing===1},opts),rows=[],hits=[];
   while(s.phase==="throw1"){rows.push(s);const m=p.throwArea(s.frame,s.x,s.y,s.facing,s.frame<757?"catch":"finish");if(m&&s.bodyWarm){const h=U.sampleSasukeXzThrow1(p,s,{x:m.x+m.width-.125,y:m.y+m.height-.125,width:1,height:1});if(U.sampleSasukeXzThrow1(p,s,{x:m.x+m.width+.001,y:m.y,width:1,height:1}))throw Error("phantom throw");hits.push(h);}s=U.stepSasukeXzThrow1(p,s,{animation:true});}
   return {rows,hits,refused:U.enterSasukeXzThrow1(p,{...a,facing},{left:true},{...opts,catchBuffered:false}),air:U.enterSasukeXzThrow1(p,{...a,facing},{left:true},{...opts,target:{...target,y:569}}),wrong:U.enterSasukeXzThrow1(p,{...a,facing:-facing},{left:true},opts)};
  }
  return {root,pcm,right:run(1),left:run(-1)};
 });
 assert.equal(result.root.length,16);assert(result.root.every(r=>r[1]>0&&r[2]));assert.deepEqual(result.pcm,[[756,11025,1,2044,true],[757,11025,1,4130,true]]);
 for(const d of [result.right,result.left]){assert.equal(d.rows.find(s=>s.frame===750).qi,20);assert.deepEqual(d.hits.map(h=>[h.sourceFrame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType]),[[750,"sh1",0,11],[751,"sh1",0,11],[757,"sh12",50,9],[758,"sh12",50,9]]);assert(d.hits.every(h=>Math.abs(h.rect.width-.125)<1e-8));assert(d.rows.every(s=>s.x===400));assert.equal(d.refused,null);assert.equal(d.air,null);assert.equal(d.wrong,null);}
 for(const path of ["stock-sasuke-xz-throw1/actor.png","stock-sasuke-xz-chain/sound-119.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+path,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzThrow1()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,pcm:result.pcm,hits:result.right.hits,missing:2}));
}finally{await b.close();}
