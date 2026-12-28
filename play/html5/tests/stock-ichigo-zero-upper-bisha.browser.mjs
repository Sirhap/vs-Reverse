import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-upper-bisha.mjs"),pack=await S.loadOriginalIchigoZeroUpperBisha();
  if(!S.isOriginalIchigoZeroUpperBisha(pack)||pack.face("bisha")?.width!==170||pack.face("bisha")?.height!==120)throw Error("original face");
  const ctx=new OffscreenCanvas(850,600).getContext("2d"),draw=ctx.drawImage,screen=[];let frame,facingNow;
  ctx.drawImage=function(...a){if(this.globalCompositeOperation==="screen")screen.push([facingNow,frame]);return draw.apply(this,a);};const draws=[],receipts=[];
  for(const facing of [-1,1]){
   facingNow=facing;const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,x:425,y:450,facing,qi:200,vecX:0};
   if(J.enterZeroUpperBisha(pack,{...a,qi:99.99},{super:true,up:true})||J.enterZeroUpperBisha({...pack},a,{super:true,up:true})||J.enterZeroUpperBisha(pack,{...a,inAir:true},{super:true,up:true}))throw Error("illegal Bisha");
   let q=J.enterZeroUpperBisha(pack,a,{super:true,up:true}),held=[],hits=[],audio=[];
   while(q.phase==="cast"){
    frame=q.frame;ctx.clearRect(0,0,850,600);if(!pack.draw(ctx,frame,a.x,a.y,facing))throw Error("draw");let n=0;const pix=ctx.getImageData(0,0,850,600).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank");draws.push(n);
    const body=pack.bodyArea(frame,a.x,a.y,facing),mark=pack.attackArea(frame,a.x,a.y,facing);if(Boolean(body)!==(frame<500||frame>=515))throw Error("authored bdmn");
    if(q.casterOnly){held.push(frame);if(J.stepZeroUpperBisha(pack,q,{animation:true,paused:true})!==q)throw Error("pause");}
    if(mark){const h=J.sampleZeroUpperBisha(pack,q,{...a,frame},{x:mark.x+1,y:mark.y+1,width:2,height:2});if(h?.hitVO.power!==220||h.hitVO.hurtType!==1)throw Error("original hit");hits.push(frame);}
    for(const cue of q.cues)audio.push([cue,pack.sound(cue)?.length]);
    q=J.stepZeroUpperBisha(pack,q,{animation:true,worldRan:!q.casterOnly});
   }
   if(q.qi!==100||q.frame!==1||held.join()!==Array.from({length:14},(_,i)=>500+i).join()||hits.join()!=="518,519,520,521"||audio[0].join()!=="515,14390")throw Error("source clock");
   receipts.push({facing,held,hits,audio,qi:q.qi});
  }
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),screen,receipts};
 });assert.equal(result.draws,92);assert.equal(result.screen.length,32);console.log(JSON.stringify(result));
 for(const path of ["stock-ichigo-zero-upper-bisha/manifest.json","stock-ichigo-zero-upper-bisha/actor.png","stock-ichigo-zero-upper-bisha/bsface2.png","stock-ichigo-zero-direction-j/sound-82.wav"]){
  const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/"+path,r=>{blocked++;return r.abort()});await p.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);assert.equal(await p.evaluate(async()=>!!(await (await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroUpperBisha())),false);assert.equal(blocked,1);await c.close();}
 console.log("four independent source missing resource refusals");
}finally{await b.close();}
