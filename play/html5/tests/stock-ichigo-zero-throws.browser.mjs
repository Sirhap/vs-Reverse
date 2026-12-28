import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-throws.mjs"),pack=await S.loadOriginalIchigoZeroThrows();
  if(!S.isOriginalIchigoZeroThrows(pack))throw Error("source pin");
  const ctx=new OffscreenCanvas(500,400).getContext("2d"),draws=[],receipts=[];
  for(const facing of [-1,1])for(const kind of [1,2]){
   const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,cachedBodyFrame:1,x:250,y:300,facing,vecX:0,vecY:0},target={id:"ichigo",slot:"p1",alive:true,grounded:true,x:250+18*facing,y:300,frame:1,cachedBodyFrame:1,actionState:0};
   const body={x:239,y:255,width:22,height:45},targetBody={x:target.x-11,y:255,width:22,height:45},opts={body,targetBody,attackBuffer:{left:kind===1?3:0},skillBuffer:{left:kind===2?3:0}},input={left:facing===-1,right:facing===1};
   if(J.enterZeroThrow(pack,a,{...target,y:301},input,opts)||J.enterZeroThrow(pack,{...a,facing:-facing},target,input,opts)||J.enterZeroThrow({...pack},a,target,input,opts))throw Error("false throw admission");
   let q=J.enterZeroThrow(pack,a,target,input,opts),qi=0,cues=[],hits=[];
   while(q.phase==="throw"){
    const f=q.frame;ctx.clearRect(0,0,500,400);if(!pack.draw(ctx,f,q.x,q.y,facing))throw Error("frame");const pix=ctx.getImageData(0,0,500,400).data;let n=0;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank");draws.push(n);
    qi+=q.qiDelta;if(q.cueFrame)cues.push([pack.sound(q.cueFrame).length,pack.sound(q.cueFrame+1000).length]);
    const m=pack.attackArea(f,q.x,q.y,facing);
    if(m){const current={...a,frame:f,cachedBodyFrame:f,x:q.x};const h=J.readZeroThrowHit(pack,q,current,target,{x:m.x+1,y:m.y+1,width:2,height:2},{animation:true});
     if(!h||J.readZeroThrowHit(pack,q,current,target,{x:900,y:800,width:2,height:2},{animation:true}))throw Error("marker collision");hits.push([f,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.hurtType]);}
    q=J.stepZeroThrow(pack,q,{animation:true});
   }
   if(q.frame!==1||qi!==(kind===1?10:20))throw Error("original end");receipts.push({facing,kind,qi,cues,hits,x:q.x});
  }
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),receipts};
 });assert.equal(result.draws,76);console.log(JSON.stringify(result));
 for(const path of ["stock-ichigo-zero-throws/manifest.json","stock-ichigo-zero-throws/actor.png","stock-ichigo-zero-throws/sound-130.wav","stock-ichigo-zero-chain/sound-75.wav","stock-ichigo-zero-direction-j/sound-82.wav"]){
  const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/"+path,r=>{blocked++;return r.abort()});await p.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);assert.equal(await p.evaluate(async()=>!!(await (await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroThrows())),false);assert.equal(blocked,1);await c.close();}
 console.log("five independent source missing resource refusals");
}finally{await b.close();}
