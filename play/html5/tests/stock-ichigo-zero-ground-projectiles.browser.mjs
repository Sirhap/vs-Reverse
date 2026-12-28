import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-ground-projectiles.mjs"),pack=await S.loadOriginalIchigoZeroGroundProjectiles();
  if(!S.isOriginalIchigoZeroGroundProjectiles(pack)||S.isOriginalIchigoZeroGroundProjectiles({...pack}))throw Error("projectile pin");
  const ctx=new OffscreenCanvas(600,500).getContext("2d"),draws=[],receipts=[],stage={left:0,right:1000,bottom:500,playerBottom:500};
  for(const facing of [-1,1])for(const up of [false,true]){
   const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,active:"move",actionState:0,pose:"idle",frame:1,x:300,y:360,facing,alive:true,grounded:true},kind=up?"zh3":"zh1",first=up?308:230,last=up?330:259,fire=up?315:237,spec=pack.projectile(kind);
   if(J.enterZeroGroundProjectile(pack,{...a,inAir:true},{skill:true,up})||J.enterZeroGroundProjectile({...pack},a,{skill:true,up})||J.enterZeroGroundProjectile(pack,a,{skill:true,down:true}))throw Error("invalid entry");
   const ink=()=>{let n=0;const pix=ctx.getImageData(0,0,600,500).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank source");return n;};
   for(let f=first;f<=last;f++){ctx.clearRect(0,0,600,500);if(!pack.draw(ctx,f,a.x,a.y,facing))throw Error("actor");draws.push(ink());}
   let s=J.enterZeroGroundProjectile(pack,a,{skill:true,up}),q,cues=[],qi=0;
   while(s.pose!=="idle"){
    if(s.cue)cues.push([s.cue,pack.sound(s.cue)?.length]);qi+=s.qiDelta;if(s.fire){q=J.fireZeroGroundProjectile(pack,s,{...a,frame:s.frame},1);if(J.fireZeroGroundProjectile(pack,s,{...a,frame:s.frame},1)||!q)throw Error("duplicate/source bullet");}
    s=J.stepZeroGroundProjectile(pack,s,{animation:true});
   }
   if(q?.symbol!==(up?129:108)||q.x!==a.x+spec.x*facing+1||q.y!==a.y+spec.y-479/20||q.vx!==(up?15:10)*facing||q.vy!==(up?-10:0)||qi!==5)throw Error("bullet raw source");
   const start=q;q=J.advanceZeroShot(pack,q,{animation:true,stage});if(q.x-start.x!==start.vx/2||q.y-start.y!==start.vy/2||q.ttl!==start.ttl-1||q.vx!==start.vx+(up?0:facing))throw Error("motion");
   const r=spec.rect,target={id:"ichigo",slot:"p1",alive:true,cachedBodyFrame:1,frame:1},body={x:q.x+(facing===1?r.x:-r.x-r.width)+2,y:q.y+r.y+2,width:2,height:2};
   if(J.sampleZeroShot(pack,q,target,{...body,x:900},{animation:true})||J.sampleZeroShot(pack,q,target,body,{animation:false})||J.hitZeroShot(pack,q,{zeroShot:q}))throw Error("false contact");
   const h=J.sampleZeroShot(pack,q,target,body,{animation:true});if(h?.hitVO.power!==80||h.hitVO.hitType!==5||h.hitVO.hity!==(up?-3:0))throw Error("real hit");
   q=J.hitZeroShot(pack,q,h);if(q.frame!==5||J.sampleZeroShot(pack,q,target,body,{animation:true}))throw Error("hit retirement");
   for(let f=5;f<=7;f++){ctx.clearRect(0,0,600,500);if(!pack.drawBullet(ctx,q))throw Error("child");draws.push(ink());q=J.advanceZeroShot(pack,q,{animation:true,stage});}
   if(q!==null)throw Error("F8 removal");receipts.push({kind,facing,fire,spec,cues,qi});
  }
  const first=await S.loadOriginalIchigoZeroFirstJ(),chain=await S.loadOriginalIchigoZeroChain(),direction=await S.loadOriginalIchigoZeroDirectionJ(),
    A=await import("./stock-ichigo-zero-first-j.mjs"),D=await import("./stock-ichigo-zero-direction-j.mjs");
  const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,active:"move",actionState:0,pose:"idle",frame:1,x:300,y:360,vecX:0,vecY:0,facing:1,alive:true,grounded:true};
  let j=A.enterIchigoZeroFirstJ(a,{attack:true},{alive:true,grounded:true});
  while(j.frame<106){if(J.enterZeroGroundProjectile(pack,{...a,...j,active:"candidate-j",candidateJ:j},{skill:true},{chainPack:chain}))throw Error("early J1 U");j=A.stepIchigoZeroFirstJ(j,{animation:true,chainPack:chain});}
  const fromJ1=J.enterZeroGroundProjectile(pack,{...a,...j,active:"candidate-j",candidateJ:j},{skill:true},{chainPack:chain});
  if(fromJ1?.frame!==230||J.enterZeroGroundProjectile(pack,{...a,...j,active:"candidate-j",candidateJ:{...j}},{skill:true},{chainPack:chain}))throw Error("J1 genuine grant");
  let d=D.enterIchigoZeroDirectionJ(direction,a,{up:true,attack:true});while(d.frame<211){d=D.stepIchigoZeroDirectionJ(direction,d,{animation:true,constrainedX:a.x});}
  const fromUp=J.enterZeroGroundProjectile(pack,{...a,...d,active:"zero-direction-j",zeroDirectionJ:d},{up:true,skill:true},{directionPack:direction});
  if(fromUp?.frame!==308)throw Error("WJ genuine grant");first.dispose();chain.dispose();direction.dispose();
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),receipts,grants:[fromJ1.frame,fromUp.frame]};
 });
 assert.equal(result.draws,118);assert.deepEqual(result.receipts.map(r=>r.cues),[[[232,17050],[236,11291]],[[310,17050],[313,11291]],[[232,17050],[236,11291]],[[310,17050],[313,11291]]]);console.log(JSON.stringify(result));
 for(const path of ["manifest.json","actor.png","sound-92.wav","sound-93.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/stock-ichigo-zero-ground-projectiles/"+path,r=>{blocked++;return r.abort()});await p.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);assert.equal(await p.evaluate(async()=>!!(await (await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroGroundProjectiles())),false);assert.equal(blocked,1);await c.close();}
 console.log("four original missing resource refusals");
}finally{await b.close();}
