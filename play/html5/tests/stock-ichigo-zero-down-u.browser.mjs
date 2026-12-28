import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),D=await import("./stock-ichigo-zero-down-u.mjs"),X=await import("./xianshi-stage.mjs"),pack=await S.loadOriginalIchigoZeroDownU();
  if(!S.isOriginalIchigoZeroDownU(pack))throw Error("signed source");
  const ctx=new OffscreenCanvas(600,500).getContext("2d"),draws=[],trace=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,vecX:0,vecY:0,facing,alive:true,grounded:true,gravity:4};
   let q=D.enterZeroDownU(pack,a,{down:true,skill:true});if(q.vecX!==10.5*facing||q.vecY!==-7||q.dampingY!==.7||!q.steelBody)throw Error("raw leap");
   for(let f=264;f<=296;f++){ctx.clearRect(0,0,600,500);if(!pack.draw(ctx,f,300,350,facing))throw Error("draw");const pix=ctx.getImageData(0,0,600,500).data;let n=0;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank");draws.push(n);}
   let qi=0,ground=null,peak=570,cues=[],hits=[],grant=false;
   for(let i=0;i<200&&q.pose!=="idle";i++){const prev=q,animation=i%2===1;q=D.stepZeroDownU(pack,q,{animation,stage:X.XIANSHI_STAGE});qi+=q.qiDelta;peak=Math.min(peak,q.y);
    if(q.cue)cues.push([q.cue,pack.sound(q.cue)?.sampleRate,pack.sound(q.cue)?.length]);if(q.event==="floor-impact"){ground={before:prev.frame,y:q.y,x:q.x};if(!prev.inAir||q.inAir||q.frame!==270)throw Error("fake landing");}
    if(D.readZeroDownUHitVO(pack,q)&&!hits.includes(q.frame)){if(!pack.attackArea(q.frame,q.x,q.y,facing)||q.steelBody)throw Error("source hit");hits.push(q.frame);}
    if(D.hasZeroDownUGrant(pack,q,"招3"))grant=true;
   }
   if(!ground||peak>=570||qi!==5||q.frame!==1||!grant||hits.join()!=="274,275,276")throw Error("clock "+JSON.stringify({ground,peak,qi,hits,grant,q}));
   trace.push({facing,ground,peak,qi,cues,hits,grant});
  }
  const projectile=await S.loadOriginalIchigoZeroGroundProjectiles(),P=await import("./stock-ichigo-zero-ground-projectiles.mjs");
  const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,vecX:0,vecY:0,facing:1,alive:true,grounded:true,gravity:4};
  let q=D.enterZeroDownU(pack,a,{down:true,skill:true});
  for(let i=0;q.frame!==279&&i<100;i++)q=D.stepZeroDownU(pack,q,{animation:i%2===1,stage:X.XIANSHI_STAGE});
  const combo=P.enterZeroGroundProjectile(projectile,{...a,...q,active:"zero-down-u",zeroDownU:q},{skill:true,up:true},{downPack:pack});if(combo?.frame!==308)throw Error("real F279 grant");
  if(P.enterZeroGroundProjectile(projectile,{...a,...q,active:"zero-down-u",zeroDownU:{...q}},{skill:true,up:true},{downPack:pack}))throw Error("forged grant");
  projectile.dispose();pack.dispose();return {draws:draws.length,min:Math.min(...draws),trace,grant:[q.frame,combo.frame]};
 });assert.equal(result.draws,66);console.log(JSON.stringify(result));
 for(const path of ["stock-ichigo-zero-down-u/manifest.json","stock-ichigo-zero-down-u/actor.png","stock-ichigo-zero-down-u/sound-109.wav","stock-ichigo-zero-direction-j/sound-81.wav"]){
  const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/"+path,r=>{blocked++;return r.abort()});await p.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
  assert.equal(await p.evaluate(async()=>!!(await (await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroDownU())),false);assert.equal(blocked,1);await c.close();}
 console.log("four independent source missing resource refusals");
}finally{await b.close();}
