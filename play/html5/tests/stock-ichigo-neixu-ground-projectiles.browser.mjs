import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),J=await import("./stock-ichigo-neixu-ground-projectiles.mjs"),p=await R.loadOriginalIchigoNeixuGroundProjectiles();if(!R.isOriginalIchigoNeixuGroundProjectiles(p))throw Error("source signature");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),counts=[],receipts=[];
  for(const facing of [-1,1]){
   for(const f of [...Array.from({length:21},(_,i)=>420+i),...Array.from({length:17},(_,i)=>447+i),...Array.from({length:11},(_,i)=>465+i),...Array.from({length:23},(_,i)=>592+i)]){ctx.clearRect(0,0,800,600);if(!p.draw(ctx,f,400,500,facing)||!p.bodyArea(f,400,500,facing))throw Error("actor geometry");const pix=ctx.getImageData(0,0,800,600).data;let n=0;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("empty actor");counts.push(n);}
   const a={id:"ichigo_neixu",actorSymbol:729,slot:"p2",alive:true,grounded:true,active:"move",pose:"idle",actionState:0,x:400,y:400,facing};
   for(const kind of ["near","miss","upper"]){
    let s=J.enterNeixuGroundProjectile(p,a,{skill:true,up:kind==="upper"}),shot=null,marks=[],pcm=[],rects=[],root=[];if(!s)throw Error("entry");
    for(let i=0;i<70&&s.pose!=="idle";i++){
     const area=p.checkArea(s.frame,s.x+s.vecX*.5,s.y,facing),targetBody=area&&kind==="near"?{x:area.x+1,y:area.y+1,width:2,height:2}:null;
     const r=p.attackArea(s.frame,s.x,s.y,facing);if(r){const h=J.sampleNeixuGroundProjectileRoot(p,s,s,{x:r.x+1,y:r.y+1,width:2,height:2});if(!h)throw Error("root contact");root.push([s.frame,h.hitVO.power,h.hitVO.hitType]);}
     if(area&&r)throw Error("checker falsely damages");
     if([421,424,428,439,447,456,465,466,593,598,607].includes(s.frame))marks.push([s.frame,s.vecX,s.dampingX,s.qiDelta,s.dashCue,s.shadow]);
     for(const f of s.cues){const v=p.sound(f);pcm.push([f,v.length,v.sampleRate]);}
     if(s.fire){shot=J.fireNeixuShot(p,s,{...s,slot:"p2"},100);if(!shot||J.fireNeixuShot(p,s,{...s,slot:"p2"},101))throw Error("single native issuance");}
     const input=kind==="near"&&s.frame===456?{skill:true}:kind==="miss"&&s.frame===439?{skill:true,up:true}:{};
     s=J.stepNeixuGroundProjectile(p,s,input,{animation:true,x:s.x,targetBody});
    }
    if(s.frame!==1||!shot)throw Error("native idle/child");
    const spec=p.projectile(shot.kind),stage={playerBottom:570,left:0,right:1200,top:-1200,bottom:800},initial=[shot.x,shot.y,shot.vx,shot.vy],step=J.advanceNeixuShot(p,shot,{animation:true,stage}),after=[step.x,step.y,step.vx,step.vy],target={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1};
    const rect={x:step.x+(facing===1?spec.rect.x:-spec.rect.x-spec.rect.width),y:step.y+spec.rect.y,width:spec.rect.width,height:spec.rect.height};
    const hit=J.sampleNeixuShot(p,step,target,{x:rect.x+1,y:rect.y+1,width:2,height:2},{animation:true});if(!hit||J.sampleNeixuShot(p,step,target,{x:rect.x+rect.width,y:rect.y,width:2,height:2},{animation:true}))throw Error("signed child geometry");
    const pixelCount=()=>{const pix=ctx.getImageData(0,0,800,600).data;let n=0;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;return n;};
    ctx.clearRect(0,0,800,600);if(!p.drawBullet(ctx,shot)||!pixelCount())throw Error("source flight pixels");
    let end=J.hitNeixuShot(p,step,hit),n=0,ink=[];while(end){ctx.clearRect(0,0,800,600);if(!p.drawBullet(ctx,end))throw Error("child frame");ink.push(pixelCount());n++;end=J.advanceNeixuShot(p,end,{animation:true,stage});}if(n!==18||ink.slice(0,8).some(n=>!n)||ink.slice(8).some(Boolean))throw Error("child visible hit/empty tail/retirement");
    receipts.push({facing,kind,marks,root,pcm,initial,after,spec,hit:hit.hitVO,retire:n,ink});
   }
  }
  p.dispose();return {draws:counts.length,min:Math.min(...counts),receipts};
 });console.log(JSON.stringify(result));assert.equal(result.draws,144);for(const r of result.receipts){if(r.kind==="near")assert.deepEqual(r.root,[[447,40,6],[448,40,6],[449,40,6]]);else assert.deepEqual(r.root,[]);if(r.kind==="upper"){assert.equal(r.after[3],-15);assert.equal(r.hit.power,100);assert.equal(r.spec.rotation,-44);}else {assert.equal(r.after[2],15*r.facing);assert.equal(r.hit.power,80);assert(r.pcm.some(t=>t.join()==="1466,11291,22050"));}}
 for(const part of ["stock-ichigo-neixu-ground-projectiles/manifest.json","stock-ichigo-neixu-ground-projectiles/actor.png","stock-ichigo-neixu-ground-projectiles/sound-420-in0.wav","stock-ichigo-neixu-ground-projectiles/sound-420-in5900.wav","stock-ichigo-neixu-ground-projectiles/sound-93-in2800.wav","stock-ichigo-neixu-motion/sound-130.wav"]){const path="**/assets/"+part;await page.route(path,r=>r.abort());assert.equal(await page.evaluate(async()=>{const R=await import("./original-stock-ichigo-neixu.mjs");return await R.loadOriginalIchigoNeixuGroundProjectiles()===null;}),true);await page.unroute(path);}
 console.log(JSON.stringify({missing:6}));
}finally{await b.close();}
