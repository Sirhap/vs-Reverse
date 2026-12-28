import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-air-j.mjs"),P=await import("./stock-jump.mjs"),pack=await S.loadOriginalIchigoZeroAirJ();
  if(!S.isOriginalIchigoZeroAirJ(pack)||S.isOriginalIchigoZeroAirJ({...pack}))throw Error("source pin");
  const ctx=new OffscreenCanvas(400,400).getContext("2d"),draws=[],receipts=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_zero",actorSymbol:270,active:"move",alive:true,x:500,y:380,facing,move:{jumpState:P.createStockJump("ichigo_zero",{x:500,y:380,facing,inAir:true,phase:"rise",jumping:true,jumpTimes:1,airHitTimes:1,gravity:0,vecY:-3})}};
   if(J.enterZeroAirJ(pack,a,{skill:true})||J.enterZeroAirJ(pack,{...a,zeroAirSpent:true},{attack:true})||J.enterZeroAirJ({...pack},a,{attack:true}))throw Error("false air entry");
   for(let f=80;f<90;f++){ctx.clearRect(0,0,400,400);if(!pack.draw(ctx,f,200,300,facing))throw Error("draw");const pix=ctx.getImageData(0,0,400,400).data;let n=0;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank");draws.push(n);}
   const input=facing<0?{attack:true,left:true}:{attack:true,right:true};let s=J.enterZeroAirJ(pack,a,input),xs=[s.x],cues=[],hits=[];
   if(s.airHitTimes!==0||s.jumpTimes!==0||s.vecY!==0||s.frame!==80||s.x!==500+7*.5*facing)throw Error("exact entry");
   for(let f=81;f<=90;f++){
    if(J.stepZeroAirJ(pack,s,input,{animation:true,worldRan:false})!==s)throw Error("freeze");
    const prev=s;s=J.stepZeroAirJ(pack,s,input,{animation:true});xs.push(s.x);
    if(f<84?s.x-prev.x!==3.5*facing:s.x!==prev.x)throw Error("airMove grant clocks");
    if(s.cue)cues.push([s.cue,pack.sound(s.cue)?.length]);
    if(J.readZeroAirJHitVO(pack,s)){if(!pack.attackArea(s.frame,s.x,s.y,facing))throw Error("marker");hits.push(s.frame);}
   }
   if(s.frame!==63||s.phase!=="fall"||hits.join()!=="83,84"||cues[0].join()!=="83,5286")throw Error("source clock");
   const resume=J.resumeZeroAirJ({...a,slot:"p2"},s,40);if(resume.frame!==63||resume.move.jumpState.airHitTimes!==0||resume.move.jumpState.jumpTimes!==0)throw Error("air budget survives");
   receipts.push({facing,xs,cues,hits,returnFrame:resume.frame});
  }
  const low={id:"ichigo_zero",slot:"p2",actorSymbol:270,active:"move",alive:true,x:500,y:550,facing:1,move:{jumpState:P.createStockJump("ichigo_zero",{x:500,y:550,facing:1,inAir:true,phase:"descent",jumping:false,jumpTimes:1,airHitTimes:1,gravity:4,vecY:0})}};
  let s=J.enterZeroAirJ(pack,low,{attack:true}),landedBefore90=false;
  for(let i=0;i<30&&s.phase==="air-j";i++){s=J.stepZeroAirJ(pack,s,{},{animation:i%2===1});if(!s.inAir&&s.frame<90)landedBefore90=true;}
  const landed=J.resumeZeroAirJ(low,s,50);if(!landedBefore90||landed.frame!==68||landed.move.jumpState.landingAttackGranted||landed.move.jumpState.jumpTimes!==2)throw Error("real floor must finish air clock then enter landing");
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),receipts,landedBefore90,landing:landed.frame};
 });assert.equal(result.draws,20);console.log(JSON.stringify(result));
 for(const path of ["manifest.json","actor.png","sound-48.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/stock-ichigo-zero-air-j/"+path,r=>{blocked++;return r.abort()});await p.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);assert.equal(await p.evaluate(async()=>!!(await (await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroAirJ())),false);assert.equal(blocked,1);await c.close();}
 console.log("three independent air source missing resource refusals");
}finally{await b.close();}
